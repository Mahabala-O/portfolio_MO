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

export function GuessShot() {
  return (
    <figure className="viz">
      <figcaption>
        <span className="viz-title">Call it before you look: guess, then see the range</span>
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
