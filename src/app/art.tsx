export function Headline() {
  return <div className="intro">
    <div>
      <h1>Compare money<br/>transfer rates<br/><span>in one place.
        <svg className="swash" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M2 17Q101 -5 300 4L286 10 297 14Q128 12 9 26L16 21Z" fill="#ffea32" />
        </svg>
      </span></h1>
      <p>See exchange rates, fees and payouts side by side for transfers from Malaysia and Singapore.</p>
    </div>
    <img className="artwork" src="/route-collage.webp" width="1448" height="1086" fetchPriority="high" alt="Kuala Lumpur and Singapore skylines with a rupee coin"/>
  </div>
}

export function Divider() {
  return <div className="divider" aria-hidden="true">
    <svg viewBox="0 0 100 44"><path d="M0 33C23 34 58 5 42 4C24 3 20 44 51 36C73 30 88 1 74 5C57 10 52 36 81 33H100"/></svg>
  </div>
}
