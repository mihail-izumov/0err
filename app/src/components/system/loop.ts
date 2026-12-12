type PlaneKey = 'h' | 'm' | 's'

const PLANE: Record<PlaneKey, string> = {
  h: 'M0 -50C3.5 -50 5.5 -46 5.5 -40L5.5 -12L47 11L47 17L5.5 4L5.5 30L19 40L19 45L3 41L0 48L-3 41L-19 45L-19 40L-5.5 30L-5.5 4L-47 17L-47 11L-5.5 -12L-5.5 -40C-5.5 -46 -3.5 -50 0 -50ZM15 -13L22 -13L22 2L15 2ZM-22 -13L-15 -13L-15 2L-22 2Z',
  m: 'M0 -45C2.5 -41 4 -35 4.5 -28L5.5 -16L13 -12L13 -9L6 -9L6 -4L33 22L33 28L8 27L7 33L3.5 40L-3.5 40L-7 33L-8 27L-33 28L-33 22L-6 -4L-6 -9L-13 -9L-13 -12L-5.5 -16L-4.5 -28C-4 -35 -2.5 -41 0 -45Z',
  s: 'M0 -26L27 10L24 14L13 9L7 15L0 10L-7 15L-13 9L-24 14L-27 10Z',
}

const PLANE_BOX: Record<PlaneKey, [number, number, number, number]> = {
  h: [-50, -51, 100, 100],
  m: [-44, -46.5, 88, 88],
  s: [-30, -30, 60, 60],
}

const LOOP = { R: 10, D: 22, wide: 7, ps: 22 }

type Spec = { n: number; R: number; D: number; plane: PlaneKey; dashed?: boolean; wide: number; ps: number }

const SPEC: Record<'track' | 'focus' | 'ultra', Spec> = {
  track: { n: 1, ...LOOP, plane: 's', dashed: true },
  focus: { n: 1, ...LOOP, plane: 'm', ps: 27 },
  ultra: { n: 4, ...LOOP, plane: 'h' },
}

export interface LoopArt {
  d: string
  viewBox: string
  plane: string
  planeD: string
  dashed: boolean
}

export function loopArt(kind: 'track' | 'focus' | 'ultra'): LoopArt {
  const s = SPEC[kind]
  const per = 72
  const steps = per * s.n
  const t0 = -Math.PI
  const span = 2 * Math.PI * s.n
  const pts: [number, number][] = []
  const lead = 1.6 * s.D
  let x = 0
  pts.push([-lead, 0])
  for (let i = 0; i <= steps; i++) {
    const t = t0 + (i / steps) * span
    if (i > 0) {
      const tp = t0 + ((i - 1) / steps) * span
      x += (s.R - s.D * Math.cos((t + tp) / 2)) * (span / steps)
    }
    pts.push([x, -s.D * (1 + Math.cos(t))])
  }
  const aft = s.plane === 's' ? 5.5 : s.plane === 'm' ? 10.63 : 10.78
  const swallow = s.plane === 's' ? s.wide / 2 + 0.8 : 1.5
  const tailGap = aft - swallow
  const xe = x + lead * 0.9
  pts.push([xe, 0])
  const px = xe + tailGap
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const pad = Math.max(s.wide, 6)
  const minX = Math.min(...xs) - pad
  const maxX = px + s.ps * 0.55 + 2
  const minY = Math.min(...ys) - pad
  const maxY = Math.max(...ys, s.ps * 0.5) + pad
  const [bx, by, bw, bh] = PLANE_BOX[s.plane]
  const plane = [
    `translate(${px.toFixed(1)} 0)`,
    'rotate(90)',
    `scale(${(s.ps / 100).toFixed(4)})`,
    'translate(-50 -50)',
    `scale(${(100 / bw).toFixed(4)} ${(100 / bh).toFixed(4)})`,
    `translate(${(-bx).toFixed(1)} ${(-by).toFixed(1)})`,
  ].join(' ')
  return {
    d: 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L'),
    viewBox: `${minX.toFixed(1)} ${minY.toFixed(1)} ${(maxX - minX).toFixed(1)} ${(maxY - minY).toFixed(1)}`,
    plane,
    planeD: PLANE[s.plane],
    dashed: Boolean(s.dashed),
  }
}
