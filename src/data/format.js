export const eur = (n) => n.toFixed(2).replace('.', ',') + ' €'
export const fr = (n) => String(n).replace('.', ',')
export const COLORS = { blanc: '#fff', noir: '#26252b', beige: '#b79a76' }
// « blanc ultra », « noir fumé », « beige crème »… : on retrouve la teinte par le premier mot reconnu
export const hex = (name = '') => COLORS[Object.keys(COLORS).find((k) => name.toLowerCase().includes(k))] || '#9aa0aa'
