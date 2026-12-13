// Project the three operating models onto the same drafting grid.
const series = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
const slab = (x, y, w, d, h) => `<g transform="translate(${x} ${y})">
 <path fill="#295540" d="M0 0l${d} -${d / 2} ${w} ${w / 2} -${d} ${d / 2}Z"/>
 <path fill="#1a3d31" d="M0 0l${w} ${w / 2}v${h}L0 ${h}Z"/>
 <path fill="url(#hatch)" d="M${w} ${w / 2}l${d} -${d / 2}v${h}l-${d} ${d / 2}Z"/>
</g>`;

function agency() {
  return `${slab(57, 205, 196, 116, 9)}${slab(62, 199, 190, 110, 8)}${slab(68, 192, 184, 104, 8)}
    ${slab(74, 185, 178, 98, 8)}
    <path fill="url(#hatch)" d="M92 175V95l160 80v80Z"/>
    <path fill="#163426" d="M252 255v-80l88-44v80Z"/>
    ${series(
      5,
      (
        i,
      ) => `<g transform="translate(${260 + 16 * i} ${198 - i * 8}) skewY(-26.565)">
      <path fill="url(#hatch)" d="M0 0h7v33H0z"/><path d="M0 -6h8m-8 43h8M3.5 0v33M0 16h7"/></g>`,
    )}
    <g transform="translate(83 105) skewY(26.565)">
      ${series(
        6,
        (i) => `<g transform="translate(${i * 31} 0)">
       <path d="M2 7h13l1 61H1z" fill="#356248"/>
       <path d="M4 10l-1 56M7 10v56M10 10v56M13 10l1 56" stroke-width=".9"/>
       <path fill="#234d35" d="M-2 0h21v4H-2zM0 4h17v4H0zM0 68h17v4H0zM-2 72h21v5H-2z"/>
      </g>`,
      )}
    </g>
    ${slab(76, 96, 184, 94, 12)}
    <path fill="url(#hatch)" d="M71 94l92-8 95 101z"/>
    <path fill="#193d2c" d="M89 98l74-6 74 80Z"/>
    <path fill="#325a43" d="M163 86l96-48 95 101-96 48Z"/>
    <path stroke-width=".7" opacity=".85" d="${series(21, (i) => `M${167 + 4.3 * i} ${84 - i * 2.15}l95 101`)}"/>
    <path stroke-width="2.2" d="M70 93l93-9 96-48 97 103M163 84l96 103"/>
    <path stroke="#e7ce87" fill="#224434" d="M163 84V27m0 1q10-4 21 3t22 3v22q-11 4-22-3t-21-3Z"/>
    <path stroke="#e7ce87" stroke-width="1" d="M163 39q10-4 21 3t22 3m-43 0q10-4 21 3t22 3"/>
    <circle cx="163" cy="24" r="2" fill="#e7ce87"/>
    <ellipse cx="163" cy="116" rx="8" ry="10" transform="rotate(-25 163 116)" fill="url(#hatch)"/>`;
}

function rack() {
  return `${slab(382, 256, 110, 88, 9)}${slab(389, 249, 102, 80, 7)}
    ${series(
      4,
      (i) => `<g transform="translate(399 ${220 - i * 24})">
      ${slab(0, 0, 90, 66, 21)}
      <g transform="skewY(26.565)">
        <path d="M5 4h80v13H5Z" fill="#133224"/>
        <path stroke-width=".9" d="${series(14, (j) => `M${10 + j * 3} 7v7`)}"/>
        <circle cx="67" cy="10.5" r="2" fill="#eacb78" stroke="none"/>
        <circle cx="76" cy="10.5" r="2" fill="#c5e5ab" stroke="none"/>
      </g></g>`,
    )}
    <path stroke-width="1" d="M419 148l47-23 67 34-45 23Z" />`;
}

function cloud() {
  const shape =
    "M0 0C-30-15-31-54-6-52C-13-94 27-106 50-62C68-71 88-49 90-25C118-15 130 42 99 49Z";
  return `<g transform="translate(378 80)">
    ${series(6, (i) => `<path d="${shape}" transform="translate(${(6 - i) * 4} -${(6 - i) * 2})" fill="#1a3a2a"/>`)}
    <path d="${shape}" fill="#234c37"/>
    <path d="M24-18l19-10 21 11m-40 8 19-10 21 11m-40 8 19-10L64 1" transform="translate(0 -27) skewY(26.565)" stroke-width="1.5"/>
  </g>`;
}

export const hatch = `<pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#183928" stroke="none"/><path d="M0 0V4" stroke-width="1" stroke="#599171"/></pattern>`;

// Place each operating model on a common 3D base, centered at (135, 0).
export function routeModel(route) {
  const symbol = {
    agency: () => `<g transform="translate(9 -138) scale(.59)">${agency()}</g>`,
    host: () => `<g transform="translate(-221 -202) scale(.74)">${rack()}</g>`,
    cloud: () => `<g transform="translate(-137 -118) scale(.68)">${cloud()}</g>
      <path d="M83 -18v10l52 26 47 -23v-22M135 18v11" stroke="#f5d486" stroke-width="2"/>
      <circle cx="135" cy="29" r="3" fill="#f5d486"/>
      <g transform="translate(-128 -75) scale(.485)">${cloud()}</g>`,
  }[route];
  return `<g stroke="#c9eac0" stroke-width="1.7" stroke-linecap="round" fill="none">${symbol()}</g>`;
}

export function illustration() {
  return `<svg aria-hidden="true" class="blueprint" viewBox="0 -34 620 392" fill="none" stroke="#b8dcb3" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.35">
    <defs>
      ${hatch}
      <pattern id="mesh" width="72" height="36" patternUnits="userSpaceOnUse"><path d="M0 0L72 36M0 36L72 0" stroke="#6da681" stroke-width=".8"/><path d="M33 18h6m-3-3v6" stroke-width="1"/></pattern>
      <radialGradient id="fade"><stop offset=".33" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="grid"><ellipse cx="310" cy="164" rx="390" ry="230" fill="url(#fade)"/></mask>
    </defs>
    <path fill="url(#mesh)" mask="url(#grid)" opacity=".56" d="M0-34h620v392H0z" stroke="none"/>
    <g stroke="#85af85" stroke-width="1" stroke-dasharray="4 5">
      <path d="M22 188l222 111 146-73M344 168l160-80M405 131l170-85M26 108l108-54M347 240l169 84M558 220l50 25M252 305v26"/>
    </g>
    <g stroke="#edcc77" stroke-width="2">
      <path d="M304 256l50 25 70-35M323 153l56-28v-61M529 150l49-25v-23l-74-37M356 198l42 21"/>
      <path d="M379 125l62 31v-55M354 281v26l36 18" stroke-dasharray="3 6"/>
      ${[
        [354, 281],
        [379, 125],
        [578, 102],
        [390, 325],
        [529, 150],
        [441, 156],
        [394, 217],
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="4.2" fill="#edcc77" stroke="#1b3927"/>`,
        )
        .join("")}
    </g>
    ${agency()}${cloud()}${rack()}
  </svg>`;
}
