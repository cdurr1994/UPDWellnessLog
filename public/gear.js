// Schematic side views. The same identifiers are used by the picker and exercise log.
const cut = (x, y, w, h, r = 3, c = "#33363b") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const line = (d, c = "#393d44", w = 5) =>
  `<path d="M${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pivot = (x, y, r = 4, c = "#92959b") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const rim = (x, y, r) =>
  pivot(x, y, r, "#23262a") +
  pivot(x, y, r * 0.81, "#4c5156") +
  pivot(x, y, r * 0.68, "#303337") +
  pivot(x, y, r * 0.3, "#202327") +
  pivot(x, y, r * 0.18, "#abb0b5");
const wine = "#9f3549",
  dark = "#22252a",
  steel = "#7c8187",
  gray = "#b7bbbf";
const tilt = (s, a, x, y) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`;
const frame = (d) => line(d, dark, 6) + line(d, steel, 3.5);
const pad = (x, y, w, h, a = 0) =>
  tilt(
    cut(x, y, w, h, 3, "#411923") +
      cut(x, y, w, h - 2, 3, wine) +
      cut(x + 2, y + 1, w - 4, 1, 1, "#c67984"),
    a,
    x + w / 2,
    y + h / 2,
  );
const stack = (x = 32) =>
  cut(x, 12, 31, 93, 5, dark) +
  cut(x + 4, 16, 23, 80, 3, steel) +
  line(`${x + 15} 19v52`, gray, 2) +
  Array.from({ length: 10 }, (_, i) =>
    cut(x + 5, 51 + i * 4.5, 21, 4, 1, i === 3 ? wine : dark),
  ).join("") +
  pivot(x + 15, 66, 2, "#ffcd90") +
  pivot(x + 15, 21);
const bench =
  pad(52, 59, 49, 9, -22) +
  pad(99, 67, 26, 9, 7) +
  frame("86 70L67 102M104 75l18 26M53 104h80M68 56l10 21");
