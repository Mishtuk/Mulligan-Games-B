import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { dist, needsBuild, root, walk } from './built.mjs';
import { loadTool, strip } from '../tools/strip.mjs';

const tool = await loadTool(), js = path.join(dist, 'js'), source = path.join(root, 'public/js');

test('built scripts: every file is its source without comments and spaces, and no name is new', needsBuild, () => {
  // lower case: \xa0 comes back as \xA0
  const names = (d) => walk(d).map((f) => path.relative(d, f)).sort(), words = (s) => new Set(s.toLowerCase().match(/(?<![\w$])[a-z_$][\w$]*/g));
  assert.deepEqual(names(js), names(source));
  for (const f of names(source)) {
    const from = fs.readFileSync(path.join(source, f), 'utf8'), built = fs.readFileSync(path.join(js, f), 'utf8'), known = words(from);
    assert.equal(built, strip(tool, f, from), f);
    assert.deepEqual([...words(built)].filter((w) => !known.has(w)), [], f);
  }
});

test('the build stops in plain words when the tool is gone, fails or works differently', () => {
  const same = (change) => ({ minifySync: (...a) => change(tool.minifySync(...a)) });
  assert.throws(() => strip({}, 'a.js', 'a()'), /Build stopped: Rolldown.*no longer offers/);
  assert.throws(() => strip(same((r) => ({ ...r, code: r.code.replaceAll('longName', 'e') })), 'a.js', 'a()'), /Build stopped: .*differently/);
  assert.throws(() => strip(same((r) => ({ ...r, code: '// b\n' + r.code })), 'a.js', 'a()'), /Build stopped: .*differently/);
  assert.throws(() => strip(same(() => undefined), 'a.js', 'a()'), /Build stopped: .*nothing came back/);
  assert.throws(() => strip(tool, 'a.js', 'const = 1'), /Build stopped: .*a\.js/);
});
