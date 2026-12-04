import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { KC } from '../../data/content'

// Vélo gravel : tubes à joints arrondis, roues complètes (jante, rayons croisés, moyeu, disque, étriers),
// pneus à crampons, cintre courbé, transmission détaillée. Même repère et mêmes groupes que l'ancienne version :
// la vue éclatée (OFF), les vignettes et la mise en avant des pièces (`part`) fonctionnent à l'identique.
const K = 0.01
const OFF = { frame: [0, 0, 0], rw: [-85, -30, 0], fw: [85, -30, 0], fork: [45, 25, 0], bar: [45, 75, 0], seat: [-35, 85, 0], drive: [0, -65, 55] }
const UP = new THREE.Vector3(0, 1, 0)
const V = (p) => new THREE.Vector3(p[0] * K, p[1] * K, p[2] * K)

const FINISH = {
  paint: { roughness: 0.45, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.2 },
  metal: { roughness: 0.28, metalness: 0.95 },
  alloy: { roughness: 0.4, metalness: 0.8 },
  rubber: { roughness: 0.95, metalness: 0 },
  carbon: { roughness: 0.38, metalness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.2 },
  leather: { roughness: 0.55, metalness: 0 },
}
function Mat({ c, on, k = 'alloy' }) {
  return <meshPhysicalMaterial color={c} {...FINISH[k]} emissive={on ? '#3b82f6' : '#000'} emissiveIntensity={on ? 0.16 : 0} />
}

// Tube entre deux points, avec bouts arrondis (cap) pour des raccords lisses
function Seg({ a, b, c, w, on, k, cap = true, seg = 14 }) {
  const { pos, quat, len } = useMemo(() => {
    const va = V(a), vb = V(b)
    return { pos: va.clone().add(vb).multiplyScalar(0.5), len: va.distanceTo(vb), quat: new THREE.Quaternion().setFromUnitVectors(UP, vb.clone().sub(va).normalize()) }
  }, [a, b])
  const r = Math.max(0.004, (w * K) / 2)
  return (
    <>
      <mesh position={pos} quaternion={quat}>
        <cylinderGeometry args={[r, r, Math.max(len, 0.001), seg]} />
        <Mat c={c} on={on} k={k} />
      </mesh>
      {cap && [a, b].map((p, i) => (
        <mesh key={i} position={V(p)}>
          <sphereGeometry args={[r, 12, 10]} />
          <Mat c={c} on={on} k={k} />
        </mesh>
      ))}
    </>
  )
}

function Torus({ cx, cy, r, z = 0, tube, c, on, k, seg = 28, rad = 96 }) {
  return (
    <mesh position={[cx * K, cy * K, z * K]}>
      <torusGeometry args={[r * K, tube * K, seg, rad]} />
      <Mat c={c} on={on} k={k} />
    </mesh>
  )
}

// Cylindre d'axe Z (moyeu, disque, pignons, plateau)
function Disc({ x, y, z, r, r2 = r, h, c, on, k }) {
  return (
    <mesh position={[x * K, y * K, z * K]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[r * K, r2 * K, h * K, 40]} />
      <Mat c={c} on={on} k={k} />
    </mesh>
  )
}

function Blob({ p, s, c, on, k }) {
  return (
    <mesh position={V(p)} scale={s.map((v) => v * K)}>
      <sphereGeometry args={[1, 28, 18]} />
      <Mat c={c} on={on} k={k} />
    </mesh>
  )
}

function Knobs({ cx, cy, r, w, n, c, on, depth }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, side = i % 2 ? 1 : -1
      o.position.set((cx + r * Math.cos(a)) * K, (cy + r * Math.sin(a)) * K, side * w * 0.3 * K)
      o.rotation.set(0, side * 0.35, a)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [cx, cy, r, w, n])
  return (
    <instancedMesh ref={ref} args={[null, null, n]} key={n}>
      <boxGeometry args={[depth * K, 3.2 * K, w * 0.3 * K]} />
      <Mat c={c} on={on} k="rubber" />
    </instancedMesh>
  )
}

