import { hex } from '../../data/format'

// Illustration SVG de secours (accessoires de démo sans photo, ou photo qui ne charge pas)
export default function ProductArt({ p }) {
  const c = hex(p.color)
  const s = { stroke: '#8d8a99', strokeWidth: 2 }
  let body
  if (p.type === 'Chaussettes')
    body = [0, 55, 110].map((x) => <path key={x} transform={`translate(${x})`} d="M30 30h35v90q0 15-14 24l-20 18q-18 12-27-6t8-27l18-17z" fill={c} {...s} />)
  else if (p.type === 'Vélos')
    body = (
      <>
        <g fill="none" stroke="#4b5361" strokeWidth="7"><circle cx="45" cy="125" r="36" /><circle cx="155" cy="125" r="36" /></g>
        <path d="M45 125L95 128 82 68 45 125M82 68L137 65 95 128M133 52L155 125M82 68L77 53h-12M82 53h8M133 52h14q10 3 2 14" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" />
      </>
    )
  else if (p.id === 'bd') body = <path d="M75 55h50v120H75zM85 35h30v20H85z" fill={c} {...s} />
  else if (p.id === 'cq') body = <path d="M25 125q5-75 80-75t75 75q-75-20-155 0z" fill={c} {...s} />
  else body = <path d="M30 80l140-15-25 60-100 10z" fill={c} {...s} />
  return <svg viewBox="0 0 200 200" aria-hidden="true">{body}</svg>
}
