// 90 px illustrated banner scenes (day/night, 3 layouts) and SVG icon paths.

export const TC_ICONS = {
  lock: "M8.5,2C6,2 4,4 4,6.5V7C2.89,7 2,7.89 2,9V18C2,19.11 2.89,20 4,20H8.72C10.18,21.29 12.06,22 14,22A8,8 0 0,0 22,14A8,8 0 0,0 14,6C13.66,6 13.32,6.03 13,6.08C12.76,3.77 10.82,2 8.5,2M8.5,4A2.5,2.5 0 0,1 11,6.5V7H6V6.5A2.5,2.5 0 0,1 8.5,4M14,8A6,6 0 0,1 20,14A6,6 0 0,1 14,20A6,6 0 0,1 8,14A6,6 0 0,1 14,8M13,10V15L16.64,17.19L17.42,15.9L14.5,14.15V10H13Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};

export const svgPath = (d, cls = "icon") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? TC_ICONS.collapse : TC_ICONS.expand)}</button>`;
}

export function capsuleScene({ layout, night, uid }) {
  const skyTop = night ? "#1b1533" : "#fde68a";
  const skyBot = night ? "#312e81" : "#fed7aa";
  const ground = night ? "#2e1065" : "#d97706";
  const stars = night
    ? '<circle cx="80" cy="20" r="1.4" fill="#fef3c7"/><circle cx="210" cy="14" r="1.2" fill="#fde68a"/><circle cx="340" cy="24" r="1.5" fill="#fef3c7"/><circle cx="470" cy="18" r="1.3" fill="#fde68a"/>'
    : '<circle cx="452" cy="24" r="12" fill="#fbbf24" opacity="0.55"/>';

  let motif = "";
  if (layout === "timeline") {
    motif = `
      <rect x="280" y="34" width="180" height="4" rx="2" fill="#92400e" opacity="0.5"/>
      <circle cx="305" cy="36" r="6" fill="#f59e0b"/>
      <circle cx="370" cy="36" r="6" fill="#fbbf24"/>
      <circle cx="435" cy="36" r="7" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>`;
  } else if (layout === "memories") {
    motif = `
      <rect x="330" y="24" width="38" height="44" rx="4" transform="rotate(-6 349 46)" fill="#fffbeb" stroke="#b45309" stroke-width="1.5"/>
      <rect x="340" y="30" width="18" height="18" rx="2" transform="rotate(-6 349 46)" fill="#fbbf24" opacity="0.7"/>
      <rect x="382" y="26" width="38" height="44" rx="4" transform="rotate(5 401 48)" fill="#fffbeb" stroke="#92400e" stroke-width="1.5"/>
      <rect x="392" y="32" width="18" height="18" rx="2" transform="rotate(5 401 48)" fill="#f59e0b" opacity="0.7"/>`;
  } else {
    motif = `
      <rect x="358" y="38" width="64" height="36" rx="6" fill="#92400e"/>
      <rect x="358" y="38" width="64" height="12" rx="4" fill="#b45309"/>
      <circle cx="390" cy="54" r="7" fill="#be123c"/>
      <rect x="387" y="53" width="6" height="8" rx="2" fill="#fef3c7"/>`;
  }

  return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs><linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${skyTop}"/><stop offset="100%" stop-color="${skyBot}"/></linearGradient></defs>
    <rect width="520" height="90" fill="url(#${uid}-sky)"/>
    ${stars}
    <path d="M0 72 Q150 62 310 70 T520 68 L520 90 L0 90 Z" fill="${ground}" opacity="0.35"/>
    <g transform="translate(0,8)">${motif}</g>
    <rect y="82" width="520" height="8" fill="${ground}"/>
    <path d="M0 85.5 H520 M40 82 V85.5 M130 82 V85.5 M220 82 V85.5 M310 82 V85.5 M400 82 V85.5 M490 82 V85.5 M85 85.5 V90 M175 85.5 V90 M265 85.5 V90 M355 85.5 V90 M445 85.5 V90" stroke="rgba(0,0,0,0.18)" stroke-width=".7" fill="none"/>
    <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.22)"/>
  </svg>`;
}
