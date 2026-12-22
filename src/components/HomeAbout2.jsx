import { useScrollAnimation } from '../hooks/useScrollAnimation'
import { useLanguage } from '../context/LanguageContext'
import { homeTranslations } from '../translations/home'
import { imageSrcSet } from '../utils/responsiveImage'
import LoadingImage from './LoadingImage'

const HomeAbout2 = () => {
  const sectionRef = useScrollAnimation()
  const { lang } = useLanguage()
  const t = homeTranslations[lang]

  return (
    <section
      ref={sectionRef}
      className="py-24 md:py-40 px-6 md:px-24 bg-white"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16 items-center">
          <div className="md:col-span-6 fade-in-up">
            <p className="text-neutral-800 text-lg md:text-xl font-normal leading-relaxed mb-8 text-balance">
              {t.block2Text1}
            </p>
            <p className="text-neutral-800 text-lg md:text-xl font-normal leading-relaxed max-w-lg text-balance">
              {t.block2Text2}
            </p>
          </div>
          <div className="md:col-span-6 fade-in-up delay-100">
            <div className="aspect-square md:aspect-[4/3] overflow-hidden">
              <LoadingImage
                src="/images/home-1.jpg"
                srcSet={imageSrcSet('/images/home-1.jpg')}
                sizes="(min-width: 768px) 50vw, 100vw"
                alt="Vimana Design"
                loading="lazy"
                className="w-full h-full object-cover hover:grayscale-0 transition-all duration-700"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeAbout2
