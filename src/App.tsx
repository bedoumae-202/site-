import { AnimatePresence } from 'motion/react'
import { useEffect, useState } from 'react'
import { I18nProvider } from './i18n'
import Intro from './components/intro/Intro'
import Nav from './components/Nav'
import ProductModal from './components/ProductModal'
import { SvgDefs } from './components/Ornaments'
import Hero from './components/sections/Hero'
import SliceStory from './components/sections/SliceStory'
import Campaigns from './components/sections/Campaigns'
import MenuSection from './components/sections/MenuSection'
import Drinks from './components/sections/Drinks'
import Gallery from './components/sections/Gallery'
import About from './components/sections/About'
import Locations from './components/sections/Locations'
import Instagram from './components/sections/Instagram'
import Footer from './components/sections/Footer'

function Site() {
  const [intro, setIntro] = useState(true)

  useEffect(() => {
    document.documentElement.style.overflow = intro ? 'hidden' : ''
  }, [intro])
  useEffect(() => {
    const on = () => {
      window.scrollTo({ top: 0 })
      setIntro(true)
    }
    window.addEventListener('pasa:replay', on)
    return () => window.removeEventListener('pasa:replay', on)
  }, [])

  const finish = (to: 'menu' | 'top') => {
    setIntro(false)
    requestAnimationFrame(() => {
      if (to === 'menu') document.getElementById('menu')?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
      else window.scrollTo({ top: 0 })
    })
  }

  return (
    <>
      <SvgDefs />
      <a href="#menu" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
        Menu
      </a>
      <Nav />
      <main aria-hidden={intro}>
        <Hero />
        <SliceStory />
        <Campaigns />
        <MenuSection />
        <Drinks />
        <Gallery />
        <About />
        <Locations />
        <Instagram />
      </main>
      <Footer />
      <ProductModal />
      <AnimatePresence>{intro && <Intro key="intro" onFinish={finish} />}</AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <Site />
    </I18nProvider>
  )
}
