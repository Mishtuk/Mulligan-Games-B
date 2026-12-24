// node tools/art.mjs   Joins the drawings in design/art/ into public/img/art.svg, the one file the pages use. test/week.test.mjs fails when it was forgotten.
// One file is one drawing, its name is its id. How to draw one: DESIGN.md, "Make or change a drawing".
import fs from 'node:fs';
export const joined = () => '<svg xmlns="http://www.w3.org/2000/svg">\n' + fs.readdirSync('design/art').sort().map((f) => fs.readFileSync('design/art/' + f, 'utf8').replace(/\r?\n/g, '').replace('<svg xmlns="http://www.w3.org/2000/svg"', '<symbol id="' + f.slice(0, -4) + '"').replace('</svg>', '</symbol>')).join('\n') + '\n</svg>\n';
if (import.meta.filename === process.argv[1]) fs.writeFileSync('public/img/art.svg', joined());
