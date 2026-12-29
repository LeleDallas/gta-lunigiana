import {
  CESENA_CIVIC,
  civicBase,
  PARCO_PER_FABIO,
  parcoPerFabioFence,
  ROCCA_LOWER_WALLS,
} from "../sim/map/cesena-civic.ts"
import type { Barrier, Poi } from "../sim/map/index.ts"
import { type P, r1 } from "./geometry.ts"
import { inPlay } from "./play-area.ts"

const barrier = (kind: Barrier["kind"], ...points: ReadonlyArray<P>): Barrier => ({
  kind,
  pts: points.flatMap((p) => p.map(r1)),
})

const ROUND_BASE_DIRECTIONS = [
  [10, 0],
  [9, 5],
  [5, 9],
  [0, 10],
  [-5, 9],
  [-9, 5],
  [-10, 0],
  [-9, -5],
  [-5, -9],
  [0, -10],
  [5, -9],
  [9, -5],
] as const

/** Labels and collision shared with Cesena's civic props and lower fortress walls. */
export const cesenaCivic = (): { pois: Array<Poi>; barriers: Array<Barrier> } => {
  const barriers: Array<Barrier> = ROCCA_LOWER_WALLS.map(({ points }) => ({
    kind: "wall",
    pts: points.flat(),
  }))
  const postBarrier = (x: number, y: number, half: number): Barrier =>
    barrier(
      "wall",
      [x - half, y - half],
      [x + half, y - half],
      [x + half, y + half],
      [x - half, y + half],
      [x - half, y - half],
    )
  barriers.push(
    ...parcoPerFabioFence().map(([a, b]) => barrier("wall", a, b)),
    ...[
      [-2.4, -2.4],
      [-2.4, 2.4],
      [2.4, -2.4],
      [2.4, 2.4],
    ].map(([u, v]) =>
      postBarrier(PARCO_PER_FABIO.fitness[0] + u!, PARCO_PER_FABIO.fitness[1] + v!, 0.18),
    ),
    ...[
      [-3.6, 2],
      [-1, 2],
      [-3.6, -2],
      [-1, -2],
      [1, 2],
      [3.6, 2],
      [1, -2],
      [3.6, -2],
    ].map(([u, v]) =>
      postBarrier(PARCO_PER_FABIO.playground[0] + u!, PARCO_PER_FABIO.playground[1] + v!, 0.16),
    ),
  )
  const fountainDirections = [
    [10, 0],
    [9, 5],
    [5, 9],
    [0, 10],
    [-5, 9],
    [-9, 5],
    [-10, 0],
    [-9, -5],
    [-5, -9],
    [0, -10],
    [5, -9],
    [9, -5],
  ] as const
  const [fountainX, fountainY] = PARCO_PER_FABIO.fountain
  const fountainRing = fountainDirections.flatMap(([dx, dy]) => [
    r1(fountainX + (dx * 0.8) / 10),
    r1(fountainY + (dy * 0.8) / 10),
  ])
  fountainRing.push(fountainRing[0]!, fountainRing[1]!)
  barriers.push({ kind: "wall", pts: fountainRing })
  const pois = CESENA_CIVIC.map(({ id, name, xy: [x, y], kind }): Poi => {
    if (!inPlay(x, y)) throw new Error(`Cesena civic site outside the play area: ${name}`)
    const radius = civicBase(kind)
    if (radius > 0) {
      const pts: Array<number> = []
      if (kind === "large" || kind === "small") {
        for (const [dx, dy] of ROUND_BASE_DIRECTIONS)
          pts.push(r1(x + (radius * dx) / 10), r1(y + (radius * dy) / 10))
      } else {
        for (const [u, v] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ])
          pts.push(r1(x + radius * u!), r1(y + radius * v!))
      }
      pts.push(pts[0]!, pts[1]!)
      barriers.push({ kind: "wall", pts })
    }
    return { id, name, x: r1(x), y: r1(y), kind: "landmark=site" }
  })
  for (const {
    id,
    name,
    xy: [x, y],
  } of PARCO_PER_FABIO.sites) {
    if (!inPlay(x, y)) throw new Error(`Cesena park site outside the play area: ${name}`)
    pois.push({ id, name, x: r1(x), y: r1(y), kind: "landmark=site" })
  }
  return { pois, barriers }
}
