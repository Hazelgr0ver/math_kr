const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const katex = require('../vendor/katex/katex.min.js');
const files = ['data/idz','data/definite','data/guide','lib/math-parser','answer-check'];
const scripts = files.map(file => fs.readFileSync(path.join(__dirname,'../js',file+'.js'),'utf8'));
const {DEFINITE,DEFINITE_TRAINER,DEFINITE_GUIDE,checkAnswer} = vm.runInNewContext(
  scripts.join('\n')+'\n;({DEFINITE,DEFINITE_TRAINER,DEFINITE_GUIDE,checkAnswer})'
);

const answers = {
  '1.1':'7/4', '1.2':'3π/16', '1.3':'0', '1.4':'arctg(2)/2',
  '1.5':'ln(1/3)/4+atan(0.5)/2', '1.6':'3(ln(2)-1/2)',
  '2.1':'0', '2.2':'ln(2/(1+e^(-2)))/2',
  '3.1':['0','3cbrt(9)'], '3.2':['(1-e)/(2e^2)','0'],
  '4.1':'Сходится', '4.2':'Сходится', '4.3':'Сходится', '4.4':'Расходится',
  '5.1':'2', '5.2':'5pi', '5.3':'3пи/4', '6.1':'6*pi', '6.2':'π^3/2',
  '7.1':'4', '7.2':'2(exp(pi/4)-exp(pi/6))', '8':'176580'
};
const training = ['10','1','ln(2)','3','1','0,1667','2pi','sqrt(40)'];
const render = s => katex.renderToString(s,{throwOnError:true});
function checkInline(line) {
  const parts=line.split('$');
  assert.equal(parts.length%2,1);
  parts.filter((_,idx)=>idx%2).forEach(render);
}
assert.equal(DEFINITE.length,22);
assert.equal(new Set(DEFINITE.map(p=>p.number)).size,22);
assert.equal(DEFINITE_TRAINER.length,8);
for (const [i,p] of [...DEFINITE,...DEFINITE_TRAINER].entries()) {
  const answer = p.number ? answers[p.number] : training[i-DEFINITE.length];
  test('Определённый интеграл — '+(p.number || 'тренировка '+(i-DEFINITE.length+1)), () => {
    assert.equal(checkAnswer(p,...[answer].flat()),'correct');
    assert.equal(checkAnswer(p,''),'empty');
    assert.equal(checkAnswer(p,'-10','10'),'wrong');
    render(p.question);
    assert.ok(p.steps.length>=2);
    [p.prompt,p.note,p.hint,...p.steps].filter(Boolean).forEach(checkInline);
    if (p.kind!=='convergence') render(p.answer);
    if (p.kind==='number') assert.equal(checkAnswer(p,p.expected.toFixed(3)),'correct');
  });
}
test('Проверка констант, границ и единиц измерения', () => {
  for (const s of ['7/4+x','7/4+C','1,75+С','1/0','ln(-1)','7x/4','sqrt(']) {
    assert.equal(checkAnswer(DEFINITE[0],s),'syntax');
  }
  assert.equal(checkAnswer(DEFINITE[8],'0'),'empty');
  assert.equal(checkAnswer(DEFINITE[8],'3cbrt(9)','0'),'wrong');
  assert.equal(checkAnswer(DEFINITE[13],'Сходится'),'wrong');
  assert.equal(checkAnswer(DEFINITE[10],'Расходится'),'wrong');
  assert.equal(checkAnswer(DEFINITE[21],'176,58','','кН'),'correct');
  assert.equal(checkAnswer(DEFINITE[21],'176,58','','Н'),'wrong');
  assert.equal(checkAnswer(DEFINITE[21],'176580','','кН'),'wrong');
});
test('Разметка справочника', () => {
  for (const [,lines] of DEFINITE_GUIDE) lines.forEach(checkInline);
});
test('Сверка с численным интегрированием исходных выражений', () => {
  const {cos,sin,log,exp,PI:pi,sqrt,cbrt} = Math;
  const expressions = [
    [1,4,x=>(1+sqrt(x))/(x*x)],
    [0,1,x=>sqrt((1-x*x)**3)],
    [-2,2,x=>log(x+sqrt(1+x*x))],
    [0,pi/2,x=>1/(5-3*cos(x))],
    [0,.5,x=>x*x/(x**4-1)],
    [-1,0,x=>1/(1+cbrt(x+1))],
    [0,pi,x=>cos(x)**3/pi],
    [0,2,x=>1/(exp(x)+1)/2]
  ];
  expressions.forEach(([a,b,f],i)=>{
    const dx=(b-a)/50000;
    let sum=0;
    for(let j=0;j<50000;j++) sum+=f(a+dx*(j+.5))*dx;
    assert.ok(Math.abs(sum-DEFINITE[i].expected)<1e-6);
  });
});
