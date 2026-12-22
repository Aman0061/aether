import { useEffect, useState } from 'react'
import { useScrollAnimation } from '../hooks/useScrollAnimation'
import { useLanguage } from '../context/LanguageContext'
import { homeTranslations } from '../translations/home'
import { imageSrcSet } from '../utils/responsiveImage'
import LoadingImage from './LoadingImage'

const slides = [
  '/images/Contemporary house 340/k1.webp',
  '/images/home-1.jpg',
  '/images/home-2.jpg',
]

const Hero = () => {
  const heroRef = useScrollAnimation()
  const { lang } = useLanguage()
  const t = homeTranslations[lang]
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotion.matches) return

    const timer = window.setTimeout(() => {
      setActiveSlide((current) => (current + 1) % slides.length)
    }, 4500)
    return () => window.clearTimeout(timer)
  }, [activeSlide])

  return (
    <header ref={heroRef} className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((src, index) => (
          <LoadingImage
            key={src}
            src={src}
            srcSet={imageSrcSet(src)}
            sizes="100vw"
            alt=""
            containerClassName={`hero-slide inset-0 ${index === activeSlide ? 'is-active' : ''}`}
            className="w-full h-full object-cover object-center"
            fetchPriority={index === 0 ? 'high' : 'auto'}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-black/50"></div>

      <div className="absolute inset-0 flex flex-col justify-center items-center text-center text-white px-4">
        <p className="fade-in-up text-base md:text-lg tracking-[0.3em] uppercase mb-6 font-bold text-shadow-sm">
          {t.heroSubtitle}
        </p>

        <h1 className="fade-in-up text-5xl md:text-6xl lg:text-7xl font-serif font-medium tracking-tight leading-tight drop-shadow-lg delay-100">
          {t.heroTitle} <br />
          <span className="">{t.heroTitleItalic}</span>
        </h1>

        <div className="fade-in-up mt-12 delay-200">
          <a
            href="#projects"
            className="inline-block border-2 border-white px-10 py-4 text-xs md:text-sm tracking-[0.25em] uppercase font-bold hover:bg-white hover:text-black transition-all duration-300"
          >
            {t.heroCta}
          </a>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-3">
        {slides.map((src, index) => (
          <button
            key={src}
            type="button"
            onClick={() => setActiveSlide(index)}
            aria-label={`${lang === 'RU' ? 'Показать фотографию' : 'Show photo'} ${index + 1}`}
            aria-pressed={index === activeSlide}
            className="group flex h-10 items-center px-1"
          >
            <span className={`block h-0.5 transition-all duration-500 ${index === activeSlide ? 'w-10 bg-white' : 'w-6 bg-white/50 group-hover:bg-white/80'}`} />
          </button>
        ))}
      </div>
    </header>
  )
}

export default Hero
