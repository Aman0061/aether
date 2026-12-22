import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../context/LanguageContext'

// The frame keeps its parent's size while a lazy or cached image is loading.
const LoadingImage = ({ containerClassName = '', className = '', tone = 'light', src, srcSet, alt = '', ...props }) => {
  const imageRef = useRef(null)
  const [status, setStatus] = useState('loading')
  const { lang } = useLanguage()

  useEffect(() => {
    const image = imageRef.current
    if (image?.complete && image.currentSrc) {
      setStatus(image.naturalWidth ? 'loaded' : 'error')
    } else {
      setStatus('loading')
    }
  }, [src, srcSet])

  return (
    <span className={`image-frame ${containerClassName}`} data-image-status={status} data-tone={tone}>
      <img
        {...props}
        ref={imageRef}
        src={src}
        srcSet={srcSet}
        alt={alt}
        aria-hidden={status === 'error' ? true : undefined}
        className={className}
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
      />
      {status === 'error' && (
        <span className="image-frame-error" role="img" aria-label={lang === 'RU' ? 'Фотография не загрузилась' : 'Image unavailable'}>
          {lang === 'RU' ? 'Фотография не загрузилась' : 'Image unavailable'}
        </span>
      )}
    </span>
  )
}

export default LoadingImage
