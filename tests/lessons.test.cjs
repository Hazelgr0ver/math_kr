const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const katex = require('../vendor/katex/katex.min.js');
const files = ['data/idz','data/definite','data/trainer','data/lessons','lib/math-parser','answer-check','state'];
const scripts = files.map(file => fs.readFileSync(path.join(__dirname,'../js',file+'.js'),'utf8'));
const {collections, LESSONS, checkStep, stepTarget} = vm.runInNewContext(
  scripts.join('\n')+'\n;({collections, LESSONS, checkStep, stepTarget})'
);
const render = s => katex.renderToString(s,{throwOnError:true});
function inline(text) {
  assert.ok(text);
  const parts=text.split('$');
  assert.equal(parts.length%2,1);
  parts.filter((_,idx)=>idx%2).forEach(render);
}
for (const [mode,collection] of Object.entries(collections)) {
  assert.equal(Object.keys(LESSONS[mode]).length,collection.tasks.length);
  collection.tasks.forEach((p,i)=>{
    const id=p.number ?? i+1;
    test('Шаги '+mode+' '+id,()=>{
      const lesson=LESSONS[mode][id];
      inline(lesson.summary);
      assert.ok(lesson.items.length>=3);
      for(const row of lesson.items){
        inline(row.question);
        inline(row.hint);
        assert.equal(row.formula.split('?').length,2);
        render(row.formula.replace('?','\\boxed{?}'));
        render(row.formula.replace('?',stepTarget(row).expression.tex));
        assert.equal(checkStep(row,row.answer),'correct',row.question);
        assert.equal(checkStep(row,'('+row.answer+')+1'),'wrong',row.question);
        assert.equal(checkStep(row,''),'empty');
        assert.equal(checkStep(row,'('),'syntax');
      }
    });
  });
}
test('Промежуточные ответы проверяются как числа и функции от нужной переменной',()=>{
  const number=LESSONS.idz[1].items[0];
  assert.equal(checkStep(number,'0,333'),'correct');
  assert.equal(checkStep(number,'x/3'),'variable');
  assert.equal(checkStep(number,'1/3+C'),'syntax');
  const formula=LESSONS.idz[7].items[0];
  assert.equal(checkStep(formula,'t*t'),'correct');
  assert.equal(checkStep(formula,'x^2'),'variable');
  assert.equal(checkStep(formula,'t^2-1'),'wrong');
});
