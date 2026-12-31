// 90 px illustrated banner scenes (day/night, 3 layouts) and SVG icon paths.

export const TC_ICONS = {
  lock: "M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6-7h-1V7a5 5 0 0 0-10 0v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-9-3a3 3 0 0 1 6 0v3H9V7z",
  expand: "M10 4H4v6h2V6h4V4zm10 6V4h-6v2h4v4h2zm-6 10h6v-6h-2v4h-4v2zM4 14v6h6v-2H6v-4H4z",
  collapse: "M8 4v4H4v2h6V4H8zm8 0v6h6V8h-4V4h-2zm-6 10H4v2h4v4h2v-6zm8 0v6h2v-4h4v-2h-6z",
};

export const svgPath = (d, size = 18) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const icon = open ? TC_ICONS.collapse : TC_ICONS.expand;
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(icon, 15)}</button>`;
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

  return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${skyTop}"/><stop offset="100%" stop-color="${skyBot}"/></linearGradient></defs>
    <rect width="520" height="90" fill="url(#${uid}-sky)"/>
    ${stars}
    <path d="M0 72 Q150 62 310 70 T520 68 L520 90 L0 90 Z" fill="${ground}" opacity="0.35"/>
    <rect y="74" width="520" height="16" fill="${ground}" opacity="0.55"/>
    ${motif}
  </svg>`;
}
