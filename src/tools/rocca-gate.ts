import { ROCCA_GATE } from "../sim/map/cesena-civic.ts"
import type { P } from "./geometry.ts"

const distance = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])

const aroundGate = (ring: ReadonlyArray<P>, leftFirst: boolean): Array<P> => {
  const { left: west, right: east, south, north } = ROCCA_GATE
  const edges = [west, east]
  const outline: Array<P> = []
  const cuts: [number, number] = [-1, -1]
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length]!
    outline.push(a)
    const hits = edges.flatMap((edge, k) => {
      const t = (edge - a[0]) / (b[0] - a[0])
      const y = a[1] + t * (b[1] - a[1])
      const p: P = [edge, y]
      return t > 0 && t < 1 && y >= south && y <= north ? [{ k, t, p }] : []
    })
    for (const { k, p } of hits.sort((a, b) => a.t - b.t)) {
      if (cuts[k] !== -1) throw new Error("Rocca gate cuts one side of the wall twice")
      cuts[k] = outline.push(p) - 1
    }
  }
  const [left, right] = cuts
  if (left < 0 || right < 0) throw new Error("Rocca gate does not cross the mapped wall")
  const path = (a: number, b: number) =>
    a <= b ? outline.slice(a, b + 1) : [...outline.slice(a), ...outline.slice(0, b + 1)]
  const length = (line: ReadonlyArray<P>) =>
    line.reduce((sum, p, i) => sum + (i > 0 ? distance(line[i - 1]!, p) : 0), 0)
  const forward = path(left, right)
  const backward = path(right, left)
  const keep = length(forward) > length(backward) ? forward : backward.reverse()
  return leftFirst ? keep : keep.reverse()
}

/** Connects the wall's outer and inner boundaries along the two sides of the main entrance. */
export const openRoccaGate = (outer: ReadonlyArray<P>, court: ReadonlyArray<P>): Array<P> => [
  ...aroundGate(outer, true),
  ...aroundGate(court, false),
]
