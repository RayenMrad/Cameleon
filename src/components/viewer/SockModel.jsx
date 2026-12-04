import { useMemo } from 'react'
import * as THREE from 'three'

// Chaussette modélisée comme un tube lisse le long d'une ligne médiane (jambe -> talon -> pied -> orteils).
// Maillage indexé (normales lisses), texture de côtes tricotées, zones renforcées en couleur avec bords fondus.
const PATH = [[-10, 120, 26], [-10, 85, 25], [-10, 50, 23], [-12, 15, 22], [-16, -18, 25], [-4, -48, 29], [22, -66, 25], [52, -76, 23], [82, -80, 21], [102, -80, 15], [111, -80, 4]]
const ACC = [217, 130, 43]
const CUFF = [31, 90, 214]
const SEG = 80
const N = 64
const sm = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

function knitTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, 128, 128)
  for (let x = 0; x < 128; x += 8) {
    g.fillStyle = '#d4d4d4'; g.fillRect(x, 0, 3, 128)
    g.fillStyle = '#ffffff'; g.fillRect(x + 4, 0, 2, 128)
  }
  for (let y = 0; y < 128; y += 4) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, y, 128, 1) }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function build(zone, color) {
  const curve = new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'catmullrom', 0.5)
  const pts = Array.from({ length: SEG + 1 }, (_, k) => curve.getPoint(k / SEG))
  const base = /noir/i.test(color) ? [48, 47, 54] : [236, 236, 242]
  const pos = [], col = [], uv = [], idx = []
  const tmp = new THREE.Color()
  pts.forEach((p, k) => {
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(SEG, k + 1)]
    let tx = b.x - a.x, ty = b.y - a.y
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l
    const s = (k / SEG) * (PATH.length - 1)
    for (let j = 0; j <= N; j++) {
      const q = (j / N) * 6.2832, c = Math.cos(q)
      pos.push((p.x - ty * c * p.z - 20) * 0.01, (p.y + tx * c * p.z - 18) * 0.01, Math.sin(q) * p.z * 0.85 * 0.01)
      const heel = sm(s, 3.8, 4.4) * (1 - sm(s, 5.6, 6.2)) * sm(c, -0.1, 0.2)
      const toe = sm(s, 7.7, 8.3)
      const arch = sm(s, 6, 6.5) * (1 - sm(s, 7.5, 8)) * sm(c, 0.2, 0.5)
      const m = [heel, toe, arch][zone] || 0
      const cuff = 1 - sm(s, 0.85, 1.05)
      const rgb = base.map((v, i) => v + (ACC[i] - v) * m).map((v, i) => v + (CUFF[i] - v) * cuff)
      tmp.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace)
      col.push(tmp.r, tmp.g, tmp.b)
      uv.push((j / N) * 14, (k / SEG) * 20)
    }
  })
  const W = N + 1
  for (let k = 0; k < SEG; k++)
    for (let j = 0; j < N; j++) {
      const a = k * W + j, b = a + 1, c = a + W + 1, d = a + W
      idx.push(a, b, c, a, c, d)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export default function SockModel({ zone = 0, color = 'blanc' }) {
  const geo = useMemo(() => build(zone, color), [zone, color])
  const tex = useMemo(knitTexture, [])
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial vertexColors map={tex} bumpMap={tex} bumpScale={3} side={THREE.DoubleSide} roughness={0.92} metalness={0} sheen={1} sheenRoughness={0.6} sheenColor="#ffffff" />
    </mesh>
  )
}
