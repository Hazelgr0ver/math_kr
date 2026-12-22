const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const katex = require('../vendor/katex/katex.min.js');

const groups = vm.runInNewContext(
  fs.readFileSync(require.resolve('../js/data/guide.js'),'utf8') +
  '\n;[...GUIDE,...DEFINITE_GUIDE,...BASICS]', {tex:String.raw}
);
for (const [title,lines] of groups) {
  test('Справочник — '+title, () => {
    assert.ok(lines.length);
    for (const line of lines) {
      const fields = line.split('~');
      assert.equal(fields.length,4);
      for (const i of [1,3]) assert.match(fields[i],/^\$\\displaystyle .+\$$/);
      for (const field of fields) {
        const parts = field.split('$');
        assert.equal(parts.length%2,1,field);
        for (let j=1; j<parts.length; j+=2) katex.renderToString(parts[j],{throwOnError:true});
      }
    }
  });
}
