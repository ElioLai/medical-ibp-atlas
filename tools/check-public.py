"""Check the two public entry points without the optional local reference library."""
import argparse
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SINGLE = ROOT / "IBP-Atlas.html"


def inspect_bundle():
    bundle = SINGLE.read_text(encoding="utf-8")
    for pattern in (
        r"window\.privateLibrary\s*=(?!=)",
        r"file:///",
        r"<script\s+src=",
        r"data:(application/pdf|image/(png|jpeg|webp))",
        r"data-photo=|openPhotos\b|IMG_\d{6}",
    ):
        assert not re.search(pattern, bundle, re.I), f"Unexpected resource: {pattern}"
    for notice in [ROOT / "LICENSE", *sorted((ROOT / "vendor").glob("*.LICENSE.txt"))]:
        assert notice.read_text(encoding="utf-8").replace("--", "—") in bundle, notice


def check(browser, entry, screenshots):
    context = browser.new_context(offline=True, viewport={"width": 1440, "height": 900})
    errors = []
    page = context.new_page()
    page.set_default_timeout(10000)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("requestfailed", lambda req: errors.append(req.url))
    page.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
    page.on("console", lambda msg: errors.append(msg.text[:160]) if msg.type == "error" else None)

    def paint():
        page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        assert not errors, errors

    def snap(name):
        if screenshots:
            (ROOT / "docs").mkdir(exist_ok=True)
            page.screenshot(path=ROOT / "docs" / (name + ".png"))

    def search_model(term, key):
        page.click('[data-tab="search"]')
        page.select_option("#sourceGroup", label="三维模型")
        page.fill("#query", term)
        best = page.locator(".hit button").first
        assert best.get_attribute("data-lab").endswith("/" + key)
        best.click()
        page.wait_for_function("k => currentTab === 'lab' && selectedPart === k", arg=key)
        assert page.locator("#sceneNote [data-angle]").count() == 3
        assert page.locator("#partCard img, [data-photo]").count() == 0
        paint()

    try:
        page.goto(entry.as_uri() + "#lab/chain")
        page.wait_for_selector("#world canvas")
        assert page.evaluate("!window.privateLibrary && scene.webgl && lessons.length===14")
        assert page.evaluate("comparisons.length===24 && investigations.length===8")
        paint()
        snap("lab")
        page.click('[data-view="explode"]')
        paint()
        snap("model")
        for key in page.evaluate("lessons.map(lesson => lesson.id)"):
            page.goto(entry.as_uri() + "#lab/" + key)
            page.wait_for_function("k => lesson.id === k", arg=key)
            assert page.locator("#depth button").count() == 4
            assert page.locator("#world canvas").count() == 1
            assert page.locator("#lab img").count() == 0
            assert not re.search(r"NaN|Infinity", page.inner_text("#lab"))
            paint()
        search_model("感压组件", "pad")
        for angle in ("front", "side", "back"):
            page.click(f'[data-angle="{angle}"]')
            paint()
        page.click('#sceneNote [data-part]')
        assert page.evaluate("selectedPart === 'cable'")
        search_model("oscilloscope", "scope")
        search_model("电桥测试工装", "jig")
        page.click('[data-tab="rules"]')
        page.click('[data-rule="全部"]')
        assert page.locator(".compare").count() == 24
        page.click('[data-tab="quiz"]')
        page.click('[data-qa="chain"] [data-answer="1"]')
        page.reload()
        page.wait_for_selector(".quizGrid")
        assert page.evaluate("countRight()===1")
        for width in (1024, 820, 390, 360):
            page.set_viewport_size({"width": width, "height": 800})
            page.goto(entry.as_uri() + "#lab/chain/pad")
            page.wait_for_selector('#sceneNote [data-angle="back"]')
            page.click('#sceneNote [data-angle="back"]')
            assert page.evaluate("el('sceneNote').getBoundingClientRect().right < el('zoomTools').getBoundingClientRect().left")
            paint()
        print(entry.name, "passed offline", flush=True)
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--screenshots", action="store_true", help="Update model-only README previews")
    parser.add_argument("--channel", help="Use an installed browser, for example msedge")
    args = parser.parse_args()
    inspect_bundle()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, channel=args.channel)
        try:
            check(browser, SINGLE, args.screenshots)
            check(browser, ROOT / "index.html", False)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
