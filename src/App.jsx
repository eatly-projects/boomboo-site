import { MotionConfig, useReducedMotion } from 'motion/react'
import { ReactLenis } from 'lenis/react'
import { SiteNav } from '@/features/layout/SiteNav'
import { ScrollProgress } from '@/features/layout/ScrollProgress'
import { HeroBoom } from '@/features/hero/HeroBoom'
import { MarqueeBand } from '@/features/marquee/VelocityMarquee'
import { ProductDialogProvider } from '@/features/shelf/ProductDialog'
import { ProductShelf } from '@/features/shelf/ProductShelf'
import { LevelHeat } from '@/features/level/LevelHeat'
import { DuniaCumi } from '@/features/cumi/DuniaCumi'
import { DuniaAbon } from '@/features/abon/DuniaAbon'
import { ChiliOilSpotlight } from '@/features/chili-oil/ChiliOilSpotlight'
import { RacikPiring } from '@/features/plate/RacikPiring'
import { KuisBoombers } from '@/features/quiz/KuisBoombers'
import { GaleriKursiMerah } from '@/features/gallery/GaleriKursiMerah'
import { StudioStiker } from '@/features/sticker/StudioStiker'
import { FooterOrder } from '@/features/footer/FooterOrder'
import { BoomEasterEgg } from '@/features/footer/BoomEasterEgg'

export default function App() {
  const reduced = useReducedMotion()
  return (
    <MotionConfig reducedMotion="user">
      {/* Smooth scroll hanya bila pengguna tidak memilih "kurangi gerak" */}
      {!reduced && <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }} />}
      <ProductDialogProvider>
        <a
          href="#rak"
          className="sr-only z-[80] rounded-full bg-cokelat px-5 py-3 font-bold text-kertas focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Langsung ke produk
        </a>
        <ScrollProgress />
        <SiteNav />
        <main className="overflow-x-clip">
          <HeroBoom />
          <MarqueeBand />
          <ProductShelf />
          <LevelHeat />
          <DuniaCumi />
          <DuniaAbon />
          <ChiliOilSpotlight />
          <RacikPiring />
          <KuisBoombers />
          <GaleriKursiMerah />
          <StudioStiker />
        </main>
        <FooterOrder />
        <BoomEasterEgg />
      </ProductDialogProvider>
    </MotionConfig>
  )
}
