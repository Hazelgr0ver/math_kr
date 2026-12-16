// Сравниваем производную с исходной функцией на обеих сторонах нуля.
// Для №12 нужны пробы внутри (-0.2, 0.2), для №7 нужны также точки правее 7.
const CHECK_POINTS = [
  .0171, .0493, .0845, .1273, .1619, .1873, .273, .431, .581, .713,
  .832, .958, 1.079, 1.271, 1.498, 1.772, 1.914, 2.327, 2.691, 3.421,
  3.852, 4.549, 5.263, 6.491, 7.813, 9.361
].flatMap(x => [x, -x]);

// Для вычисленных интегралов принимаем точные выражения и округление до тысячных.
function checkDefinite(task, value, upper, unit) {
  if (task.kind==='convergence') {
    return value===(task.expected ? 'Сходится' : 'Расходится') ? 'correct' : 'wrong';
  }
  const bounds = task.kind==='bounds';
  const answers = bounds ? [value,upper] : [value];
  if (answers.some(s => !s.trim())) return 'empty';
  try {
    const numbers = answers.map(s => compileExpression(s,{constantOnly:true}).at(0)[0]);
    if (!numbers.every(Number.isFinite)) return 'syntax';
    const divisor = task.force && unit==='кН' ? 1000 : 1;
    const expected = bounds ? task.expected : [task.expected/divisor];
    return numbers.every((n,i) => Math.abs(n-expected[i])<=.00050000001) ? 'correct' : 'wrong';
  } catch {
    return 'syntax';
  }
}

function checkAnswer(task, value, upper='', unit='Н') {
  if (!value.trim()) return 'empty';
  if (task.kind) return checkDefinite(task, value.trim(), upper, unit);
  let expression;
  try {
    expression = compileExpression(value);
  } catch {
    return 'syntax';
  }
  let checked = 0;
  let invalid = false;
  for (const x of CHECK_POINTS) {
    const expected = task.f(x);
    if (!Number.isFinite(expected) || Math.abs(expected)>1e12) continue;
    const [y, derivative] = expression.at(x);
    if (!Number.isFinite(y) || !Number.isFinite(derivative)) {
      invalid = true;
      continue;
    }
    if (Math.abs(derivative-expected) > 1e-7*Math.max(1,Math.abs(expected))) return 'wrong';
    checked++;
  }
  return !invalid && checked>=8 ? 'correct' : 'domain';
}

// У пропуска должно совпасть само значение (не производная).
function stepTarget(item) {
  if (!item.target) {
    let variable='x', expression;
    try {
      expression = compileExpression(item.answer);
    } catch (error) {
      if (error.message!=='variable') throw error;
      variable='t';
      expression = compileExpression(item.answer,{variable});
    }
    item.target = {expression, variable, constantOnly:!expression.usesVariable};
  }
  return item.target;
}

function readStep(item,value) {
  if (/[-+−–—]\s*[cс]\s*$/i.test(value) || value.includes('=')) throw Error('syntax');
  return compileExpression(value, stepTarget(item));
}

function checkStep(item,value) {
  if (!value.trim()) return 'empty';
  const {expression,constantOnly} = stepTarget(item);
  let input;
  try { input=readStep(item,value); }
  catch (error) { return error.message==='variable' ? 'variable' : 'syntax'; }
  if (constantOnly) {
    const n=input.at(0)[0];
    if (!Number.isFinite(n)) return 'syntax';
    return Math.abs(n-expression.at(0)[0])<=0.00050000001 ? 'correct' : 'wrong';
  }
  let matches=0;
  for (const x of CHECK_POINTS) {
    const expected=expression.at(x)[0];
    if (!Number.isFinite(expected)) continue;
    const actual=input.at(x)[0];
    if (!Number.isFinite(actual)) return 'domain';
    if (Math.abs(expected-actual)>1e-7*Math.max(1,Math.abs(expected))) return 'wrong';
    matches++;
  }
  return matches>=8 ? 'correct' : 'domain';
}