export default function BikeModel({ cfg, part = 0, asm }) {
  const refs = useRef({})
  useFrame((_, dt) => {
    if (!asm) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    asm.E.current = reduce ? asm.target.current : asm.E.current + (asm.target.current - asm.E.current) * (1 - Math.exp(-dt * 7))
    for (const k in OFF) refs.current[k]?.position.set(OFF[k][0] * asm.E.current * K, OFF[k][1] * asm.E.current * K, OFF[k][2] * asm.E.current * K)
  })

  const g = { frame: [], rw: [], fw: [], fork: [], bar: [], seat: [], drive: [] }
  let n = 0
  const add = (grp, el) => g[grp].push(el)
  const L = (grp, a, b, c, w, t, k = 'alloy', cap = true) => add(grp, <Seg key={n++} a={a} b={b} c={c} w={w} on={part === t} k={k} cap={cap} seg={w < 3 ? 6 : 14} />)

  const TW = [17, 10, 21][cfg.tire]
  const TR = 77 - TW / 2
  const tireC = cfg.tire === 1 ? '#202127' : '#1b1c20'
  ;[-120, 120].forEach((x) => {
    const grp = x < 0 ? 'rw' : 'fw'
    // pneu, bande beige sur le flanc (gravel / tout-terrain), crampons
    add(grp, <Torus key={n++} cx={x} cy={-35} r={TR} tube={TW / 2} c={tireC} on={part === 4} k="rubber" seg={24} rad={110} />)
    if (cfg.tire !== 1) {
      ;[-1, 1].forEach((s) => add(grp, <Torus key={n++} cx={x} cy={-35} z={s * TW * 0.36} r={TR - TW * 0.1} tube={0.9} c="#b9a98a" on={part === 4} k="rubber" seg={6} rad={110} />))
      add(grp, <Knobs key={n++} cx={x} cy={-35} r={TR + TW / 2 - 0.2} w={TW} n={cfg.tire === 2 ? 64 : 48} c={tireC} on={part === 4} depth={cfg.tire === 2 ? 2.4 : 1.5} />)
    }
    // jante creuse + moyeu + axe
    add(grp, <Torus key={n++} cx={x} cy={-35} r={61} tube={3.4} c="#c4c8d0" on={part === 4} k="metal" seg={14} rad={110} />)
    add(grp, <Disc key={n++} x={x} y={-35} z={0} r={5} h={15} c="#9aa0aa" on={part === 3} k="metal" />)
    add(grp, <Disc key={n++} x={x} y={-35} z={0} r={2} h={24} c="#555b66" on={part === 3} k="metal" />)
    // 24 rayons croisés
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, s = i % 2 ? 1 : -1, ra = a + s * 0.32
      L(grp, [x + 6 * Math.cos(a), -35 + 6 * Math.sin(a), s * 5.5], [x + 58.5 * Math.cos(ra), -35 + 58.5 * Math.sin(ra), 0], '#aeb4be', 0.9, 4, 'metal', false)
    }
    // disque de frein + étrier (côté opposé à la transmission)
    add(grp, <Disc key={n++} x={x} y={-35} z={-8} r={21} h={0.9} c="#c9ccd2" on={part === 3} k="metal" />)
    add(grp, <Disc key={n++} x={x} y={-35} z={-8} r={7} h={1.4} c="#3a3d45" on={part === 3} k="metal" />)
    add(grp, <Blob key={n++} p={[x + 17, -35 + 17, -8]} s={[5, 7, 3.5]} c="#2a2c33" on={part === 3} k="alloy" />)
  })

  const f = KC[cfg.color][1], bb = [-20, -40, 0], st = [-45, 55, 0], ht = [75, 62, 0], hb = [85, 30, 0]
  ;[-10, 10].forEach((z) => {
    L('frame', [-120, -35, z], [bb[0], bb[1], z / 2], f, 6.5, 0, 'paint')
    L('frame', [-120, -35, z], [st[0], st[1], z / 3], f, 5.5, 0, 'paint')
    L('fork', [hb[0], hb[1], z / 2], [102, -4, z * 0.9], '#2d3037', 8, 1, 'carbon')
    L('fork', [102, -4, z * 0.9], [120, -35, z], '#2d3037', 6.5, 1, 'carbon')
  })
  add('fork', <Blob key={n++} p={[hb[0] + 1, hb[1] - 2, 0]} s={[6, 5, 14]} c="#2d3037" on={part === 1} k="carbon" />)
  L('frame', bb, st, f, 10, 0, 'paint')
  L('frame', st, ht, f, 10, 0, 'paint')
  L('frame', bb, hb, f, 13, 0, 'paint')
  L('frame', ht, hb, f, 13, 0, 'paint')
  add('frame', <Blob key={n++} p={[bb[0], bb[1], 0]} s={[9, 9, 11]} c={f} on={part === 0} k="paint" />)

  // selle : coque arrière + nez + rails, selon le type choisi
  L('seat', st, [-52, 82, 0], '#555b66', 5.5, 5, 'alloy')
  const saddle = [
    { c: '#17171c', k: 'rubber', r: [[-68, 88, 0], [10, 3, 7.5]], f: [[-47, 88, 0], [16, 2.4, 3.6]] },
    { c: '#25272e', k: 'rubber', r: [[-68, 88, 0], [14, 5, 11]], f: [[-46, 88, 0], [16, 4, 5.2]] },
    { c: '#6b4226', k: 'leather', r: [[-68, 89, 0], [12, 4, 9]], f: [[-47, 89, 0], [16, 3, 4.2]] },
  ][cfg.saddle]
  add('seat', <Blob key={n++} p={saddle.r[0]} s={saddle.r[1]} c={saddle.c} on={part === 5} k={saddle.k} />)
  add('seat', <Blob key={n++} p={saddle.f[0]} s={saddle.f[1]} c={saddle.c} on={part === 5} k={saddle.k} />)
  ;[-3, 3].forEach((z) => L('seat', [-72, 84, z], [-34, 85, z * 0.5], '#8b919c', 1.6, 5, 'metal', false))
  if (cfg.saddle === 2) [-8, 8].forEach((z) => { for (let i = 0; i < 4; i++) L('seat', [-66, 83 + i * 1.6, z], [-62, 84.6 + i * 1.6, z], '#9aa0aa', 1.8, 5, 'metal', false) })

  // cintre drop en courbe continue, potence, cocottes de frein
  L('bar', ht, [72, 82, 0], '#555b66', 7, 0, 'alloy')
  L('bar', [72, 82, 0], [88, 84, 0], '#555b66', 8, -1, 'alloy')
  const curve = new THREE.CatmullRomCurve3([[94, 58, -30], [108, 64, -30], [106, 80, -30], [92, 84, -27], [88, 84, -14], [88, 84, 0], [88, 84, 14], [92, 84, 27], [106, 80, 30], [108, 64, 30], [94, 58, 30]].map(V), false, 'catmullrom', 0.4)
  add('bar', (
    <mesh key={n++}>
      <tubeGeometry args={[curve, 140, 1.5 * K * 2, 14, false]} />
      <Mat c="#17171c" on={false} k="rubber" />
    </mesh>
  ))
  ;[-30, 30].forEach((z) => add('bar', <Blob key={n++} p={[106, 84, z]} s={[7, 5, 4]} c="#222328" on={false} k="rubber" />))

  // transmission : plateau, manivelles, pédales, cassette, dérailleur, chaîne
  add('drive', <Torus key={n++} cx={-20} cy={-40} z={12} r={25} tube={1.3} c="#2b2e36" on={part === 2} k="metal" seg={6} rad={64} />)
  add('drive', <Disc key={n++} x={-20} y={-40} z={12} r={9} h={2} c="#3a3d45" on={part === 2} k="metal" />)
  ;[0, 1, 2, 3, 4].forEach((i) => add('drive', <Disc key={n++} x={-120} y={-35} z={10 + i * 1.8} r={15 - i * 1.7} h={1.6} c={i % 2 ? '#8a909b' : '#6d737e'} on={part === 2} k="metal" />))
  L('drive', [-112, -42, 14], [-108, -62, 14], '#2b2e36', 3.5, 2, 'alloy')
  add('drive', <Disc key={n++} x={-108} y={-62} z={14} r={4} h={3} c="#aeb4be" on={part === 2} k="metal" />)
  add('drive', <Disc key={n++} x={-112} y={-44} z={14} r={3} h={3} c="#aeb4be" on={part === 2} k="metal" />)
  L('drive', [-120, -20, 11], [-20, -15, 12], '#555b66', 1.8, 2, 'metal', false)
  L('drive', [-120, -50, 11], [-20, -65, 12], '#555b66', 1.8, 2, 'metal', false)
  ;[[1, 16], [-1, -16]].forEach(([d, z]) => {
    const tip = [-20 + 22 * d, -40 - 24 * d]
    L('drive', [-20, -40, z], [tip[0], tip[1], z], '#2b2e36', 5.5, 2, 'alloy')
    add('drive', <mesh key={n++} position={[tip[0] * K, tip[1] * K, z * 1.5 * K]}><boxGeometry args={[13 * K, 2 * K, 7 * K]} /><Mat c="#17171c" on={part === 2} k="rubber" /></mesh>)
  })

  return (
    <group position={[0, 0.1, 0]}>
      {Object.keys(g).map((k) => <group key={k} ref={(el) => (refs.current[k] = el)}>{g[k]}</group>)}
    </group>
  )
}
