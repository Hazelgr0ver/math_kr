const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const katex = require('../vendor/katex/katex.min.js');
const source = ['idz','definite','trainer','notebook'].map(file =>
  fs.readFileSync(require.resolve('../js/data/'+file+'.js'),'utf8')).join('\n');
const {NOTEBOOK,IDZ,DEFINITE,TRAINER,DEFINITE_TRAINER} = vm.runInNewContext(
  source+'\n;({NOTEBOOK,IDZ,DEFINITE,TRAINER,DEFINITE_TRAINER})'
);
for (const [bank,list] of Object.entries({
  idz:IDZ, definite:DEFINITE, trainer:TRAINER, 'trainer-definite':DEFINITE_TRAINER
})) {
  test('Запись для тетради — '+bank, () => {
    assert.equal(Object.keys(NOTEBOOK[bank]).length,list.length);
    list.forEach((p,i) => {
      const rows = NOTEBOOK[bank][p.number ?? i+1];
      assert.ok(rows.length>=2);
      for (const row of rows) {
        assert.ok(row && !row.includes('?'));
        katex.renderToString(row,{throwOnError:true,displayMode:true});
      }
    });
  });
}
