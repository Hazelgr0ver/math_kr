const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const katex = require('../vendor/katex/katex.min.js');
const files = ['data/idz', 'data/trainer', 'lib/math-parser', 'answer-check'];
const scripts = files.map(file => fs.readFileSync(path.join(__dirname, '../js', file+'.js'), 'utf8'));
const {IDZ, TRAINER, checkAnswer, compileExpression} = vm.runInNewContext(
  scripts.join('\n')+'\n;({IDZ, TRAINER, checkAnswer, compileExpression})'
);
const idz = [
  '3/2 x^(2/3)-3/7 x^(14/3)+3/26 x^(26/3)',
  '3cbrt(sin(x))',
  '-5^(1-3x^5)/(15ln(5))',
  'arctg(x sqrt(5/7))/sqrt(35)',
  '-ln|3-7tg(x)|/7',
  'ln(2^ln(x)+sqrt(1+4^ln(x)))/ln(2)',
  'ln| (sqrt(x)-sqrt(7))/(sqrt(x)+sqrt(7)) |/sqrt(7)',
  '2ln(x^2+sqrt(1+x^4))+sqrt(1+x^4)/2',
  'arctg(x)^4/4+arctg(x)+3ln(1+x^2)',
  'arcsin(3ln(x)/2)/3',
  '-(x^2+2)e^(-x^2)/2',
  'x arcsin(5x)+sqrt(1-25x^2)/5',
  '(7x-1)cos(3x)/3-7sin(3x)/9',
  '2/3x^(3/2)(ln(x)-2/3)',
  '-x ctg(x)+ln|sin(x)|',
  'e^(-x)(2sin(x/2)-4cos(x/2))/5',
  'ln|(sqrt(13)+2x+3)/(sqrt(13)-2x-3)|/sqrt(13)',
  'arcsin((x+1)/2)',
  '5/6ln(3x^2+2x+1)+13/(3sqrt(2))arctg((3x+1)/sqrt(2))',
  '8sqrt(x^2+2x+5)-19ln(x+1+sqrt(x^2+2x+5))',
  '-ln|x|/2+ln|x+1|/3+7ln|x-2|/6',
  'ln(x^2+3)/2-2/(3x)-2/(3sqrt(3))arctg(x/sqrt(3))',
  '-4ln|x+4|/81-8/(9(x+4))+2ln(x^2+2)/81-7/(81sqrt(2))arctg(x/sqrt(2))',
  'ln|x|/8-ln|x^3+8|/24',
  '2sqrt(x)-3cbrt(x)+6x^(1/6)-6ln(1+x^(1/6))',
  '2sqrt(x+2)+ln|(sqrt(x+2)-sqrt(2))/(sqrt(x+2)+sqrt(2))|/sqrt(2)',
  '-2sqrt(1+1/x)+ln((sqrt(1+1/x)+1)/(sqrt(1+1/x)-1))',
  '(1+x^4)^(3/2)/6-sqrt(1+x^4)/2',
  '(1+x^2)^(3/2)/3+sqrt(1+x^2)+ln((sqrt(1+x^2)-1)/(sqrt(1+x^2)+1))/2',
  '2arcsin(x/2)-x sqrt(4-x^2)/2',
  '-cos(10x)/40+cos(4x)/16-cos(8x)/32+cos(6x)/24',
  '-ctg(2x)^4/8+ctg(2x)^2/4-ln(1+ctg(2x)^2)/4',
  'ln|3+5tg(x/2)|/5',
  'arctan(sqrt(3/8)tan(x))/sqrt(24)',
  '3cos(x)^(-1/3)+6/5cos(x)^(5/3)-3/11cos(x)^(11/3)',
  '-ctg(x)-2/3ctg^3(x)-ctg^5(x)/5',
  'x/16-sin(2x)/64-sin(4x)/64+sin(6x)/192',
  '-1/(1+e^(-x))-ln(1+e^(-x))'
];
const trainer = ['x^4/4', '2x^3-2x^2+x', '2√x', 'sin(3x)/3', 'ln|2x-5|/2',
  'e^(x^2)/2', 'atan(x/3)/3', '-√(1-x²)', 'x sin x + cos x', 'x ln(x)-x',
  'ln|(x-1)/(x+1)|/2', 'x/2-sin(2x)/4'];

for (const [label, tasks, answers] of [['ИДЗ',IDZ,idz],['Практика',TRAINER,trainer]]) {
  assert.equal(tasks.length,answers.length);
  tasks.forEach((task,i) => test(label+' '+(i+1), () => {
    const answer = answers[i];
    assert.equal(checkAnswer(task,answer+' + C'),'correct');
    assert.equal(checkAnswer(task,answer+' + 11'),'correct');
    assert.equal(checkAnswer(task,answer+' + x'),'wrong');
    assert.notEqual(checkAnswer(task,'0'),'correct');
    const render = s => katex.renderToString(s,{throwOnError:true});
    for (const line of [task.hint,...task.steps]) {
      const pieces = line.split('$');
      assert.equal(pieces.length%2,1);
      pieces.filter((_,idx) => idx%2).forEach(render);
    }
    [task.question,task.answer,compileExpression(answer).tex].forEach(render);
  }));
}

test('Варианты записи и ошибки', () => {
  assert.equal(checkAnswer(IDZ[0], 'F(х)=∛(х²)(1,5-3х^4/7+3х^8/26)+С'), 'correct');
  assert.equal(checkAnswer(IDZ[1], '3sin(x)^(1/3)'), 'correct');
  assert.equal(checkAnswer(IDZ[5], 'asinh(2^ln(x))/ln(2)'), 'correct');
  assert.equal(checkAnswer(IDZ[37], 'x-ln(e^x+1)+1/(e^x+1)'), 'correct');
  assert.equal(checkAnswer(TRAINER[4], 'ln(2x-5)/2'), 'domain');
  assert.equal(checkAnswer(TRAINER[0], '  '), 'empty');
  for (const input of ['x^','sin()', 'sqrt(', 'x/','x..1', 'alert(1)', 'x + Cx']) {
    assert.equal(checkAnswer(TRAINER[0],input), 'syntax');
  }
});
