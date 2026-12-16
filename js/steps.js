// На экране всегда один пропуск. На последнем шаге возвращается исходная
// форма задачи с проверкой первообразной, границ, сходимости или числа.
function stepLine(item, filled) {
  let part = filled ? stepTarget(item).expression.tex : '\\boxed{\\,?\\,}';
  if (filled && part.startsWith('-') && item.formula.includes('+{?}')) part = '('+part+')';
  return math(item.formula.replace('?',part),true);
}

function showWalk() {
  toggleWhy(false);
  const {guided} = state;
  const {items,summary} = lesson();
  const index = record().step;
  const item = step();
  const hint = $('#hint-toggle');
  const target = item && stepTarget(item);
  buildKeyboard(item ? target.constantOnly : !!task().kind, target && !target.constantOnly ? target.variable : '');
  $('.problem').classList.toggle('guiding',guided);
  $('#direct').setAttribute('aria-pressed',!guided);
  $('#guided').setAttribute('aria-pressed',guided);
  $('#walk').hidden = !guided;
  $('#step-back').hidden = $('#history').hidden = !guided || !index;
  $('#answer-form .primary').innerHTML = icon('check')+(item ? 'Проверить шаг' : 'Проверить');
  $('#solution').innerHTML = icon('steps')+(item ? 'Весь разбор' : 'Решение');
  if (guided) {
    $('.heading .tools').prepend($('#history'));
    $('.walk-help').append(hint);
  } else {
    $('.heading .tools').prepend(hint);
  }
  $('#hint').innerHTML = item ? `${richText(item.hint)}
    <details class="step-reveal"><summary>Показать ответ на этот шаг</summary>
      ${stepLine(item,true)}<span>Введи <code>${item.answer}</code> и проверь шаг.</span>
    </details>` : richText(task().hint);
  if (!guided) return;

  $('#step-count').textContent = `Шаг ${index+1} из ${items.length+1}`;
  $('#step-meter').innerHTML = Array.from({length:items.length+1},(_,i)=>
    `<i class="${i<index?'passed':i===index?'now':''}"></i>`).join('');
  $('#last-step').hidden = index===0;
  $('#last-step').innerHTML = index ? icon('check') + stepLine(items[index-1],true) : '';
  $('#step-question').innerHTML = richText(item ? item.question : summary);
  if (!item) {
    const recap = document.createElement('button');
    recap.className = 'link recap';
    recap.textContent = 'Вспомнить пройденные шаги';
    recap.onclick = () => $('#history').click();
    $('#step-question').append(recap);
  }
  $('#step-formula').hidden = !item;
  $('#step-formula').innerHTML = item ? stepLine(item,false) : '';
}

function changeMode(guided) {
  if (state.guided===guided) return;
  state.guided = guided;
  saveState();
  showTask();
}
$('#guided').onclick = () => changeMode(true);
$('#direct').onclick = () => changeMode(false);

function moveToStep(index) {
  record().step = index;
  saveState();
  showTask();
  const field = task().kind==='convergence' && !step() ? $('#convergence button') : input;
  field.focus({preventScroll:true});
  if (field===input) input.select();
  const top = $('#walk').getBoundingClientRect().top;
  if (top<0 || $('.actions').getBoundingClientRect().bottom>innerHeight) {
    $('#walk').scrollIntoView({block:'start'});
  }
}

$('#step-back').onclick = () => moveToStep(Math.max(0,record().step-1));
$('#history').onclick = () => {
  const rows = lesson().items.slice(0,record().step);
  openDialog('Мои шаги',`<p>Пройдено ${rows.length} из ${lesson().items.length+1}. Выбери шаг, чтобы повторить его.</p>
    ${rows.map((item,i)=>`<div class="history-line">
      <button class="link" data-step="${i}">Шаг ${i+1} ${icon('reset')}</button>
      <p>${richText(item.question)}</p>${stepLine(item,true)}
      <small>${richText(item.hint)}</small>${whyDetails(i)}
    </div>`).join('')}`);
};
content.addEventListener('click',e=>{
  const button = e.target.closest('[data-step]');
  if (!button) return;
  dialog.close();
  moveToStep(Number(button.dataset.step));
});

function submitStep() {
  const item = step();
  const result = checkStep(item,input.value);
  const {variable,constantOnly} = stepTarget(item);
  if (result==='correct') {
    record().entries[record().step] = input.value;
    moveToStep(record().step+1);
    return;
  }
  const feedback = $('#feedback');
  const errors = {
    empty:'Заполни пропуск, чтобы перейти дальше.',
    syntax:'Проверь скобки и знаки. Введи только пропущенную часть без знака равенства и + C.',
    variable:constantOnly ? 'Здесь нужно только число. Введи коэффициент или показатель без переменной.' : 'Используй переменную '+variable+' из условия шага.',
    domain:'Проверь область определения. Для модуля используй вертикальные черты.',
    wrong:'Пока не сходится. '+item.hint
  };
  feedback.className = 'wrong';
  feedback.innerHTML = richText(errors[result]);
  feedback.hidden = false;
  input.setAttribute('aria-invalid','true');
  input.closest('.entry').classList.add('wrong');
  if (result==='empty') input.focus();
  feedback.scrollIntoView({block:'nearest'});
}
