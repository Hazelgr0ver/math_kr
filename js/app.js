'use strict';
const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const math = (formula, display=false) => katex.renderToString(formula, {displayMode:display, throwOnError:false});
// Сюда попадают только строки заданий и справочника из проекта.
const richText = line => line.split('$').map((part,i) => i%2 ? math(part) : part).join('');
const dialog = $('dialog');
const content = $('#dialog-content');
const input = $('#answer');
const upper = $('#upper');
let activeInput = input;
const taskNumber = (p,i) => p.number ?? i+1;
let mode = 'idz';
const current = () => state[mode].current;
const tasks = () => collections[mode].tasks;
const task = () => tasks()[current()];
const record = () => state[mode].answers[current()];
const lesson = () => LESSONS[mode][taskNumber(task(),current())];
const step = () => state.guided ? lesson().items[record().step] : null;

function label(button, text) {
  button.setAttribute('aria-label', text);
  button.title = text;
}

function applyTheme() {
  document.documentElement.classList.toggle('dark',state.dark);
  $('meta[name=theme-color]').content = state.dark ? '#151521' : '#f6f7fb';
  $('#theme').innerHTML = icon(state.dark ? 'sun' : 'moon');
  label($('#theme'),state.dark ? 'Светлая тема' : 'Тёмная тема');
}
$('#theme').onclick = () => {
  state.dark = !state.dark;
  applyTheme();
  saveState();
};

function updateFavorites() {
  const count = Object.keys(collections).reduce((sum,key) =>
    sum + state[key].answers.filter(a => a.favorite).length,0);
  $('#favorites b').textContent = count;
  $('#favorites b').hidden = !count;
  $('#favorite').setAttribute('aria-pressed',record().favorite);
  label($('#favorite'), record().favorite ? 'Убрать из избранного' : 'Добавить в избранное');
}
$('#favorite').onclick = () => {
  record().favorite = !record().favorite;
  updateFavorites();
  updateProgress();
  saveState();
};

function updateProgress() {
  const {answers} = state[mode];
  const count = answers.filter(a => a.solved).length;
  $('#progress-title').textContent = mode.startsWith('trainer') ? 'Прогресс тренировки' : 'Прогресс ИДЗ';
  $('#counter').textContent = `${count} из ${answers.length}`;
  $('#progress').max = answers.length;
  $('#progress').value = count;
  $('#number').innerHTML = `Задание №${taskNumber(task(),current())}` + (record().solved ? `<span class="done" title="Решено" aria-label="Решено">${icon('check')}</span>` : '');
  $('#numbers').classList.toggle('numbered',mode==='definite');
  $('#numbers').innerHTML = answers.map((a,i) => `
    <button class="${a.solved?'solved':a.step?'started':''} ${a.favorite?'marked':''}" data-index="${i}"
      aria-current="${i===current()}" aria-label="Задание ${taskNumber(tasks()[i],i)}${a.solved?', решено':''}${a.favorite?', в избранном':''}">${taskNumber(tasks()[i],i)}</button>`).join('');
  $('#prev').disabled = current()===0;
  $('#next-task').disabled = current()===answers.length-1;
}

function toggleHint(open) {
  if (open) toggleWhy(false);
  $('#hint-toggle').setAttribute('aria-expanded',open);
  $('#hint').hidden = !open;
}
$('#hint-toggle').onclick = () => toggleHint($('#hint').hidden);

function showFields() {
  const {prompt,note} = task();
  const item = step();
  const {kind,force} = item ? {} : task();
  const bounds = kind==='bounds';
  const choice = kind==='convergence';
  $('#prompt').hidden = !prompt;
  $('#prompt').innerHTML = richText(prompt || '');
  $('#note').hidden = !note;
  $('#note').innerHTML = richText(note || '');
  $('#answer-label').textContent = item ? 'Вместо пропуска' : bounds ? 'Границы интеграла' : choice ? 'Ваш вывод' : state.guided ? 'Итоговый ответ' : 'Ваш ответ';
  $('#answer-label').htmlFor = choice ? '' : 'answer';
  $('#input-help').hidden = choice;
  $('#fields').hidden = choice;
  $('#keyboard').hidden = choice;
  $('#convergence').hidden = !choice;
  $('#upper-field').hidden = $('#ineq').hidden = !bounds;
  $('#unit').hidden = !force;
  $('#unit').value = record().unit;
  upper.value = record().upper;
  input.placeholder = bounds ? 'Нижняя оценка' : kind ? 'Введите число или выражение' : 'Введите первообразную';
  if (item) {
    const target = stepTarget(item);
    input.placeholder = target.constantOnly ? 'Введите число или дробь' : 'Введите выражение с '+target.variable;
  }
  input.setAttribute('aria-label',bounds ? 'Нижняя оценка' : 'Ваш ответ');
  activeInput = input;
  updateChoices();
}

