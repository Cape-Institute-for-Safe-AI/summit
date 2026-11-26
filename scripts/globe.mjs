// Generates a static wireframe globe (orthographic, centred on Africa) as SVG.
// Usage (from repo root): npm install d3-geo topojson-client world-atlas && node scripts/globe.mjs > assets/images/globe-africa.svg
import { geoOrthographic, geoPath, geoGraticule10, geoGraticule } from "d3-geo";
import { feature, mesh } from "topojson-client";
import { readFileSync } from "node:fs";

const world = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/countries-50m.json", import.meta.url)));
const countries = feature(world, world.objects.countries);

// ISO 3166-1 numeric codes for African states and territories.
const AFRICA = new Set([
  "012","024","204","072","854","108","120","132","140","148","174","178","180","384","262","818",
  "226","232","748","231","266","270","288","324","624","404","426","430","434","450","454","466",
  "478","480","504","508","516","562","566","646","678","686","690","694","706","710","728","729",
  "834","768","788","800","732","894","716","175","638","654",
]);
const AFRICA_NAMES = new Set(["Somaliland", "W. Sahara", "Western Sahara"]);
const isAfrica = (f) => AFRICA.has(String(f.id).padStart(3, "0")) || AFRICA_NAMES.has(f.properties?.name);

const SIZE = 1000;
const R = 470;
const projection = geoOrthographic()
  .scale(R)
  .translate([SIZE / 2, SIZE / 2])
  .rotate([-20, 4, 0]) // centre on ~20°E, 4°S
  .clipAngle(90)
  .precision(0.3);

const path = geoPath(projection).digits(1);

const africa = { type: "FeatureCollection", features: countries.features.filter(isAfrica) };
// Outside Africa a coarser dataset is enough and keeps the file small.
const world110 = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/countries-110m.json", import.meta.url)));
const countries110 = feature(world110, world110.objects.countries);
const rest = { type: "FeatureCollection", features: countries110.features.filter((f) => !isAfrica(f)) };

const graticuleMinor = geoGraticule().step([10, 10]).extentMajor([[-180, -80], [180, 80]])();
const equatorEtc = {
  type: "MultiLineString",
  coordinates: [0, 23.44, -23.44].map((lat) =>
    Array.from({ length: 361 }, (_, i) => [i - 180, lat])
  ),
};

const capeTown = projection([18.42, -33.92]);

const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-labelledby="globe-title">
<title id="globe-title">Wireframe globe centred on Africa, with Cape Town marked</title>
<defs>
  <radialGradient id="g-fade" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/>
    <stop offset="75%" stop-color="#e8f3fd" stop-opacity="0.6"/>
    <stop offset="100%" stop-color="#b7d3ed" stop-opacity="0.55"/>
  </radialGradient>
</defs>
<circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${R}" fill="url(#g-fade)"/>
<g fill="none" stroke-linejoin="round" stroke-linecap="round">
  <path d="${path(graticuleMinor)}" stroke="#7eb0e7" stroke-width="0.8" opacity="0.7"/>
  <path d="${path(equatorEtc)}" stroke="#7eb0e7" stroke-width="0.8" stroke-dasharray="3 5" opacity="0.9"/>
  <path d="${path(rest)}" stroke="#111111" stroke-width="0.7" opacity="0.4"/>
  <path d="${path(africa)}" stroke="#0e4fe8" stroke-width="1.1"/>
  <circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${R}" stroke="#111111" stroke-width="1.4"/>
</g>
<g class="globe-marker">
  <circle class="globe-marker__ring" cx="${capeTown[0].toFixed(1)}" cy="${capeTown[1].toFixed(1)}" r="16" fill="none" stroke="#d40a12" stroke-width="1.4"/>
  <circle cx="${capeTown[0].toFixed(1)}" cy="${capeTown[1].toFixed(1)}" r="5.5" fill="#d40a12"/>
</g>
</svg>
`;
process.stdout.write(out);
