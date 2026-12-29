import { ROCCA_GATE } from "../../sim/map/cesena-civic.ts"
import type { Building } from "../../sim/map/index.ts"
import type { Triangles } from "../geometry.ts"
import { terrainY } from "../ground.ts"
import { prism } from "../ribbons.ts"

const BRICK = 0x99674f,
  STONE = 0xb08b70,
  IRON = 0x383a34

/** Whether a footprint edge is one of the two walls of the Rocca's gate passage. */
export const roccaJamb = (ax: number, ay: number, bx: number, by: number): boolean => {
  const { left, right, south, north } = ROCCA_GATE
  return (
    ax === bx &&
    (ax === left || ax === right) &&
    ay >= south &&
    ay <= north &&
    by >= south &&
    by <= north
  )
}

/** The Rocca curtain footprint; the other volumes are the keeps and the lower spur. */
export const isRoccaCurtain = ({ id, outer }: Building): boolean =>
  id === 1083815 &&
  outer.some(
    (x, i) =>
      i % 2 === 0 &&
      roccaJamb(x, outer[i + 1]!, outer[(i + 2) % outer.length]!, outer[(i + 3) % outer.length]!),
  )

/** Brick vault and open iron leaves spanning the slot in the Rocca's collision footprint. */
export const drawRoccaGate = (solid: Triangles, b: Building, top: number): void => {
  const { x, left: west, right: east, south, north } = ROCCA_GATE
  const half = (east - west) / 2
  const corner = (edge: number, outer: boolean) => {
    const ends = []
    for (let i = 0; i < b.outer.length; i += 2)
      if (b.outer[i] === edge && b.outer[i + 1]! >= south && b.outer[i + 1]! <= north)
        ends.push(b.outer[i + 1]!)
    return outer ? Math.min(...ends) : Math.max(...ends)
  }
  const left = [corner(west, true), corner(west, false)]
  const right = [corner(east, true), corner(east, false)]
  if (![...left, ...right].every(Number.isFinite)) throw new Error("Rocca gate has no jambs")
  const mouth = (end: number, fraction: number) =>
    left[end]! + fraction * (right[end]! - left[end]!)
  const spring = [0, 1].map((end) => terrainY(x, mouth(end, 0.5)) + 2.45)
  const arch = (i: number, end: number) => {
    const angle = (Math.PI * i) / 12
    const u = -Math.cos(angle)
    return [
      west + half * (u + 1),
      spring[end]! + half * Math.sin(angle),
      -mouth(end, (u + 1) / 2),
    ] as const
  }
  const cap = ([px, , pz]: readonly [number, number, number]) => [px, top, pz] as const
  for (let i = 0; i < 12; i++) {
    const a = arch(i, 0),
      c = arch(i + 1, 0),
      d = arch(i + 1, 1),
      e = arch(i, 1)
    solid.face(a, c, cap(c), cap(a), [0, 0, 1], i % 2 ? BRICK : STONE)
    solid.face(e, d, cap(d), cap(e), [0, 0, -1], BRICK)
    solid.face(a, c, d, e, [0, -1, 0], BRICK)
    solid.face(cap(a), cap(c), cap(d), cap(e), [0, 1, 0], BRICK)
  }
  for (const side of [-1, 1]) {
    const px = side < 0 ? west + 0.11 : east - 0.11,
      py = mouth(0, (side + 1) / 2) + 0.26
    const z = terrainY(px, py)
    for (const h of [0.25, 1.13, 2.22])
      prism(solid, px, py, z, px, py + 1.4, z, 0, 0.09, h, h + 0.06, IRON)
    for (let d = 0; d <= 1.41; d += 0.2)
      prism(solid, px, py + d, z, px, py + d + 0.04, z, 0, 0.045, 0.2, 2.35, IRON)
  }
}
