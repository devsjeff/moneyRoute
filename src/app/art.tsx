import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'

export function Headline() {
  return <div className="intro">
    <h1>Send money home <span>for less.
      <svg className="swash" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 17Q101 -5 300 4L286 10 297 14Q128 12 9 26L16 21Z" fill="#ffea32" />
      </svg>
      <svg className="rays" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M7 39Q16 16 20 5M21 45Q35 29 52 18M30 57Q44 53 60 52" />
      </svg>
    </span></h1>
    <p>Compare exchange rates and transfer fees from Malaysia and Singapore.</p>
  </div>
}

const slides = [
  ['kl', 'A man checking his phone in front of the Petronas Towers in Kuala Lumpur'],
  ['sg', 'A woman using her phone at Marina Bay in Singapore'],
  ['india', 'A mother and daughter in India smiling at a phone together'],
]

function Plane() {
  return <svg viewBox="0 0 236 126" className="plane" aria-hidden="true">
    <path d="M-4 101C43 127 117 90 96 62C78 38 42 94 99 94C126 94 145 74 158 58" strokeDasharray="7 7"/>
    <path d="M148 37 223 8 191 75 177 52 223 8 166 45Z" fill="white"/>
    <path d="M166 45 169 67 183 61M169 67 177 52"/>
  </svg>
}

function Doodle({number}: {number: number}) {
  if (number === 1) return <svg className="loop" viewBox="0 0 90 162" aria-hidden="true">
    <path d="M19 5C3 59 84 100 81 57 78 20 1 68 24 122 33 142 52 148 70 149M50 126Q59 141 76 149L48 158"/>
  </svg>
  return <svg className="burst" viewBox="0 0 102 106" aria-hidden="true">
    {Array.from({length: 15}, (_,n) => <path key={n} transform={'rotate(' + (n*24) + ' 51 53)'} d={'M51 ' + (34+n%4) + 'L' + (50+n%3) + ' ' + (5+n*11%13)}/>)}
  </svg>
}

export function Gallery() {
  const [current, set] = useState(0)
  function cycle(by: number) {
    set((current + by + slides.length) % slides.length)
  }
  return <div className="gallery" role="region" aria-label="Sending money home" aria-roledescription="carousel">
    <div className="feature">
      <div className="picture" key={current}>
        <img className="photo" src={'/photos/'+slides[current][0]+'.webp'} alt={slides[current][1]} fetchPriority="high" />
        {current !== 2 && <Plane/>}
      </div>
      <div className="carousel-buttons">
        <button type="button" aria-label="Previous photo" onClick={()=>cycle(-1)}><ArrowLeft/></button>
        <button type="button" aria-label="Next photo" onClick={()=>cycle(1)}><ArrowRight/></button>
      </div>
    </div>
    {[1,2].map(n => {
      const [id,alt] = slides[(current+n)%3]
      return <button key={n} className={'peek peek-'+n} onClick={()=>cycle(n)} aria-label={'Show photo — '+alt}>
        <Doodle number={n}/>
        <span><img src={'/photos/'+id+'.webp'} alt="" className={'photo '+id} /></span>
      </button>
    })}
  </div>
}

export function Divider() {
  return <div className="divider" aria-hidden="true">
    <svg viewBox="0 0 100 44"><path d="M0 33C23 34 58 5 42 4C24 3 20 44 51 36C73 30 88 1 74 5C57 10 52 36 81 33H100"/></svg>
  </div>
}
