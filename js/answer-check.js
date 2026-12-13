// Сравниваем производную с исходной функцией на обеих сторонах нуля.
// Для №12 нужны пробы внутри (-0.2, 0.2), для №7 нужны также точки правее 7.
const CHECK_POINTS = [
  .0171, .0493, .0845, .1273, .1619, .1873, .273, .431, .581, .713,
  .832, .958, 1.079, 1.271, 1.498, 1.772, 1.914, 2.327, 2.691, 3.421,
  3.852, 4.549, 5.263, 6.491, 7.813, 9.361
].flatMap(x => [x, -x]);

function checkAnswer(task, value) {
  if (!value.trim()) return 'empty';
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
