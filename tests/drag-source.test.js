const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'docs', 'js', 'gui.js'), 'utf8');
const match = source.match(/function drag\(ev\) \{[\s\S]*?\n \}/);
assert.ok(match, 'drag() is missing from docs/js/gui.js');

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(match[0] + '\nthis.drag = drag;', sandbox);

function dragFrom(target, currentTarget) {
  let stored;
  sandbox.drag({
    target,
    currentTarget,
    dataTransfer: {
      setData(_key, value) {
        stored = value;
      },
    },
  });
  return stored;
}

const box = { id: 'box-1', parentElement: null };
const italic = { id: '', parentElement: box };
assert.equal(dragFrom(italic, box), 'box-1');
assert.equal(dragFrom(box, box), 'box-1');

const orphan = { id: '', parentElement: { id: '', parentElement: null } };
assert.equal(dragFrom(orphan, orphan), undefined);

console.log('drag source keeps the box id when the pointer is on inner markup');
