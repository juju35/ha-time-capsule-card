// The illustrated header (90 px, by day and by night) and the icons.
import { cloud, disc, fir, flowers, grass, line, moon, oval, place, rect, rnd, sceneSvg, shape, srand, stone, text, times, tree } from "./scene-kit.js";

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

// The garden cut open: a capsule buried near the apple tree. `left`: the time before the next one opens, on its plate;
// `ready`: one can be opened, the plate shows an open padlock; `year`: that of the opening, on the sign.
const drawCapsule = ({ night, left, ready, year }) => {
  srand(101);
  const soil = (() => { let s = shape("M0 46H520V90H0Z", "#8a5f3c") + shape("M0 62Q130 57 260 63T520 60V90H0Z", "#734c2e") +
    shape("M0 76Q130 72 260 77T520 74V90H0Z", "#5f3d24"); s += times(46, () => { const x = rnd(4, 516), y = rnd(54, 80); return oval(x, y, rnd(1, 2.6), rnd(0.7, 1.5), rnd() > 0.5 ? "#a98360" : "#4f321d"); }); return s; })();
  const capsule = rect(-45, -14, 90, 28, "#8fa0ab", 13) + rect(-45, -14, 90, 9, "#c9d5dc", 8) + rect(-45, 5, 90, 9, "#6c7d89", 8) +
    rect(-27, -14.6, 4, 29.2, "#c9952f") + rect(23, -14.6, 4, 29.2, "#c9952f") + times(5, (i) => disc(-25, -11 +
    i * 5.5, 0.7, "#8a6318") + disc(25, -11 + i * 5.5, 0.7, "#8a6318")) + rect(-20, -9, 40, 18, "#2b3a45", 3) +
    rect(-20, -9, 40, 18, "none", 3, 'stroke="#c9952f" stroke-width="1"') + shape("M45-6h6v12h-6Z", "#6c7d89") +
    disc(-36, 0, 3, "#6c7d89") + line("M-38 0h4M-36-2v4", "#c9d5dc", 0.7) +
    (left && !ready ? `<clipPath id="@capsule"><rect x="-45" y="-14" width="90" height="28" rx="13"/></clipPath><g clip-path="url(#@capsule)"><g class="glint">${shape("M-8-16H4L-6 16H-18Z", "#ffffff", 'opacity=".7"') + shape("M9-16H12L2 16H-1Z", "#ffffff", 'opacity=".6"')}</g></g>` : "");
  const spade = line("M0 0L-7-32", "#a8713f", 2) + line("M-11-32L-3.4-33.6", "#7a5638", 2.2) + shape("M-3.6 0.6L3.6-1L5 9Q2.6 13.4.6 13.6Q-3 12-3 9Z", "#8f9aa3") +
    line("M0 0L1 11", "#c9d5dc", 0.8);
  const plate = ready
    ? `<g class="rays">${line(times(8, (i) => { const x = Math.cos(i * 0.785), y = Math.sin(i * 0.785); return `M${(386 + x * 9).toFixed(1)} ${(67.6 + y * 7).toFixed(1)}L${(386 + x * 15).toFixed(1)} ${(67.6 + y * 8.6).toFixed(1)}`; }), "#ffd76a", 1)}</g><g class="lock">` + rect(380.6, 66.4, 10.8, 7.6, "#ffd76a", 1.4) + line("M383 66.4V63.6A3 3 0 0 1 388.8 62.6", "#ffd76a", 1.6) +
      disc(386, 70, 1.2, "#2b3a45") + "</g>"
    : left ? text(386, 70.6, Math.min(10, 60 / left.length), "#ffd76a", left) : line("M380 67H392", "#ffd76a", 1.8);
  return {
    sky: ["#f6dfae", "#fbeed4"],
    back: cloud(300, 12, 0.7) + shape("M0 46Q120 30 250 38T520 32V48H0Z", "#b8cf9c") + times(9, (i) => fir(214 +
      i * 13, 47, 12 + (i % 3) * 3, ["#86a878", "#95b585", "#abc79a"])),
    land: line(times(66, (i) => `M${4 + i * 6} 47V${36 - (i % 2)}`), "#f4ead0", 2.2, 'stroke-linecap="butt"') +
      line("M0 40H396M0 44.4H396", "#e0d2b0", 1.2) + soil + shape("M0 44Q40 42.8 80 44T160 44T240 44T320 44T400 44T480 44T520 44V49Q500 51 480 48.6T420 49.4T360 48.4T300 49.6T240 48.6T180 49.4T120 48.4T60 49.4T0 48.6Z", "#6fa24e") +
      grass(0, 520, 45, "#8fc26a", 4),
    front: shape("M473 47Q470 58 452 66M474 47Q476 62 466 76M480 47Q486 60 500 68M484 47Q498 54 514 56", "none", 'stroke="#6b4a30" stroke-width="2.2" stroke-linecap="round"') +
      line("M460 62Q452 60 446 62M470 70Q474 76 482 78M494 65Q500 74 510 76", "#6b4a30", 1) + tree(478, 47, 54) +
      [[462, 14], [492, 20], [474, 24], [500, 10], [480, 6]].map(([x, y]) => disc(x, y, 1.9, "#d23b2e") + disc(x - 0.6, y - 0.6, 0.6, "#f59a8c")).join("") +
      shape("M334 47Q338 55 344 59H426Q434 54 438 47Z", "#5f3d24", 'opacity=".55"') + place(386, 67, capsule) +
      place(348, 47, spade) + place(325, 47, shape("M-15 1Q-10-9-2-8T15 1Z", "#8a5f3c") + shape("M-10-3Q-6-8 0-7Q-4-4-10-3Z", "#a98360")) +
      (year ? place(420, 46, rect(-1.1, -15, 2.2, 16, "#8a6644") + rect(-12, -23, 24, 10.6, "#c89b66", 1) + line("M-9-20h6M3-15.6h6", "#a67b4a", 0.5)) : "") +
      flowers([[362, 46, "#f5f0fa"], [369, 46, "#e78ab0"], [440, 46, "#f5f0fa"], [292, 46, "#e78ab0"]]),
    ground: rect(0, 82, 520, 8, "#4f321d") + times(40, (i) => stone(i * 13 + 1, 90, 11, 6 + (i % 3), ["#7d7468", "#8d8375", "#6f675c"][i % 3])).replace(/<ellipse[^>]*>/g, "") +
      rect(0, 82, 520, 0.8, "#8a5f3c"),
    glow: (night ? moon(412, 12) : "") + plate + (year ? text(420, 30.8, 6.6, night ? "#2b1c10" : "#4b331e", year) : ""),
  };
};

export const capsuleScene = (state) => sceneSvg(drawCapsule, state);
