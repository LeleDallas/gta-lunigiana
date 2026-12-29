import { ShapeUtils, Vector2 } from "three"

import { CESENA_CIVIC, civicBase, ROCCA_LOWER_WALLS } from "../sim/map/cesena-civic.ts"
import { MAP } from "../sim/map/index.ts"
import type { Piece, Triangles } from "./geometry.ts"
import { terrainY } from "./ground.ts"
import { prism } from "./ribbons.ts"

const STONE = 0x9e9382,
  BRICK = 0x99674f,
  STEEL = 0x334a4a,
  GREEN = 0x427c70,
  BRONZE = 0x43544a
type Site = (typeof CESENA_CIVIC)[number]
type P = readonly [number, number]

const fixture = (site: Site): Piece => {
  const [x, y] = site.xy
  return {
    pts: [x, y],
    draw: (at) => {
      const { solid } = at(x, y)
      const z = terrainY(x, y)
      const beam = (
        u: number,
        v: number,
        a: number,
        b: number,
        w: number,
        lo: number,
        hi: number,
        color: number,
      ) => prism(solid, x + u, y + v, z, x + a, y + b, z, 0, w, lo, hi, color)
      const post = (u: number, v: number, width: number, lo: number, hi: number, color: number) =>
        beam(u - width / 2, v, u + width / 2, v, width, lo, hi, color)
      if (site.kind === "bench" || site.kind === "low-bars" || site.kind === "rig") {
        if (site.kind === "bench") {
          post(0, 0.65, 0.16, -0.25, 0.95, STEEL)
          post(0, -0.65, 0.16, -0.25, 0.4, STEEL)
          prism(solid, x, y - 0.9, z + 0.4, x, y + 0.9, z + 1, 0, 0.5, -0.1, 0.05, GREEN)
        } else {
          for (const v of [-0.6, 0.6]) {
            for (const u of [-1.2, 1.2]) post(u, v, 0.1, -0.35, 1.05, STEEL)
            beam(-1.2, v, 1.2, v, 0.075, 1, 1.075, GREEN)
          }
          if (site.kind === "rig") {
            for (const v of [1.8, 3.05]) {
              for (const u of [-1.6, 1.6]) post(u, v, 0.14, -0.4, 2.55, STEEL)
              beam(-1.6, v, 1.6, v, 0.09, 2.48, 2.57, GREEN)
            }
            for (let u = -1.6; u <= 1.61; u += 0.4) beam(u, 1.8, u, 3.05, 0.07, 2.49, 2.56, GREEN)
            for (let h = 0.4; h < 2.45; h += 0.35)
              beam(-1.6, 1.8, -1.6, 3.05, 0.067, h, h + 0.067, GREEN)
          }
        }
        if ("shelter" in site) {
          for (const u of [-1.6, 1.6])
            for (const v of [-1.25, 1.25]) post(u, v, 0.11, -0.35, 2.32, STEEL)
          prism(solid, x - 1.8, y, z + 2.4, x + 1.8, y, z + 2.26, 0, 2.85, 0, 0.1, 0x66736f)
        }
        return
      }
      const radius = civicBase(site.kind)
      if (site.kind === "large" || site.kind === "small") {
        const large = site.kind === "large",
          h = large ? 3 : 0.65
        roundBase(solid, x, y, z, radius, h)
        seahorse(solid, x, y, z + h, large ? 6 : 3.2, large ? 0.65 : -0.6)
      } else if (site.kind === "bust") {
        post(0, 0, 1, -0.35, 0.25, STONE)
        post(0, 0, 0.62, 0.25, 1.4, STONE)
        post(0, 0, 0.7, 1.4, 1.58, STONE)
        figure(solid, x, y, z + 1.58, 0.83, true)
      } else {
        post(0, 0, 3.6, -0.4, 0.28, STONE)
        post(0, 0, 2.8, 0.28, 0.55, STONE)
        figure(solid, x - 0.68, y + 0.1, z + 0.55, 2, false)
        figure(solid, x + 0.62, y - 0.24, z + 0.55, 1.8, false)
      }
    },
  }
}

const roundBase = (
  solid: Triangles,
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
) => {
  const point = (i: number, h: number, r: number) => {
    const a = (2 * Math.PI * i) / 12
    return [x + Math.cos(a) * r, z + h, -y - Math.sin(a) * r] as const
  }
  for (let i = 0; i < 12; i++) {
    const a = point(i, height, radius * 0.8),
      b = point(i + 1, height, radius * 0.8)
    solid.quad(point(i, -0.4, radius), point(i + 1, -0.4, radius), b, a, i % 3 ? STONE : 0x857e72)
    solid.tri(x, z + height, -y, ...a, ...b, STONE)
  }
}

