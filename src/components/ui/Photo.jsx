import { useEffect, useState } from 'react'

// Les photos viennent du CDN Decathlon (champ medias.images.product des JSON). Le CDN redimensionne à la volée
// (?f=LARGEURx0) : on demande la bonne taille, puis l'original si ça échoue, puis le `fallback` (illustration).
export const sized = (url, w) => (url ? `${url}?format=auto&quality=70&f=${w}x0` : url)

export default function Photo({ src, w = 600, alt = '', fallback = null, priority = false, ...rest }) {
  const [step, setStep] = useState(0) // 0 = taille adaptée, 1 = original, 2 = échec
  useEffect(() => setStep(0), [src])
  if (!src || step === 2) return fallback
  return (
    <img
      src={step === 0 ? sized(src, w) : src}
      srcSet={step === 0 ? `${sized(src, w)} 1x, ${sized(src, w * 2)} 2x` : undefined}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setStep((s) => s + 1)}
      {...rest}
    />
  )
}
