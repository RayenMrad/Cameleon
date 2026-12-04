import { useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import BikeModel from './BikeModel'
import SockModel from './SockModel'
import { TILES } from '../../data/content'
import { useStore } from '../../state/StoreContext'

// Éclairage de studio sans fichier externe : l'environnement est fabriqué avec des panneaux lumineux (Lightformer),
// ce qui donne de vrais reflets sur la peinture, le métal et le vernis, même hors ligne.
function Lights({ res = 128 }) {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={1.5} />
      <directionalLight position={[-5, 3, -4]} intensity={0.35} />
      <Environment resolution={res} frames={1} environmentIntensity={0.5}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, 3]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.3} position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.3} position={[6, 2, -1]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={1.1} position={[0, -2, -6]} scale={4} color="#ffd9b0" />
      </Environment>
    </>
  )
}

function Model({ kind, cfg, part, zone, color, asm }) {
  return kind === 'velo' ? <BikeModel cfg={cfg} part={part} asm={asm} /> : <SockModel zone={zone} color={color} />
}

// Le modèle d'origine est tourné de ry (axe Y) puis rx (axe X) : on reproduit la même chose pour les vignettes.
const camFor = (ry, rx, d) => [-Math.sin(ry) * Math.cos(rx) * d, Math.sin(rx) * d, Math.cos(ry) * Math.cos(rx) * d]

export default function Viewer3D({ kind, cfg, part, zone, color, asm, exploded, msg, onExplode }) {
  const ctl = useRef()
  const { flags } = useStore()
  const [auto, setAuto] = useState(false)
  const label = `Modèle 3D ${kind === 'velo' ? 'du vélo' : 'de la chaussette'}. Faites glisser ou utilisez les flèches pour tourner.`

  // d > 0 : le modèle tourne vers la droite (la caméra orbite dans l'autre sens)
  const orbit = (fn) => {
    const c = ctl.current
    if (!c) return
    const v = c.object.position.clone().sub(c.target)
    fn(v)
    c.object.position.copy(v.add(c.target))
    c.update()
  }
  const rot = (d) => orbit((v) => v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -d))
  const tilt = (d) => orbit((v) => { const s = new THREE.Spherical().setFromVector3(v); s.phi = Math.max(0.2, Math.min(2.6, s.phi + d)); v.setFromSpherical(s) })
  const zoom = (f) => { const c = ctl.current; if (!c) return; c.object.position.sub(c.target).multiplyScalar(1 / f).add(c.target); c.update() }
  const key = (e) => {
    const m = { ArrowLeft: () => rot(-0.2), ArrowRight: () => rot(0.2), ArrowUp: () => tilt(-0.15), ArrowDown: () => tilt(0.15) }[e.key]
    if (m) { e.preventDefault(); m() }
  }
  const d = kind === 'velo' ? 6.6 : 5.2

  return (
    <div className="v3d">
      <span className="k">Vue 3D interactive</span>
      <div className="cv" tabIndex={0} role="img" aria-label={label} onKeyDown={key}>
        <Canvas camera={{ position: camFor(0.6, 0.18, d), fov: 32 }} dpr={[1, 2]} gl={{ antialias: true }}>
          <Lights res={256} />
          <Model kind={kind} cfg={cfg} part={part} zone={zone} color={color} asm={asm} />
          <ContactShadows position={[0, kind === 'velo' ? -0.96 : -0.95, 0]} opacity={0.4} blur={2.6} scale={9} far={2} />
          <OrbitControls ref={ctl} enablePan={false} enableDamping minDistance={2.2} maxDistance={11} autoRotate={auto && !flags.calm} autoRotateSpeed={2.2} />
        </Canvas>
      </div>
      <div className="row">
        <button onClick={() => rot(-0.35)}>Tourner à gauche</button>
        <button onClick={() => rot(0.35)}>Tourner à droite</button>
        <button onClick={() => zoom(1.2)}>Zoom +</button>
        <button onClick={() => zoom(1 / 1.2)}>Zoom −</button>
        <button aria-pressed={auto} onClick={() => setAuto(!auto)}>Rotation auto</button>
        {kind === 'velo' && <button id="kx" aria-pressed={exploded} onClick={onExplode}>{exploded ? 'Remonter le vélo' : 'Vue éclatée'}</button>}
      </div>
      <div className="asm" role="status" hidden={!msg}>{msg}</div>
    </div>
  )
}

export function Tiles({ kind, cfg, part, zone, color }) {
  return TILES[kind].map(([label, ry, rx, z]) => (
    <figure className="tile" key={label}>
      <div className="cv" role="img" aria-label={`${label}, modèle simplifié`}>
        <Canvas frameloop="demand" dpr={1} camera={{ position: [0, 0, kind === 'velo' ? 6.6 : 5.2], fov: 32 }}>
          <Lights res={64} />
          <group rotation={[rx, ry, 0]} scale={z}>
            <Model kind={kind} cfg={cfg} part={part} zone={zone} color={color} asm={null} />
          </group>
        </Canvas>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  ))
}
