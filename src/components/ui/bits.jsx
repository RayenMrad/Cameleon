export const Demo = () => <span className="demo">démo</span>

export function Stars({ value, children }) {
  return (
    <span className="stars">
      <i style={{ '--v': `${(value / 5) * 100}%` }} role="img" aria-label={`Note ${String(value).replace('.', ',')} sur 5`} />
      {children}
    </span>
  )
}

// Bouton à état (aria-pressed), équivalent de B() dans la maquette
export function Tog({ on, onClick, children, ...rest }) {
  return (
    <button type="button" aria-pressed={!!on} onClick={onClick} {...rest}>
      {children}
    </button>
  )
}

export function Icon({ k }) {
  const P = {
    truck: <><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="7" cy="17.5" r="1.8" fill="currentColor" /><circle cx="17" cy="17.5" r="1.8" fill="currentColor" /></>,
    ret: <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
    shield: <><path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>,
    tool: <path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true">{P[k]}</svg>
}