// An original low-poly hippocampus, not a trace of either sculpture or the club crest.
const seahorse = (
  solid: Triangles,
  x: number,
  y: number,
  z: number,
  height: number,
  angle: number,
) => {
  const contour = [
    [-0.09, 0],
    [-0.25, 0.07],
    [-0.32, 0.18],
    [-0.29, 0.27],
    [-0.2, 0.32],
    [-0.11, 0.28],
    [-0.1, 0.21],
    [-0.16, 0.17],
    [-0.19, 0.22],
    [-0.24, 0.19],
    [-0.21, 0.12],
    [-0.11, 0.1],
    [-0.04, 0.17],
    [-0.07, 0.33],
    [-0.17, 0.49],
    [-0.18, 0.66],
    [-0.14, 0.8],
    [-0.19, 0.91],
    [-0.07, 0.87],
    [0.01, 1],
    [0.08, 0.91],
    [0.23, 0.81],
    [0.22, 0.74],
    [0.06, 0.75],
    [0.03, 0.61],
    [0.11, 0.49],
    [0.21, 0.52],
    [0.19, 0.4],
    [0.11, 0.34],
    [0.09, 0.15],
    [0.03, 0],
  ].map(([u, h]) => new Vector2(u, h))
  const point = (i: number, side: number) => {
    const { x: u, y: h } = contour[i]!
    return [
      x + height * (Math.cos(angle) * u - Math.sin(angle) * side),
      z + height * h,
      -y - height * (Math.sin(angle) * u + Math.cos(angle) * side),
    ] as const
  }
  for (const [a, b, c] of ShapeUtils.triangulateShape(contour, [])) {
    solid.tri(...point(a!, 0.05), ...point(c!, 0.05), ...point(b!, 0.05), 0xd2d4cd)
    solid.tri(...point(a!, -0.05), ...point(b!, -0.05), ...point(c!, -0.05), 0xd2d4cd)
  }
  for (const [i] of contour.entries()) {
    const j = (i + 1) % contour.length
    solid.quad(point(i, 0.05), point(i, -0.05), point(j, -0.05), point(j, 0.05), 0x393f3e)
  }
}

/** A stylized bronze figure on a pedestal or in a facade niche. */
export const figure = (
  solid: Triangles,
  x: number,
  y: number,
  z: number,
  height: number,
  bust: boolean,
) => {
  const profile = bust
    ? [
        [0, 0.22],
        [0.24, 0.41],
        [0.4, 0.31],
        [0.51, 0.13],
        [0.63, 0.14],
        [0.73, 0.2],
        [0.89, 0.19],
        [0.98, 0.1],
        [1, 0],
      ]
    : [
        [0, 0.17],
        [0.2, 0.16],
        [0.45, 0.13],
        [0.65, 0.15],
        [0.77, 0.13],
        [0.8, 0.065],
        [0.86, 0.083],
        [0.96, 0.08],
        [1, 0],
      ]
  const at = (ring: number, i: number) => {
    const [h, r] = profile[ring]!
    const angle = (Math.PI * i) / 4
    return [
      x + height * r! * Math.cos(angle),
      z + height * h!,
      -y - height * r! * 0.64 * Math.sin(angle),
    ] as const
  }
  for (let n = 1; n < profile.length; n++)
    for (let i = 0; i < 8; i++)
      solid.quad(at(n - 1, i), at(n - 1, i + 1), at(n, i + 1), at(n, i), BRONZE)
}

const wallPieces = (points: ReadonlyArray<P>, width: number, height: number): Array<Piece> =>
  points.slice(1).map(([bx, by], i) => {
    const [ax, ay] = points[i]!
    return {
      pts: [ax, ay, bx, by],
      draw: (at) => {
        const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 4)
        for (let k = 0; k < steps; k++) {
          const x = ax + ((bx - ax) * k) / steps,
            y = ay + ((by - ay) * k) / steps
          const u = ax + ((bx - ax) * (k + 1)) / steps,
            v = ay + ((by - ay) * (k + 1)) / steps
          const { solid } = at((x + u) / 2, (y + v) / 2)
          const a = terrainY(x, y),
            b = terrainY(u, v)
          prism(solid, x, y, a, u, v, b, 0, width, -0.6, height, BRICK)
          prism(solid, x, y, a, u, v, b, 0, width + 0.13, height - 0.19, height, STONE)
        }
      },
    }
  })

/** Cesena's outdoor equipment, civic sculptures and lower fortress walls. */
export const cesenaCivicPieces = (): Array<Piece> =>
  MAP.pois.some((p) => p.id === -1083815 && p.kind === "landmark=site")
    ? [
        ...CESENA_CIVIC.map(fixture),
        ...ROCCA_LOWER_WALLS.flatMap(({ points, width, height }) =>
          wallPieces(points, width, height),
        ),
      ]
    : []
