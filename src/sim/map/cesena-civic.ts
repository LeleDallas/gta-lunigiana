type Point = readonly [number, number]

/** Civic props in Cesena's map frame: pinned OSM sites and documented outdoor equipment locations. */
export const CESENA_CIVIC = [
  { id: -900001, name: "Calisthenics Via Fausto Coppi", xy: [-1226.3, 1309.2], kind: "rig" },
  {
    id: -900002,
    name: "Area fitness Via Perticara",
    xy: [220.5, 956.3],
    kind: "bench",
    shelter: true,
  },
  {
    id: -900003,
    name: "Area fitness Parco Cesuola",
    xy: [192.9, -1223.2],
    kind: "low-bars",
    shelter: true,
  },
  { id: -688873830, name: "Area fitness Parco Ippodromo", xy: [177, 965], kind: "low-bars" },
  { id: -1125791032, name: "Area fitness Macerone", xy: [4385, 396], kind: "rig" },
  { id: -11750624846, name: "Busto di Renato Serra", xy: [54.9, -40.8], kind: "bust" },
  { id: -4784192195, name: "Monumento alla Resistenza", xy: [537.6, -194.1], kind: "memorial" },
  {
    id: -12213968343,
    name: "Cavalluccio – Rotonda Edmeo Lugaresi",
    xy: [1638.8, 509.6],
    kind: "large",
  },
  { id: -22770273, name: "Cavalluccio – Rotonda dello Stadio", xy: [1396.5, 16.7], kind: "small" },
] as const

/** The arched main entrance where via Cia degli Ordelaffi meets the Rocca's upper enclosure. */
export const ROCCA_GATE = {
  x: -210,
  left: -211.6,
  right: -208.3,
  south: -357,
  north: -341,
  crown: 89.2,
}

/** Lower city and retaining walls, traced from OSM ways 380246058, 380246059 and 380247101. */
export const ROCCA_LOWER_WALLS: ReadonlyArray<{
  readonly height: number
  readonly width: number
  readonly points: ReadonlyArray<Point>
}> = [
  {
    height: 4.3,
    width: 1.2,
    points: [
      [-49.5, -454.7],
      [-68.7, -487.1],
      [-100.2, -510.7],
      [-111, -511.2],
      [-145.5, -519.6],
      [-152.1, -524.2],
      [-154.1, -522.3],
      [-183.4, -546.6],
      [-189.1, -554.5],
      [-198.8, -548.5],
    ],
  },
  {
    height: 4.3,
    width: 1.2,
    points: [
      [-205.9, -544.1],
      [-205.9, -534.7],
      [-205.9, -522.4],
      [-208.1, -520.4],
      [-208.4, -518.9],
      [-207.9, -517.3],
      [-206.7, -516.3],
      [-204.6, -514.9],
      [-207.1, -501.4],
      [-205.4, -500.1],
      [-209.8, -491.1],
    ],
  },
  {
    height: 5.5,
    width: 1.4,
    points: [
      [-203.6, -487.7],
      [-205.6, -482.2],
      [-245, -404.4],
      [-268.8, -398.2],
      [-294.2, -394],
      [-294.5, -396],
      [-295.6, -397.4],
      [-297, -397.7],
      [-298.2, -397.1],
      [-299.2, -395.8],
      [-299.6, -394.5],
      [-299.6, -393],
      [-298.6, -391.4],
      [-344.1, -383.9],
    ],
  },
  {
    height: 3.5,
    width: 1.1,
    points: [
      [-123.1, -214.2],
      [-149.6, -203.8],
      [-170, -197.3],
      [-196.2, -193.7],
      [-203.2, -192.7],
      [-241.5, -197.9],
      [-274.6, -212.8],
      [-289.9, -225.2],
      [-303.5, -243],
      [-315.9, -270.2],
      [-341.6, -373.6],
      [-344.1, -383.9],
    ],
  },
]

/** Mapped and documented features of Parco per Fabio; unsurveyed placements are best-fit estimates. */
export const PARCO_PER_FABIO = {
  playground: [-1216.8, -744.3],
  pitch: { way: "1315674251", center: [-1250.5, -677.6] },
  fitness: [-1085, -820],
  dogRun: { center: [-1125, -805], width: 30, length: 50, gate: 3 },
  fountain: [-1125, -800],
  benches: [
    [-1135, -822],
    [-1115, -822],
  ],
  sites: [
    { id: -900010, name: "Area calisthenics Parco per Fabio", xy: [-1085, -820] },
    { id: -900011, name: "Area cani Parco per Fabio", xy: [-1125, -805] },
    { id: -900012, name: "Fontanella Parco per Fabio", xy: [-1125, -800] },
    { id: -900013, name: "Campo da calcio Parco per Fabio", xy: [-1250.5, -677.6] },
  ],
} as const

/** The dog-run fence lines, leaving a 3 m gate on the side nearest its mapped footpath. */
export const parcoPerFabioFence = (): ReadonlyArray<readonly [Point, Point]> => {
  const {
    center: [x, y],
    width,
    length,
    gate,
  } = PARCO_PER_FABIO.dogRun
  const left = x - width / 2,
    right = x + width / 2,
    south = y - length / 2,
    north = y + length / 2,
    low = y - gate / 2,
    high = y + gate / 2
  return [
    [
      [left, south],
      [right, south],
    ],
    [
      [right, south],
      [right, north],
    ],
    [
      [right, north],
      [left, north],
    ],
    [
      [left, south],
      [left, low],
    ],
    [
      [left, high],
      [left, north],
    ],
  ]
}

/** In plan view, the solid base of a free-standing civic sculpture only. */
export const civicBase = (kind: (typeof CESENA_CIVIC)[number]["kind"]): number => {
  switch (kind) {
    case "large":
      return 3.5
    case "small":
      return 1.5
    case "memorial":
      return 1.8
    case "bust":
      return 0.5
    case "bench":
    case "low-bars":
    case "rig":
      return 0
  }
}
