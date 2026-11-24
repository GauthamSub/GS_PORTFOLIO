// Illustrative coupe mesh for the ParkSense garage. Model coordinates in cm,
// with x = 0 on the front bumper and z = 0 at the tire contact patch.
export const CAR_LEN = 450
const TRACK = 88
const TIRE = 34
const AXLES = [78, 370]
const EDGE = '#7293a5'
const GLASS = 'url(#garage-glass)'

// Longitudinal stations: x, fender height, hood/deck inset. The inset gives
// the body shoulders depth instead of extruding its side silhouette.
const BODY = [
  [0, 55, 19], [14, 69, 14], [56, 76, 12], [108, 77, 12],
  [176, 78, 10], [281, 76, 10], [370, 83, 12], [428, 77, 15], [CAR_LEN, 63, 21],
]

function surface(pts, fill, stroke = EDGE, decor) {
  const [a, b, c] = pts
  const [ux, uy, uz] = b.map((v, i) => v - a[i])
  const [vx, vy, vz] = c.map((v, i) => v - a[i])
  return { pts, fill, stroke, decor, n: [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx] }
}

function bodyFaces() {
  const faces = []
  const wells = [...AXLES].reverse().flatMap((axle) => [
    [axle + 38, 23],
    ...Array.from({ length: 13 }, (_, i) => {
      const theta = i * Math.PI / 12
      return [axle + 38 * Math.cos(theta), TIRE + 38 * Math.sin(theta)]
    }),
    [axle - 38, 23],
  ])

  for (const side of [-1, 1]) {
    const at = (points) => points.map(([x, z]) => [x, side * TRACK, z])
    const sidePanel = at([...BODY, [CAR_LEN, 23], ...wells, [0, 23]])
    faces.push({
      pts: sidePanel, n: [0, side, 0], fill: 'url(#garage-body)', stroke: EDGE,
      decor: [
        { line: at([[15, 62], [46, 71], [78, 74], [108, 75], [180, 72], [280, 70], [367, 77], [427, 71]]), stroke: '#bddeeb', width: 1.1 },
        { pts: at([[125, 29], [326, 29], [320, 38], [130, 36]]), fill: '#354d5e' },
        { line: at([[165, 73], [151, 37], [297, 37], [318, 70]]), stroke: '#354d5e' },
        { line: at([[273, 65], [297, 66]]), stroke: '#345366', width: 1.3 },
      ],
    })
  }

  for (let i = 1; i < BODY.length; i++) {
    const [x0, z0, inset0] = BODY[i - 1]
    const [x1, z1, inset1] = BODY[i]
    const y0 = TRACK - inset0
    const y1 = TRACK - inset1
    faces.push(
      surface([[x0, y0, z0 + 4], [x0, -y0, z0 + 4], [x1, -y1, z1 + 4], [x1, y1, z1 + 4]], '#9ab7c8', 'none'),
      surface([[x0, -y0, z0 + 4], [x0, -TRACK, z0], [x1, -TRACK, z1], [x1, -y1, z1 + 4]], '#6d99b1', 'none'),
      surface([[x0, TRACK, z0], [x0, y0, z0 + 4], [x1, y1, z1 + 4], [x1, TRACK, z1]], '#6d99b1', 'none'),
    )
  }

  const front = (points) => points.map(([y, z]) => [0, y, z])
  const rear = (points) => points.map(([y, z]) => [CAR_LEN, y, z])
  const ends = [[-TRACK, 23], [TRACK, 23], [TRACK, 55], [69, 59], [-69, 59], [-TRACK, 55]]
  const lamps = [-1, 1].map((side) => ({
    pts: front([[side * 48, 46], [side * 81, 49], [side * 81, 53], [side * 49, 51]]),
    fill: '#e7f6ff', glow: true,
  }))
  faces.push(
    { pts: front(ends), n: [-1, 0, 0], fill: '#65879c', stroke: EDGE, decor: [
      { pts: front([[-64, 27], [64, 27], [72, 39], [-72, 39]]), fill: '#132331', stroke: '#577588' },
      { line: front([[-76, 24], [76, 24]]), stroke: '#202f3d', width: 2 },
      ...lamps,
    ] },
    { pts: rear([[-TRACK, 23], [TRACK, 23], [TRACK, 63], [67, 67], [-67, 67], [-TRACK, 63]]), n: [1, 0, 0], fill: '#4a697e', stroke: EDGE, decor: [
      { pts: rear([[-76, 29], [76, 29], [69, 39], [-69, 39]]), fill: '#142431' },
      { line: rear([[-78, 56], [78, 56]]), stroke: '#f28e87', width: 1.6 },
    ] },
  )

  // Tapered windshield, roof and rear glass with pillars on the side windows.
  const cabin = [[111, 73, 81], [170, 61, 128], [258, 60, 130], [373, 73, 87]]
  const at = ([x, y, z], side) => [x, y * side, z]
  for (let i = 1; i < cabin.length; i++) {
    const a = cabin[i - 1]
    const b = cabin[i]
    faces.push(surface([at(a, 1), at(a, -1), at(b, -1), at(b, 1)], i === 2 ? '#759bac' : GLASS, '#8daaba'))
  }
  for (const side of [-1, 1]) {
    const window = cabin.map((p) => at(p, side))
    const pillar = [[233, side * 60.5, 127], [245, side * 73, 85]]
    faces.push({ pts: window, n: [0, side, 0], fill: GLASS, stroke: '#83a8bd', decor: [
      { line: pillar, stroke: '#678697', width: 2.6 },
      { line: [at(cabin[0], side), at(cabin[3], side)], stroke: '#acc8d8', width: 1.2 },
    ] })
  }
  return faces
}