function updateChoices() {
  for (const button of $('#convergence').children) {
    button.setAttribute('aria-pressed',button.textContent===input.value);
  }
}

function showTask() {
  $('#solutions-link').href = solutionHash(mode,current());
  updateProgress();
  updateFavorites();
  $('#equation').innerHTML = math(task().question,true);
  showWalk();
  if (mode==='definite') addDiagram($('#hint'),task().number);
  input.value = step() ? record().entries[record().step] || '' : record().draft;
  showFields();
  $('#extra-keys').hidden = true;
  $('#expand').setAttribute('aria-expanded',false);
  toggleHint(false);
  clearFeedback();
  preview();
  fitEquation();
}

function fitEquation() {
  const eq = $('#equation');
  if (!eq.clientWidth) return;
  const formula = eq.querySelector('.katex');
  const prompt = $('#step-formula');
  if (prompt.clientWidth && !$('#walk').hidden) {
    prompt.style.removeProperty('font-size');
    const size = parseFloat(getComputedStyle(prompt).fontSize);
    if (prompt.scrollWidth>prompt.clientWidth) {
      prompt.style.fontSize = Math.max(13,size*(prompt.clientWidth-24)/prompt.scrollWidth)+'px';
    }
  }
  eq.style.removeProperty('font-size');
  if (formula.scrollWidth > eq.clientWidth) {
    const scale = (eq.clientWidth-12)/formula.scrollWidth;
    eq.style.fontSize = Math.max(16,parseFloat(getComputedStyle(eq).fontSize)*scale)+'px';
  }
}

function solutionHash(bank,index) {
  return '#solutions/'+bank+'/'+taskNumber(collections[bank].tasks[index],index);
}

function showNotebook(bank,number) {
  const {tasks:list,title} = collections[bank];
  const found = list.findIndex((p,i) => String(taskNumber(p,i))===number);
  const index = found<0 ? state[bank].current : found;
  const p = list[index];
  const id = taskNumber(p,index);
  const rows = NOTEBOOK[bank][id];
  const go = i => { location.hash = solutionHash(bank,i); };
  const banks = $('#paper-bank');
  const numbers = $('#paper-number');
  banks.replaceChildren(...Object.entries(collections).map(([key,c]) => new Option(c.title,key)));
  banks.value = bank;
  banks.onchange = () => { location.hash = solutionHash(banks.value,state[banks.value].current); };
  numbers.replaceChildren(...list.map((q,i) => new Option('№ '+taskNumber(q,i),i)));
  numbers.value = index;
  numbers.onchange = () => go(+numbers.value);
  $('#paper-prev').disabled = index===0;
  $('#paper-next').disabled = index===list.length-1;
  $('#paper-prev').onclick = () => go(index-1);
  $('#paper-next').onclick = () => go(index+1);
  $('#paper-practice').onclick = () => selectTask(index,bank);
  $('#paper-print').onclick = () => window.print();
  $('#solutions-link').href = solutionHash(bank,index);
  const caption = bank==='definite' ? 'ИДЗ №10 · Вариант 20' : title;
  document.title = caption+' · Решение №'+id;
  $('#subtitle').textContent = 'Условие, вычисления по пунктам и ответ';
  const integral = p.question.startsWith('\\int');
  const answer = p.kind==='convergence' ? p.answer : math(p.answer+(p.kind ? '' : '+C'),true);
  $('.paper').innerHTML = `
    <small>${caption}</small>
    <h2>Задание №${id}</h2>
    ${p.prompt ? '<p>'+richText(p.prompt)+'</p>' : ''}
    ${p.note ? '<p>'+richText(p.note)+'</p>' : ''}
    <div class="paper-question">${math((integral?'I=':'')+p.question,true)}</div>
    <h3>Решение</h3>
    <ol>${rows.map(row => '<li>'+math(row,true)+'</li>').join('')}</ol>
    <div class="paper-answer"><h3>Ответ</h3>${answer}</div>`;
}

