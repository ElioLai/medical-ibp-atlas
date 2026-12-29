/* Geometry and materials shared by one physical arrangement. Units: metres.
 * The original EMC Atlas kit is kept separate, including its MIT notice. */
function createModelKit(root) {
  const T = THREE
  const assets = new EMCLab.LabAssets()
  const vec = (x, y, z) => new T.Vector3(x, y, z)
  const cache = new Map()
  const paint = (color, metalness = 0.05, roughness = 0.53) => {
    if (color.isMaterial) return color
    const id = [color, metalness, roughness].join('/')
    if (!cache.has(id)) {
      cache.set(id, new T.MeshStandardMaterial({ color, metalness, roughness }))
    }
    return cache.get(id)
  }
  const ink = 0x25394e
  const white = 0xe6eef7
  const teal = 0x009a9f
  const black = 0x18202b
  const rubber = paint(0x1d2b3b, 0.02, 0.87)
  const alloy = paint(0xa8bccb, 0.56, 0.3)
  const steel = paint(0x697f91, 0.5, 0.33)
  const gold = paint(0xeab556, 0.58, 0.29)

  function place(parent, object, xyz, name, part) {
    if (xyz) object.position.set(...xyz)
    if (name) object.name = name
    if (part != null) object.userData.part = part
    parent.add(object)
    return object
  }

  function group(parent, name, xyz, part) {
    return place(parent, new T.Group(), xyz, name, part)
  }

  function solid(parent, geometry, color, xyz, name) {
    const object = new T.Mesh(geometry, paint(color))
    object.castShadow = object.receiveShadow = true
    return place(parent, object, xyz, name)
  }

  // Retain the six UV islands (including the medical monitor's side sockets).
  // A short, true round-over keeps the silhouettes curved when viewed edge-on.
  function roundEdges(object, radius, steps = 2) {
    const source = object.geometry
    const { width, height, depth } = source.parameters
    const half = [width / 2, height / 2, depth / 2]
    const r = Math.min(radius, ...half)
    const n = 2 * steps + 1
    const box = new T.BoxGeometry(width, height, depth, n, n, n)
    const { position, normal, uv } = box.attributes
    const oldUV = source.attributes.uv
    const offset = new T.Vector3()
    const inner = new T.Vector3()
    const axis = ['x', 'y', 'z']
    for (let i = 0; i < position.count; i++) {
      const face = Math.floor(i / (n + 1) ** 2)
      for (let a = 0; a < 3; a++) {
        const v = position.getComponent(i, a) / half[a]
        const sign = Math.sign(v)
        const fraction = Math.max(0, (Math.abs(v) * n - 1) / (n - 1))
        inner[axis[a]] = sign * (half[a] - r)
        offset[axis[a]] = sign * fraction
      }
      offset.normalize()
      inner.addScaledVector(offset, r)
      position.setXYZ(i, inner.x, inner.y, inner.z)
      normal.setXYZ(i, offset.x, offset.y, offset.z)
      // BoxGeometry has top-left, top-right, bottom-left, bottom-right per face.
      const a = face < 2 ? 2 : 0
      const b = face >= 2 && face < 4 ? 2 : 1
      const u = 0.5 + (Math.sign(uv.getX(i) - 0.5) * Math.abs(inner.getComponent(a))) / (2 * half[a])
      const v = 0.5 + (Math.sign(uv.getY(i) - 0.5) * Math.abs(inner.getComponent(b))) / (2 * half[b])
      const base = face * 4
      const sample = (read) =>
        (1 - u) * ((1 - v) * read(base + 2) + v * read(base)) +
        u * ((1 - v) * read(base + 3) + v * read(base + 1))
      uv.setXY(
        i,
        sample((j) => oldUV.getX(j)),
        sample((j) => oldUV.getY(j))
      )
    }
    object.geometry = box
    object.material.userData.moulded = false
    source.dispose()
    return object
  }

  function block(parent, xyz, size, color, radius = 0, name) {
    const mesh = solid(parent, new T.BoxGeometry(...size), color, xyz, name)
    return radius ? roundEdges(mesh, radius) : mesh
  }

  const up = vec(0, 1, 0)
  function bar(parent, a, b, radius, color, endRadius = radius, sides = 16) {
    const start = vec(...a)
    const vector = vec(...b).sub(start)
    const length = vector.length()
    const geom = new T.CylinderGeometry(endRadius, radius, length, sides)
    const part = solid(parent, geom, color, start.addScaledVector(vector, 0.5).toArray())
    part.quaternion.setFromUnitVectors(up, vector.normalize())
    return part
  }

  function ball(parent, xyz, radius, color) {
    return solid(parent, new T.SphereGeometry(radius, 24, 16), color, xyz)
  }

  function route(parent, points, r, jacket = 'coax', name = 'signal lead') {
    const curve = new T.CatmullRomCurve3(points.map((p) => vec(...p)))
    const count = Math.max(28, points.length * 7)
    const wire =
      typeof jacket === 'string'
        ? assets.cable(curve, count, r, jacket)
        : new T.Mesh(new T.TubeGeometry(curve, count, r, 10), paint(jacket))
    wire.castShadow = true
    return place(parent, wire, null, name)
  }

  // A common socket origin lets the ferrule and the cable meet at the same point.
  function jack(parent, xyz, direction, accent, plugged = true) {
    const p = vec(...xyz),
      d = vec(...direction).normalize()
    const at = (length) => p.clone().addScaledVector(d, length).toArray()
    bar(parent, at(-0.001), at(0.004), 0.013, ink, 0.013, 6)
    bar(parent, at(0.004), at(0.01), 0.009, gold)
    if (!plugged) {
      bar(parent, at(0.01), at(0.011), 0.006, black)
      bar(parent, at(0.011), at(0.012), 0.002, gold)
      return at(0.012)
    }
    bar(parent, at(0.009), at(0.026), 0.011, alloy, 0.011, 12)
    bar(parent, at(0.026), at(0.034), 0.01, accent)
    bar(parent, at(0.034), at(0.056), 0.009, rubber, 0.006)
    return at(0.056)
  }

  function texture(w, h, draw) {
    const sheet = document.createElement('canvas')
    sheet.width = w
    sheet.height = h
    const ctx = sheet.getContext('2d')
    if (draw) draw(ctx, EMCLab.panelTools(ctx))
    const map = new T.CanvasTexture(sheet)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return map
  }

  function panel(parent, xyz, size, map, luminous = false) {
    const material = luminous
      ? new T.MeshBasicMaterial({ map, toneMapped: false })
      : new T.MeshStandardMaterial({ map, metalness: 0.08, roughness: 0.54 })
    return place(parent, new T.Mesh(new T.PlaneGeometry(...size), material), xyz)
  }

  function contact(parent, xyz, width, depth, opacity = 0.4) {
    // Local contact shade supplements the main directional shadow.
    if (!cache.has('contact'))
      cache.set(
        'contact',
        texture(96, 96, (ctx) => {
          const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
          g.addColorStop(0, '#152d46')
          g.addColorStop(0.5, 'rgba(21,45,70,.56)')
          g.addColorStop(1, 'rgba(21,45,70,0)')
          ctx.fillStyle = g
          ctx.fillRect(0, 0, 96, 96)
        })
      )
    const mat = new T.MeshBasicMaterial({
      map: cache.get('contact'),
      transparent: true,
      opacity,
      depthWrite: false
    })
    const patch = new T.Mesh(new T.PlaneGeometry(width, depth), mat)
    patch.rotation.x = -Math.PI / 2
    patch.userData.overlay = true
    return place(parent, patch, xyz)
  }

  // Three r160's default shadow material is renderer-wide. A prior bench's
  // wood sampler can be uploaded again on the first untextured shadow draw
  // after that bench has been disposed. Scope the depth pass to this rig.
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  function prepareShadows() {
    root.traverse((o) => {
      if (o.isMesh && o.castShadow && !o.customDepthMaterial) o.customDepthMaterial = depth
    })
  }

  function detach(node) {
    depth.dispose()
    // Include button finishes that were replaced while changing modes.
    const all = new Set(cache.values())
    node.traverse((o) => {
      if (o.geometry) all.add(o.geometry)
      if (o.isInstancedMesh) all.add(o)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m) continue
        all.add(m)
        for (const value of Object.values(m)) if (value?.isTexture) all.add(value)
      }
    })
    // Shared materials and maps are disposed exactly once at a scene change.
    all.forEach((resource) => resource.dispose())
    node.clear()
  }

  return {
    root,
    T,
    assets,
    vec,
    paint,
    place,
    group,
    solid,
    roundEdges,
    block,
    bar,
    ball,
    route,
    jack,
    texture,
    panel,
    contact,
    prepareShadows,
    detach,
    ink,
    white,
    teal,
    black,
    rubber,
    alloy,
    steel,
    gold
  }
}