function hex(x, y, r, c) {
  const p = Array.from({ length: 6 }, (_, i) =>
    [
      x + 0.72 * r * Math.sin((i * Math.PI) / 3),
      y + r * Math.cos((i * Math.PI) / 3),
    ].join(","),
  ).join(" ");
  return `<polygon points="${p}" fill="${c}" stroke="#141619" stroke-width=".7"/>`;
}
function dumb(x, y, s, a, label) {
  const head = (x) =>
    hex(x - 12, 0, 27, dark) +
    hex(x - 9, 0, 27, "#44484d") +
    hex(x - 2, 0, 27, "#35393e") +
    hex(x + 4, 0, 27, "#65686d") +
    hex(x + 5, 0, 26, "#2b2e33") +
    hex(x + 5, 0, 21, "#3a3d41") +
    hex(x + 5, 0, 19, "#24272b") +
    `<text x="${x + 5}" y="4" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="Arial">${label}</text>`;
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${head(-33) + cut(-30, -6, 63, 12, 4, "#999ca2") + cut(-29, -4, 60, 4, 2, "#e0e2e5") + line("-22 -1h44", steel, 1) + Array.from({ length: 11 }, (_, i) => line(`${-21 + i * 4} -4l-3 8`, steel, 0.65)).join("") + head(34)}</g>`;
}
const bar =
  frame("15 60h150") +
  [28, 152]
    .map(
      (x) =>
        cut(x - 4, 35, 8, 50, 2, dark) +
        cut(x - 1, 36, 2, 48, 1, steel) +
        cut(x + (x < 90 ? -11 : 5), 39, 6, 42, 2, wine),
    )
    .join("");
const seat =
  frame("75 103h62M98 102V70") + pad(79, 66, 37, 9) + pad(73, 26, 10, 43, -12);
const roller = (x, y) =>
  pivot(x, y, 9, dark) + pivot(x, y, 6, wine) + pivot(x, y, 2, gray);
const bike =
  frame(
    "32 104h113M51 99l55-47-27 35-20-50m21 50H53m58-38 15 54M107 54l14-24",
  ) +
  pad(39, 31, 28, 8) +
  rim(116, 79, 22) +
  line("114 29h21l4 -11") +
  rim(78, 82, 10) +
  line("78 82l10 12h8", steel, 3);
const shapes = {
  dumbbell: dumb(78, 41, 0.86, -19, "20") + dumb(99, 76, 1, -19, "20"),
  kettlebell:
    line("73 58C46 10 72 14 90 14S134 10 107 58", dark, 14) +
    line("74 20h32", steel, 3) +
    pivot(90, 72, 34, dark) +
    pivot(90, 72, 26, "#383c41") +
    cut(65, 93, 50, 12, 3, dark) +
    cut(76, 63, 28, 17, 4, wine) +
    '<text x="90" y="76" font-size="12" fill="white" text-anchor="middle" font-weight="bold">16</text>',
  barbell: tilt(bar, -12, 90, 60),
  rack:
    frame("36 105h115M46 102V14H136V102M48 66h22m64 0h-22") +
    Array.from(
      { length: 9 },
      (_, i) =>
        pivot(46, 25 + i * 8, 1.4, dark) + pivot(136, 25 + i * 8, 1.4, dark),
    ).join("") +
    tilt('<g transform="translate(0 -16)">' + bar + "</g>", 0, 0, 0),
  bench,
  body:
    line("36 99l16-31 23-15 21-20 20 22 25 4", dark, 8) +
    line("75 53l21 12 11 36", dark, 10) +
    line("58 80l18-29 22-20", wine, 14) +
    pivot(108, 18, 10, dark) +
    line("28 101h12m66 1h10", dark, 6) +
    line("15 108h150", steel, 2),
  cable:
    stack(23) +
    stack(126) +
    frame("39 14h103M14 105h54m45 0h49") +
    line("51 20l23 35m55-35 -23 35", dark, 1.5) +
    line("74 55l-12 10h18zM106 55l12 10h-18z", wine, 3),
  lat:
    stack() +
    frame("48 14h75l11 10M47 104h80M99 103V78") +
    line("123 14v15", dark, 1.5) +
    line("91 35l10-6h42l10 6") +
    pad(80, 75, 39, 9) +
    roller(90, 62),
  press:
    stack() +
    seat +
    frame("48 18h45l31 26v14M122 52h13") +
    pivot(93, 18) +
    line("135 45v14", dark, 6),
  row:
    stack() +
    frame("47 103h98m-15 0V75M72 94l-5-21") +
    pad(112, 72, 36, 8) +
    line("58 57h43", dark, 2) +
    line("99 51v13", wine, 6) +
    line("67 73l7 23", dark, 6),
  legpress:
    frame("24 103h130M58 101l85-87M80 102l74-76M133 103V48") +
    pad(37, 89, 43, 9) +
    pad(30, 52, 10, 46, -24) +
    line("99 24l36 37", dark, 10) +
    rim(136, 41, 20),
  extension:
    stack() +
    seat +
    frame("109 70l10 28h19") +
    pivot(109, 70) +
    roller(137, 94),
  curl:
    stack(25) +
    frame("38 104h96M73 100l6-42 31 5 19-14") +
    pad(53, 52, 41, 10, -16) +
    pad(90, 52, 39, 10, 17) +
    frame("120 62l22-25") +
    roller(141, 35),
  smith:
    frame("31 104h118M50 100V13H132V100") +
    line("63 19v79m56-79v79", steel, 3) +
    frame("62 54h58") +
    bar +
    cut(56, 48, 13, 19, 2, steel) +
    cut(112, 48, 13, 19, 2, steel),
  treadmill:
    cut(19, 86, 137, 15, 6, dark) +
    line("29 88h116", wine, 4) +
    frame("132 92l-13-55M85 50h42") +
    pad(98, 21, 39, 15, 27) +
    pivot(31, 102) +
    pivot(147, 102),
  bike,
  elliptical:
    frame("33 103h112M118 99l-6-65M52 83h70m-21-21 22-50M80 88l26-66") +
    rim(54, 82, 21) +
    line("53 84l40-10m-35 17 57-4", dark, 4) +
    pad(75, 69, 27, 6) +
    pad(96, 82, 27, 6) +
    line("122 14l-5 15m-9-8-5 15", dark, 5),
  rower:
    frame("20 81h129M42 80l-9 24M138 80l12 23M122 80l-7-38") +
    rim(135, 63, 23) +
    pad(37, 71, 28, 9) +
    line("98 78l6-16M96 52h18v-6", dark, 5) +
    pad(102, 32, 19, 12, 14),
  stairs:
    frame("36 104h100l-14-57H91L36 104M66 65l16-38h40l11 33") +
    line("41 101h17V88h16V75h16V62h16V49h16", wine, 8) +
    pad(112, 14, 23, 13, 14),
  pullup:
    frame("37 105h108M51 103V22h78v81M41 62h27M113 62h26") +
    line("29 22l13-9h96l13 9", dark, 6) +
    pad(48, 57, 21, 7) +
    pad(111, 57, 21, 7) +
    pad(78, 38, 24, 34),
  bands: [
    [-20, wine],
    [0, steel],
    [20, dark],
  ]
    .map(([angle, color]) =>
      tilt(
        line("76 31C76 5 104 5 104 31V89C104 115 76 115 76 89Z", color, 7),
        angle,
        90,
        100,
      ),
    )
    .join(""),
  ball:
    pivot(90, 60, 45, "#2d3138") +
    pivot(90, 60, 39, "#42464d") +
    line("70 24q23 32 0 72m40-72q-23 32 0 72", wine, 7) +
    line("51 60h78", dark, 3),
  shoulder:
    stack() +
    seat +
    frame("48 23h65l19 10M132 32l-6 12") +
    line("113 45h24", dark, 6) +
    pivot(88, 22),
  fly:
    stack() +
    seat +
    frame("48 13h82M103 14L78 45M103 14l36 32") +
    pad(67, 40, 12, 23) +
    pad(134, 40, 12, 23) +
    pivot(103, 15),
};
const extraShape = {
  ez:
    frame("18 64h30l20-13 22 19 22-19 20 13h30") +
    rim(31, 64, 16) +
    rim(149, 64, 16),
  stability:
    pivot(90, 61, 43, wine) +
    line("51 60q38 20 78 0M56 45q33 16 68 0M56 77q33 16 68 0", "#cf8990", 2),
  foam: tilt(
    cut(44, 44, 96, 33, 13, dark) +
      line("56 51h70M56 61h70M56 71h70", steel, 2) +
      pivot(57, 60, 11, steel),
    -15,
    90,
    60,
  ),
  hack: shapes.legpress,
  abductor: shapes.extension,
  adductor: shapes.curl,
  machine: shapes.press,
  other:
    frame("40 101h100M52 101V29h77v72") +
    cut(77, 51, 30, 25, 5, wine) +
    pivot(92, 63, 6, gray),
};
export function gear(id) {
  return (
    '<svg viewBox="0 0 180 120" aria-hidden="true" class="gear"><ellipse cx="90" cy="107" rx="62" ry="4" fill="#302628" opacity=".09"/>' +
    (shapes[id] ?? extraShape[id] ?? shapes.body) +
    "</svg>"
  );
}
export const duo =
  dumb(184, 82, 2.53, -28, "20") + dumb(280, 182, 2.75, -28, "20");