function showPage() {
  const hash = location.hash.slice(1);
  const [route,key,number] = hash.split('/');
  const notebook = route==='solutions';
  const page = notebook ? (Object.hasOwn(collections,key) ? key : 'idz')
    : Object.hasOwn(collections,hash) || ['guide','guide-definite'].includes(hash) ? hash : 'idz';
  const guide = page.startsWith('guide');
  const trainer = page.startsWith('trainer');
  const definite = page.endsWith('definite');
  const title = definite ? 'Определённый интеграл' : 'Неопределённый интеграл';
  document.title = title+' — '+(guide ? 'Справочник' : trainer ? 'Тренажёр' : 'ИДЗ');
  $('h1').textContent = notebook ? 'Решения для тетради' : title;
  $('#practice').hidden = guide || notebook;
  $('#notebook-page').hidden = !notebook;
  $('#guide').hidden = !guide;
  $('#topic-switch').hidden = notebook || !(guide || trainer);
  const base = guide ? '#guide' : '#trainer';
  $('#topic-switch a:first-child').href = base;
  $('#topic-switch a:last-child').href = base+'-definite';
  $('#trainer-link').href = definite ? '#trainer-definite' : '#trainer';
  $('#guide-link').href = definite ? '#guide-definite' : '#guide';
  document.querySelectorAll('nav a, #topic-switch a').forEach(a => {
    if (notebook ? a.id==='solutions-link' : a.hash==='#'+page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if (notebook) {
    showNotebook(page,number);
    updateFavorites();
  } else if (guide) {
    const bank = definite ? 'definite' : 'idz';
    $('#solutions-link').href = solutionHash(bank,state[bank].current);
    $('#subtitle').textContent = 'Справочник по формулам и методам интегрирования';
    renderGuide(definite);
    updateFavorites();
  } else {
    mode = page;
    const count = tasks().length;
    const form = new Intl.PluralRules('ru').select(count);
    const noun = {one:'задача',few:'задачи',many:'задач'}[form];
    $('#subtitle').innerHTML = `${collections[mode].description}<i></i>${count} ${noun}`;
    showTask();
  }
  window.scrollTo(0,0);
}

function selectTask(index, section=mode) {
  if (!collections[section].tasks[index]) return;
  state[section].current = index;
  saveState();
  if (dialog.open) dialog.close();
  if (mode!==section || $('#practice').hidden) {
    location.hash = section;
  } else {
    showTask();
    const card = $('.problem');
    if (card.getBoundingClientRect().top < 0) card.scrollIntoView({block:'start'});
  }
}

$('#numbers').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  selectTask(+b.dataset.index);
  if (!e.detail) $('#numbers [aria-current=true]').focus({preventScroll:true});
};
$('#prev').onclick = () => selectTask(current()-1);
$('#next-task').onclick = () => selectTask(current()+1);

const keys = [
  ['x^n','^(@)','Степень'], ['\\frac ab','(@)/()','Дробь'],
  ['\\sqrt{x}','sqrt(@)','Квадратный корень'], ['\\sqrt[3]{x}','cbrt(@)','Кубический корень'],
  ['\\ln','ln(@)','Логарифм'], ['e^x','e^(@)','Экспонента'],
  ['\\sin','sin(@)','Синус'], ['\\cos','cos(@)','Косинус'], ['|x|','|@|','Модуль']
];
const extra = [
  ['x','x','Переменная'], ['(\\, )','(@)','Скобки'], ['\\pi','pi','Пи'],
  ['\\tg','tg(@)','Тангенс'], ['\\ctg','ctg(@)','Котангенс'],
  ['\\arcsin','arcsin(@)','Арксинус'], ['\\arccos','arccos(@)','Арккосинус'],
  ['\\arctg','arctg(@)','Арктангенс'], ['\\cdot','*','Умножение'], ['-','-','Минус']
];
function renderKeys(list) {
  return list.map(([formula,insert,title]) => `<button type="button" title="${title}" aria-label="${title}" data-insert="${insert}">${math(formula)}</button>`).join('');
}
function buildKeyboard(definite,variable) {
  const main = definite ? [extra[2], keys[1], keys[0], keys[2], keys[3], keys[4], keys[5], extra[7], extra[1]] : keys.slice();
  const more = definite ? [keys[6],keys[7],keys[8],extra[3],extra[4],extra[5],extra[6],['e','e','Число e'],extra[8],extra[9]] : extra;
  if (variable) {
    main.unshift([variable,variable,'Переменная '+variable]);
  }
  if (main.length>9) main.pop();
  $('#keyboard').innerHTML = renderKeys(main)+`<button type="button" id="expand" aria-label="Ещё символы" aria-controls="extra-keys" aria-expanded="false">${icon('more')}</button>`;
  $('#extra-keys').innerHTML = renderKeys(variable ? [keys[8],...more.slice(1)] : more);
  $('#expand').onclick = () => {
    $('#extra-keys').hidden = !$('#extra-keys').hidden;
    $('#expand').setAttribute('aria-expanded',!$('#extra-keys').hidden);
  };
}
$('#constant').innerHTML = math('+\\,C');
$('#answer-form').addEventListener('click', e => {
  const button = e.target.closest('[data-insert]');
  if (!button) return;
  const field = activeInput;
  const template = button.dataset.insert;
  const start = field.selectionStart, end = field.selectionEnd;
  const selected = field.value.slice(start,end);
  let replacement = template.replace('@',selected);
  if (template==='^(@)') {
    if (selected) replacement = '('+selected+')^()';
    else if (!start || /[-+*/^(]$/.test(field.value.slice(0,start))) {
      const base = step() ? (stepTarget(step()).constantOnly ? '()' : stepTarget(step()).variable) : task().kind ? '()' : 'x';
      replacement = base+'^()';
    }
  }
  if (field.value.length-end+start+replacement.length>field.maxLength) return;
  const hole = replacement.indexOf('()');
  const pos = start + (hole!==-1 ? hole+1 : replacement==='||' ? 1 : replacement.length);
  field.setRangeText(replacement,start,end,'end');
  field.focus({preventScroll:true});
  field.setSelectionRange(pos,pos);
  field.dispatchEvent(new Event('input'));
});

function preview() {
  const box = $('#preview');
  box.hidden = true;
  if (step()) {
    $('#constant').hidden = true;
    try {
      if (input.value.trim()) {
        box.innerHTML = math(readStep(step(),input.value).tex,true);
        box.hidden = false;
      }
    } catch {}
    return;
  }
  const {kind} = task();
  $('#constant').hidden = !!kind || /[+−-]\s*[cс]\s*$/i.test(input.value);
  if (kind==='convergence') return;
  try {
    const formula = field => field.value.trim() ? compileExpression(field.value,{constantOnly:!!kind}).tex : '\\ldots';
    if (!input.value.trim() && (kind!=='bounds' || !upper.value.trim())) return;
    let expression = formula(input);
    if (!kind) expression += '+C';
    if (kind==='bounds') expression += '\\le I\\le '+formula(upper);
    box.innerHTML = math(expression,true);
    box.hidden = false;
  } catch {
    // Во время набора выражение часто ещё не закончено.
  }
}

function clearFeedback() {
  $('#feedback').hidden = true;
  document.querySelectorAll('.entry,#convergence').forEach(el => el.classList.remove('correct','wrong'));
  for (const field of [input,upper]) field.removeAttribute('aria-invalid');
}
function draftChanged() {
  if (step()) record().entries[record().step] = input.value;
  else {
    record().draft = input.value;
    record().upper = upper.value;
    record().unit = $('#unit').value;
  }
  saveState();
  clearFeedback();
  preview();
}
for (const field of [input,upper]) {
  field.onfocus = () => {activeInput = field;};
  field.oninput = draftChanged;
}
$('#unit').onchange = draftChanged;
$('#convergence').onclick = e => {
  const button = e.target.closest('button');
  if (!button) return;
  input.value = button.textContent;
  updateChoices();
  draftChanged();
};

const messages = {
  empty: 'Сначала введи первообразную.',
  syntax: 'Не удалось прочитать формулу. Проверь скобки и названия функций в разделе «Как вводить?».',
  domain: 'Формула определена не на всех проверяемых промежутках. Проверь корни и модули в логарифмах.',
  wrong: 'Производная ответа не совпадает с подынтегральной функцией. Проверь знаки и коэффициенты.',
  correct: 'Верно! Производная совпадает с подынтегральной функцией.'
};
function feedbackText(kind,result) {
  if (!kind) return messages[result];
  if (result==='correct') return 'Верно! Задание засчитано.';
  if (result==='syntax') return 'Введи конечное число или выражение без переменной и без + C.';
  if (kind==='convergence') return result==='empty' ? 'Выбери один из двух выводов.' : 'Проверь поведение функции у каждой особой точки.';
  if (kind==='bounds') return result==='empty' ? 'Укажи обе границы.' : 'Проверь минимум, максимум и длину отрезка.';
  return result==='empty' ? 'Сначала введи значение.' : 'Ответ не совпадает. Сверь вычисления и порядок подстановки пределов.';
}
$('#answer-form').onsubmit = e => {
  e.preventDefault();
  clearFeedback();
  if (step()) return submitStep();
  const {kind} = task();
  const result = checkAnswer(task(),input.value,upper.value,$('#unit').value);
  const correct = result==='correct';
  if (correct) {
    record().solved = true;
    draftChanged();
    updateProgress();
  }
  const done = correct && state[mode].answers.every(a => a.solved);
  const feedback = $('#feedback');
  feedback.textContent = done ? `Верно! Все задания решены (${tasks().length} из ${tasks().length}).` : feedbackText(kind,result);
  feedback.className = correct ? 'correct' : 'wrong';
  feedback.hidden = false;
  if (kind==='convergence') {
    $('#convergence').classList.add(feedback.className);
  } else {
    const fields = kind==='bounds' ? [input,upper] : [input];
    for (const field of fields) {
      field.setAttribute('aria-invalid',!correct);
      field.closest('.entry').classList.add(feedback.className);
    }
    if (result==='empty') fields.find(field => !field.value.trim())?.focus();
  }
  feedback.scrollIntoView({block:'nearest'});
};

function openDialog(title, html) {
  $('#dialog-title').textContent = title;
  content.innerHTML = html;
  dialog.showModal();
  content.scrollTop = 0;
}
$('#dismiss').onclick = () => dialog.close();
dialog.onclick = e => {
  if (e.target!==dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
};
content.onclick = e => {
  const b = e.target.closest('[data-section]');
  if (b) selectTask(+b.dataset.index,b.dataset.section);
};

function problemList(section, onlyFavorites) {
  const rows = collections[section].tasks.map((p,i) => {
    const a=state[section].answers[i];
    if (onlyFavorites && !a.favorite) return '';
    return `<button class="task-link" data-section="${section}" data-index="${i}">
      <span>№${taskNumber(p,i)}</span><span class="task-summary">${p.prompt ? `<small>${richText(p.prompt)}</small>` : ''}${math(p.question,true)}</span>
      ${a.solved ? icon('check') : icon('next')}</button>`;
  }).join('');
  return rows ? `<h3>${collections[section].title}</h3>${rows}` : '';
}
$('#show-list').onclick = () => openDialog('Все задания',problemList(mode,false));
$('#mobile-picker').onclick = () => {
  openDialog('Выбери задание',`<div class="${$('#numbers').className}">${$('#numbers').innerHTML}</div>`);
  content.querySelectorAll('button').forEach(b => b.dataset.section=mode);
};
$('#favorites').onclick = () => {
  const list = Object.keys(collections).map(key => problemList(key,true)).join('');
  openDialog('Избранное',list || '<p>Здесь пока нет заданий. Нажми на закладку рядом с подсказкой, чтобы вернуться к задаче позже.</p>');
};
$('#solution').onclick = () => {
  const p = task();
  const answer = p.kind==='convergence' ? p.answer : math(p.answer+(p.kind ? '' : '+C'),true);
  const detailed = lesson().items.map((item,i) => `<li>${richText(item.question)}
    ${stepLine(item,true)}<small>${richText(item.hint)}</small>${whyDetails(i)}</li>`).join('');
  const overview = p.steps.map(s => `<li>${richText(s)}</li>`).join('');
  openDialog(`Решение задания №${taskNumber(p,current())}`,`
    <a class="link" id="paper-shortcut" href="${solutionHash(mode,current())}">${icon('steps')} Запись для тетради с ответом</a>
    ${p.prompt ? `<p class="solution-prompt">${richText(p.prompt)}</p>` : ''}
    <div class="worked">${math(task().question,true)}</div>
    <ol class="solution-list">${state.guided ? detailed : overview}</ol>
    ${state.guided ? `<p class="solution-prompt">${richText(lesson().summary)}</p>` : ''}
    <details class="other-solution"><summary>${state.guided ? 'Краткое решение' : 'Все вычисления по шагам'}</summary>
      <ol class="solution-list">${state.guided ? overview : detailed}</ol></details>
    ${whyDetails(lesson().items.length,'Как собрать итоговый ответ?')}
    <details class="result"><summary>Показать ответ</summary>${answer}</details>`);
  $('#paper-shortcut').onclick = () => dialog.close();
  const result = $('.result');
  result.ontoggle = () => {
    result.querySelector('summary').textContent = result.open ? 'Скрыть ответ' : 'Показать ответ';
    if (result.open) result.scrollIntoView({block:'nearest'});
  };
};
$('#input-help').onclick = () => {
  if (step()) {
    const {constantOnly,variable} = stepTarget(step());
    openDialog('Как заполнить пропуск',`
      <p>Введи только то, что должно стоять в рамке с вопросом. Знак равенства и постоянная не нужны.</p>
      <p>${constantOnly ? 'Здесь нужно число. Подойдут дроби, выражения и десятичные числа с точкой или запятой. Округляй до тысячных или точнее.' : 'В этом шаге используй переменную <code>'+variable+'</code>. Степень записывай через ^, например <code>'+variable+'^(2/3)</code>.'}</p>
      <p>Для дроби используй <code>1/2</code>, для корня <code>sqrt(3)</code>, для числа π — <code>pi</code>. Сложный знаменатель заключи в скобки.</p>`);
    return;
  }
  if (task().kind) {
    const specific = task().kind==='bounds' ? 'Укажи нижнюю оценку слева, верхнюю справа. Используй минимум и максимум функции на всём отрезке и умножь их на его длину.' :
      task().force ? 'Выбери единицу измерения справа от поля. Введи только число или выражение в выбранных единицах.' :
      'Введи итоговое значение без переменной и без постоянной интегрирования.';
    openDialog('Как вводить ответ',`<p>${specific}</p>
      <p>Подойдут точные выражения и десятичные числа. Округляй до тысячных или точнее. Можно использовать точку или запятую.</p>
      <dl>${[['pi/3','\\pi/3'],['e^(1/2)','e^{1/2}'],['sqrt(5)','\\sqrt5'],['cbrt(2)','\\sqrt[3]2'],['ln(4)','\\ln 4'],['arctg(3)','\\arctg 3']].map(([s,t]) =>
        `<dt><code>${s}</code></dt><dd>${math(t,true)}</dd>`).join('')}</dl>`);
    return;
  }
  openDialog('Как вводить ответ',`
    <p>Введи первообразную. Константа ${math('+C')} добавляется автоматически. До проверки сверь формулу под клавишами со своей записью.</p>
    <dl>${[['3x^2/2','\\frac{3x^2}2'],['x^(2/3)','x^{2/3}'],['1/(2x)','\\frac1{2x}'],
      ['sqrt(x) + cbrt(x)','\\sqrt{x}+\\sqrt[3]{x}'],['ln|x|','\\ln|x|'],
      ['e^(-x)','e^{-x}'],['sin(3x)^2','\\sin^2(3x)'],['arctg(x)','\\arctg x']].map(([input,tex]) =>
        `<dt><code>${input}</code></dt><dd>${math(tex,true)}</dd>`).join('')}</dl>
    <p>Заключай составной показатель и знаменатель в скобки. Для модуля подойдёт и <code>abs(x)</code>. Ещё больше функций есть под кнопкой «…».</p>
    <p>Тренажёр сравнивает производную с исходной функцией в нескольких точках. Такая проверка помогает найти ошибки, но не заменяет доказательство.</p>`);
};
$('#reset-progress').onclick = () => {
  openDialog('Сбросить прогресс?',`
    <p>Все ответы и черновики в разделе «${collections[mode].title}» будут удалены. Избранное и прогресс в остальных разделах сохранятся.</p>
    <div class="confirm"><button class="secondary" id="cancel">Отмена</button>
    <button class="primary" id="confirm">Сбросить</button></div>`);
  $('#cancel').onclick = () => dialog.close();
  $('#confirm').onclick = () => {
    for (const a of state[mode].answers) {
      a.solved = false;
      a.draft = '';
      a.upper = '';
      a.unit = 'Н';
      a.step = 0;
      a.entries = [];
    }
    selectTask(0);
  };
};

window.addEventListener('hashchange',showPage);
window.addEventListener('resize',fitEquation);
document.addEventListener('DOMContentLoaded',()=>{
  applyTheme();
  showPage();
  document.fonts.ready.then(fitEquation);
});

function guideKey(value) {
  return value.toLowerCase().replaceAll('ё','е').replace(/\\(displaystyle|left|right|operatorname)/g,'')
    .replace(/\\t?frac\s*(?:\{([^{}]+)\}|([a-z0-9]))\s*(?:\{([^{}]+)\}|([a-z0-9]))/g,
      (_,a,b,c,d) => (a||b)+'/'+(c||d))
    .replaceAll('²','2').replaceAll('³','3').replaceAll('tan','tg').replaceAll('cot','ctg')
    .replaceAll('π','pi').replaceAll('√','sqrt').replaceAll('∫','int')
    .replace(/[\s\\{}()$^~,]/g,'');
}

function renderGuide(definite) {
  const root = $('#guide');
  root.innerHTML = `<div class="guide-tools">
    <input type="search" aria-label="Поиск по всем формулам" placeholder="Поиск по всем формулам">
    <button class="secondary">Раскрыть всё</button>
    <small role="status"></small></div>`;
  const search = root.querySelector('input');
  const status = root.querySelector('small');
  const toggle = root.querySelector('button');
  const topics = definite ? [DEFINITE_GUIDE, BASICS, GUIDE] : [GUIDE, BASICS, DEFINITE_GUIDE];
  const groups = topics.flatMap((topic,index) => topic.map(([title,lines]) => {
    const box = document.createElement('details');
    box.className = 'card';
    box.innerHTML = `<summary>${title} <small>${lines.length}</small></summary><div class="formula-grid"></div>`;
    const grid = box.lastElementChild;
    const count = box.querySelector('small');
    const cards = lines.map(line => {
      const [name,rule,why,example] = line.split('~');
      const article = document.createElement('article');
      grid.append(article);
      return {
        key:guideKey(title+' '+line+' '+rule.replaceAll('dx','1')), article,
        show() {
          if (!article.hasChildNodes()) article.innerHTML = `<h3>${name}</h3>
            <p class="formula-rule">${richText(rule)}</p><p>${richText(why)}</p>
            <small>Пример</small><p>${richText(example)}</p>`;
        }
      };
    });
    function populate() {
      if (box.open) for (const card of cards) if (!card.article.hidden) card.show();
    }
    box.ontoggle = populate;
    root.append(box);
    return {box,cards,count,populate,extra:index===2};
  }));
  function syncButton() {
    toggle.textContent = groups.some(g => !g.box.hidden && !g.box.open) ? 'Раскрыть всё' : 'Свернуть всё';
  }
  function filter() {
    const words = search.value.trim().split(/\s+/).map(guideKey).filter(Boolean);
    let total = 0;
    for (const group of groups) {
      let n = 0;
      for (const card of group.cards) {
        card.article.hidden = words.length ? !words.every(w => card.key.includes(w)) : group.extra;
        if (!card.article.hidden) n++;
      }
      group.count.textContent = n;
      group.box.hidden = !n;
      group.box.open = !!n && (!!words.length || group===groups[0]);
      group.populate();
      total += n;
    }
    status.textContent = !total ? 'Совпадений нет. Попробуй «корень» или «sin».'
      : words.length ? 'Найдено в обоих разделах · '+total : 'Поиск по обоим разделам · например, «по частям» или «cos»';
    toggle.disabled = !total;
    syncButton();
  }
  toggle.onclick = () => {
    const open = groups.some(g => !g.box.hidden && !g.box.open);
    for (const group of groups) if (!group.box.hidden) {
      group.box.open = open;
      group.populate();
    }
    syncButton();
  };
  for (const group of groups) group.box.addEventListener('toggle',syncButton);
  search.oninput = filter;
  filter();
}