const STEPS = 24
function wheelFaces(side, axle, spin) {
  const at = (radius, theta, y) => [axle + radius * Math.cos(theta), side * y, TIRE + radius * Math.sin(theta)]
  const ring = (radius, y, count = STEPS) => Array.from({ length: count }, (_, k) => at(radius, k * Math.PI * 2 / count, y))
  const inner = ring(TIRE, 70)
  const outer = ring(TIRE, 91)
  const faces = [{
    pts: outer, n: [0, side, 0], fill: '#101923', stroke: '#4c6575',
    decor: [
      { pts: ring(24, 91), fill: '#597386', stroke: '#b2c6d1' },
      { pts: ring(20, 91), fill: '#182c39', stroke: '#3e5a6a' },
      ...Array.from({ length: 6 }, (_, k) => {
        const theta = spin + k * Math.PI / 3
        return { pts: [at(5, theta - 0.22, 91), at(22, theta - 0.07, 91), at(22, theta + 0.10, 91), at(5, theta + 0.25, 91)], fill: '#a6becb' }
      }),
      { pts: ring(6, 91, 12), fill: '#cbdbe2', stroke: '#7d9aa9' },
    ],
  }]
  for (let i = 0; i < STEPS; i++) {
    const next = (i + 1) % STEPS
    const theta = (i + 0.5) * Math.PI * 2 / STEPS
    faces.push({ pts: [inner[i], inner[next], outer[next], outer[i]], n: [Math.cos(theta), 0, Math.sin(theta)], fill: Math.sin(theta) > 0.2 ? '#24333f' : '#18232e' })
  }
  return faces.map((face) => ({ ...face, wheelSide: side }))
}

const BODY_FACES = bodyFaces()
export function parkingCarFaces(distance) {
  const at = (points) => points.map(([x, y, z]) => [x + distance, y, z])
  const wheels = [-1, 1].flatMap((side) => AXLES.flatMap((axle) => wheelFaces(side, axle, -distance / TIRE)))
  return [...BODY_FACES, ...wheels].map((face) => ({
    ...face,
    layer: 2,
    pts: at(face.pts),
    decor: face.decor?.map((item) => item.line ? { ...item, line: at(item.line) } : { ...item, pts: at(item.pts) }),
  }))
}
