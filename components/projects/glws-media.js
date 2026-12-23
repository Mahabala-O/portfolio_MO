import { useEffect, useRef, useState } from 'react'
import { useTheme } from 'next-themes'

const DIR = '/images/glws'
const LIVE = 'https://car-ticker.vercel.app'

function License({ path, children }) {
  return (
    <a href={`https://creativecommons.org/licenses/${path}/`} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

// The poster for each theme and width. Hidden ones are lazy, so they are not downloaded.
function Poster({ theme }) {
  return (
    <picture className={`glws-${theme}`}>
      <source media="(min-width: 640px)" srcSet={`${DIR}/price-miles-wide-${theme}.webp`} width="1350" height="1080" />
      <img
        src={`${DIR}/price-miles-phone-${theme}.webp`}
        width="780"
        height="1280"
        loading="lazy"
        alt="Price a car, set to a 2006–2013 Chevrolet Corvette Z06 with 15,000 miles: $43K to $63K, middle $51K. Below, a band falls as miles rise, with a slider for the miles."
      />
    </picture>
  )
}

// A nine-second silent loop of the live page. It plays only while it is on screen, never on its
// own for people who ask for less motion, and always has a pause button.
export function PriceClip() {
  const video = useRef(null)
  const box = useRef(null)
  const { resolvedTheme } = useTheme()
  const [wide, setWide] = useState(null)
  const [wanted, setWanted] = useState(false)
  const [seen, setSeen] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const size = matchMedia('(min-width: 640px)')
    const update = () => setWide(size.matches)
    update()
    size.addEventListener('change', update)
    setWanted(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 })
    watch.observe(box.current)
    return () => {
      size.removeEventListener('change', update)
      watch.disconnect()
    }
  }, [])

  const theme = resolvedTheme === 'dark' ? 'dark' : 'light'
  const src = wide == null ? null : `${DIR}/price-miles-${wide ? 'wide' : 'phone'}-${theme}.mp4`
  useEffect(() => setStarted(false), [src])
  useEffect(() => {
    const v = video.current
    if (!v || !src) return
    if (wanted && seen) {
      // Scrolling away mid-load aborts a play; only a real refusal turns the button back to Play.
      v.play().catch((e) => e.name !== 'AbortError' && setWanted(false))
    } else v.pause()
  }, [wanted, seen, src])

  return (
    <figure className="viz">
      <figcaption>
        <span className="viz-title">Recorded on the live site: move the miles and the range moves</span>
      </figcaption>
      <div className="glws-shot glws-clip" ref={box}>
        <Poster theme="light" />
        <Poster theme="dark" />
        {src && (
          <video
            key={src}
            ref={video}
            src={src}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setStarted(true)}
            style={{ opacity: started ? 1 : 0 }}
          />
        )}
      </div>
      <div className="glws-bar">
        <p className="viz-note">
          Live site, December 2026.
          {/* The phone recording shows no photo. */}
          <span className="glws-wide-only">
            {' '}
            Photo:{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Chevrolet_Corvette_Z06_(4810577500).jpg" target="_blank" rel="noreferrer">
              dave_7 from Lethbridge, Canada
            </a>
            , <License path="by/2.0">CC BY 2.0</License>, cropped.
          </span>
        </p>
        <div>
          <button
            type="button"
            aria-label={wanted ? 'Pause the recording' : 'Play the recording'}
            onClick={() => setWanted((w) => !w)}
          >
            {wanted ? 'Pause' : 'Play'}
          </button>
          <a href={`${LIVE}/price/CHV.COR.C6Z06`} target="_blank" rel="noreferrer">
            Try it live ↗
          </a>
        </div>
      </div>
    </figure>
  )
}

function Shot({ name, alt, children }) {
  return (
    <div>
      <div className="glws-shot">
        {['light', 'dark'].map((theme) => (
          <img
            key={theme}
            className={`glws-${theme}`}
            src={`${DIR}/${name}-${theme}.webp`}
            width="780"
            height="1168"
            loading="lazy"
            alt={alt}
          />
        ))}
      </div>
      <p>{children}</p>
    </div>
  )
}

const CREDITS = [
  ['Lamborghini Diablo', 'Mr.choppers', 'by-sa/3.0', 'File:Early_Lamborghini_Diablo_in_red.jpg'],
  ['Porsche 911 Turbo', 'Alexandre Prevot from Nancy, France', 'by-sa/2.0', 'File:Porsche_964_Turbo_(51885031593).jpg'],
  ['Ferrari 458 Speciale', 'Lukasdesign', 'by-sa/3.0', 'File:Ferrari_458_Speciale.JPG'],
  ['Ford GT', 'TaurusEmerald', 'by-sa/4.0', 'File:2006_Ford_GT_Petersen_Automotive_Museum.jpg'],
  ['Mercedes-Benz SLS', 'MrWalkr', 'by-sa/4.0', 'File:2010_Mercedes-Benz_SLS_AMG_Silver.jpg']
]

export function ProductShots() {
  return (
    <figure className="viz">
      <figcaption>
        <span className="viz-title">Every value comes with a range and the evidence behind it</span>
      </figcaption>
      <div className="glws-pair">
        <Shot name="cars-list" alt="The list of 160 cars on a phone. Each row has a photo, a value, its range and the change over five years. Ford GT: $686K, $669–697K, up 73%.">
          <strong>The list.</strong> Value now, its range, and five years of change. Sorted by that change, biggest gain first.
        </Shot>
        <Shot name="ford-gt-value" alt="The Ford GT's page on a phone: estimated value $686K, low $669K, high $697K, from 25 sales over 365 days, grade A, strong evidence.">
          <strong>A car’s page.</strong> How many sales it rests on, and a grade for how much to trust it.
        </Shot>
      </div>
      <p className="viz-note">
        Live site, December 2026. Photos from Wikimedia Commons, cropped:{' '}
        {CREDITS.map(([car, author, license, file], i) => (
          <span key={car}>
            {i > 0 && '; '}
            <a href={`https://commons.wikimedia.org/wiki/${file}`} target="_blank" rel="noreferrer">
              {car}
            </a>
            , {author}, <License path={license}>{license.replace('by-sa/', 'CC BY-SA ')}</License>
          </span>
        ))}
        .
      </p>
    </figure>
  )
}

export function GuessShot() {
  return (
    <figure className="viz">
      <figcaption>
        <span className="viz-title">Guess first, then see the range</span>
      </figcaption>
      <div className="glws-shot">
        {['light', 'dark'].map((theme) => (
          <picture key={theme} className={`glws-${theme}`}>
            <source media="(min-width: 640px)" srcSet={`${DIR}/guess-wide-${theme}.webp`} width="1350" height="655" />
            <img
              src={`${DIR}/guess-phone-${theme}.webp`}
              width="780"
              height="1097"
              loading="lazy"
              alt="Call it before you look, after a guess. A Ferrari 296 with 920 miles: $290K to $390K. The guess, $420K, sits just past the end of the range, and the page says it is 8% over."
            />
          </picture>
        ))}
      </div>
      <p className="viz-note">
        Live site, December 2026, with an example guess. Photo:{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Ferrari_296_GTB.jpg" target="_blank" rel="noreferrer">
          MrWalkr
        </a>
        , <License path="by-sa/4.0">CC BY-SA 4.0</License>, cropped.
      </p>
    </figure>
  )
}
