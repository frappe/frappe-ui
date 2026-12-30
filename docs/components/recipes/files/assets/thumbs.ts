// Small generated pictures so image files show a real thumbnail in the grid.
const wrap = (body: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice">${body}</svg>`,
  )

export const dusk = wrap(
  `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3f7a"/><stop offset=".55" stop-color="#e58a6b"/><stop offset="1" stop-color="#f4c38b"/></linearGradient></defs>` +
    `<rect width="640" height="400" fill="url(#g)"/><circle cx="430" cy="255" r="46" fill="#fbe3b0"/>` +
    `<rect y="272" width="640" height="128" fill="#2f3560"/><rect y="272" width="640" height="3" fill="#f4c38b" opacity=".6"/>` +
    `<path d="M0 325H640M0 355H640" stroke="#4a5090" stroke-width="3"/>` +
    `<rect x="60" y="236" width="170" height="10" fill="#1f2347"/><rect x="90" y="246" width="12" height="96" fill="#1f2347"/><rect x="186" y="246" width="12" height="96" fill="#1f2347"/>`,
)

const awnings = ['#d9776a', '#e8b65c', '#6fa58a', '#6d8fc4']
export const market = wrap(
  `<rect width="640" height="400" fill="#f3ead9"/><rect y="300" width="640" height="100" fill="#cdbb9a"/>` +
    awnings
      .map(
        (c, i) =>
          `<rect x="${30 + i * 150}" y="110" width="130" height="52" rx="6" fill="${c}"/>` +
          `<rect x="${40 + i * 150}" y="162" width="110" height="140" fill="#fff8ea"/>` +
          `<rect x="${52 + i * 150}" y="250" width="38" height="36" fill="${c}" opacity=".55"/><rect x="${100 + i * 150}" y="250" width="38" height="36" fill="${c}" opacity=".35"/>`,
      )
      .join(''),
)

export const rooftops = wrap(
  `<rect width="640" height="400" fill="#cfe3ef"/><circle cx="120" cy="90" r="34" fill="#fff3c9"/>` +
    `<path d="M0 260 L90 190 L170 250 L260 170 L360 255 L450 200 L560 260 L640 215 V400 H0Z" fill="#9db8cc"/>` +
    `<path d="M0 310 L70 250 L150 305 L250 235 L350 310 L460 250 L560 315 L640 270 V400 H0Z" fill="#6f90a8"/>` +
    `<rect x="0" y="340" width="640" height="60" fill="#3f5a70"/>`,
)

const swatches = ['#2f3a4f', '#5b7fa6', '#e8b65c', '#d9776a', '#f3ead9']
export const palette = wrap(
  `<rect width="640" height="400" fill="#ffffff"/>` +
    swatches
      .map(
        (c, i) =>
          `<rect x="${24 + i * 120}" y="60" width="104" height="280" rx="14" fill="${c}"/>`,
      )
      .join(''),
)

export const logo = wrap(
  `<rect width="640" height="400" fill="#1f2937"/><circle cx="320" cy="200" r="92" fill="#e8b65c"/>` +
    `<path d="M250 215 Q320 130 390 215" stroke="#1f2937" stroke-width="22" fill="none" stroke-linecap="round"/><rect x="230" y="296" width="180" height="14" rx="7" fill="#9fb2c9"/>`,
)
