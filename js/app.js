'use strict';
const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const math = (formula, display=false) => katex.renderToString(formula, {displayMode:display, throwOnError:false});
// Сюда попадают только строки заданий и справочника из проекта.
const richText = line => line.split('$').map((part,i) => i%2 ? math(part) : part).join('');
const dialog = $('dialog');
const content = $('#dialog-content');
const input = $('#answer');
let mode = 'idz';
const current = () => state[mode].current;
const tasks = () => collections[mode].tasks;
const task = () => tasks()[current()];
const record = () => state[mode].answers[current()];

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
  $('#progress-title').textContent = mode==='idz' ? 'Прогресс ИДЗ' : 'Прогресс тренировки';
  $('#counter').textContent = `${count} из ${answers.length}`;
  $('#progress').max = answers.length;
  $('#progress').value = count;
  $('#number').innerHTML = `Задание №${current()+1}` + (record().solved ? `<span class="done" title="Решено" aria-label="Решено">${icon('check')}</span>` : '');
  $('#numbers').innerHTML = answers.map((a,i) => `
    <button class="${a.solved?'solved':''} ${a.favorite?'marked':''}" data-index="${i}"
      aria-current="${i===current()}" aria-label="Задание ${i+1}${a.solved?', решено':''}${a.favorite?', в избранном':''}">${i+1}</button>`).join('');
  $('#prev').disabled = current()===0;
  $('#next-task').disabled = current()===answers.length-1;
}

function toggleHint(open) {
  $('#hint-toggle').setAttribute('aria-expanded',open);
  $('#hint').hidden = !open;
}
$('#hint-toggle').onclick = () => toggleHint($('#hint').hidden);

function showTask() {
  updateProgress();
  updateFavorites();
  $('#equation').innerHTML = math(task().question,true);
  $('#hint').innerHTML = richText(task().hint);
  input.value = record().draft;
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
  eq.style.removeProperty('font-size');
  if (formula.scrollWidth > eq.clientWidth-12) {
    const scale = (eq.clientWidth-12)/formula.scrollWidth;
    eq.style.fontSize = Math.max(16,parseFloat(getComputedStyle(eq).fontSize)*scale)+'px';
  }
}

function showPage() {
  const page = ['#trainer','#guide'].includes(location.hash) ? location.hash.slice(1) : 'idz';
  const guide = page==='guide';
  $('#practice').hidden = guide;
  $('#guide').hidden = !guide;
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash==='#'+page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if (guide) {
    $('#subtitle').textContent = 'Справочник по формулам и методам интегрирования';
    if (!$('#guide').children.length) {
      $('#guide').innerHTML = GUIDE.map(([title,lines],i) =>
        `<details class="card" ${i<2?'open':''}><summary>${title}</summary>${lines.map(l => `<p>${richText(l)}</p>`).join('')}</details>`
      ).join('');
    }
    updateFavorites();
  } else {
    mode = page;
    $('#subtitle').innerHTML = `${collections[mode].description}<i></i>${tasks().length} задач`;
    showTask();
  }
  window.scrollTo(0,0);
}

function selectTask(index, section=mode) {
  if (!collections[section].tasks[index]) return;
  state[section].current = index;
  saveState();
  if (dialog.open) dialog.close();
  if (mode!==section || location.hash==='#guide') {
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
$('#keyboard').innerHTML = renderKeys(keys)+`<button type="button" id="expand" aria-label="Ещё символы" aria-controls="extra-keys" aria-expanded="false">${icon('more')}</button>`;
$('#extra-keys').innerHTML = renderKeys(extra);
$('#expand').onclick = () => {
  $('#extra-keys').hidden = !$('#extra-keys').hidden;
  $('#expand').setAttribute('aria-expanded',!$('#extra-keys').hidden);
};
$('#constant').innerHTML = math('+\\,C');
$('#answer-form').addEventListener('click', e => {
  const button = e.target.closest('[data-insert]');
  if (!button) return;
  const template = button.dataset.insert;
  const start = input.selectionStart, end = input.selectionEnd;
  const selected = input.value.slice(start,end);
  let replacement = template.replace('@',selected);
  if (template==='^(@)') {
    if (selected) replacement = '('+selected+')^()';
    else if (!start || /[-+*/^(]$/.test(input.value.slice(0,start))) replacement = 'x^()';
  }
  if (input.value.length-end+start+replacement.length>input.maxLength) return;
  const hole = replacement.indexOf('()');
  const pos = start + (hole!==-1 ? hole+1 : replacement==='||' ? 1 : replacement.length);
  input.setRangeText(replacement,start,end,'end');
  input.focus({preventScroll:true});
  input.setSelectionRange(pos,pos);
  input.dispatchEvent(new Event('input'));
});

function preview() {
  const box = $('#preview');
  box.hidden = true;
  $('#constant').hidden = /[+−-]\s*[cс]\s*$/i.test(input.value);
  if (!input.value.trim()) return;
  try {
    box.innerHTML = math(compileExpression(input.value).tex+'+C',true);
    box.hidden = false;
  } catch {
    // Во время набора выражение часто ещё не закончено.
  }
}

function clearFeedback() {
  $('#feedback').hidden = true;
  $('.entry').classList.remove('correct','wrong');
  input.removeAttribute('aria-invalid');
}
input.oninput = () => {
  record().draft = input.value;
  saveState();
  clearFeedback();
  preview();
};

const messages = {
  empty: 'Сначала введи первообразную.',
  syntax: 'Не удалось прочитать формулу. Проверь скобки и названия функций в разделе «Как вводить?».',
  domain: 'Формула определена не на всех проверяемых промежутках. Проверь корни и модули в логарифмах.',
  wrong: 'Производная ответа не совпадает с подынтегральной функцией. Проверь знаки и коэффициенты.',
  correct: 'Верно! Производная совпадает с подынтегральной функцией.'
};
$('#answer-form').onsubmit = e => {
  e.preventDefault();
  clearFeedback();
  const result = checkAnswer(task(),input.value);
  const correct = result==='correct';
  if (correct) {
    record().solved = true;
    record().draft = input.value;
    saveState();
    updateProgress();
  }
  const done = correct && state[mode].answers.every(a => a.solved);
  const feedback = $('#feedback');
  feedback.textContent = done ? `Верно! Все задания решены (${tasks().length} из ${tasks().length}).` : messages[result];
  feedback.className = correct ? 'correct' : 'wrong';
  feedback.hidden = false;
  input.setAttribute('aria-invalid',!correct);
  $('.entry').classList.add(feedback.className);
  if (result==='empty') input.focus();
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
      <span>№${i+1}</span>${math(p.question,true)}
      ${a.solved ? icon('check') : icon('next')}</button>`;
  }).join('');
  return rows ? `<h3>${collections[section].title}</h3>${rows}` : '';
}
$('#show-list').onclick = () => openDialog('Все задания',problemList(mode,false));
$('#mobile-picker').onclick = () => {
  openDialog('Выбери задание',`<div class="numbers">${$('#numbers').innerHTML}</div>`);
  content.querySelectorAll('button').forEach(b => b.dataset.section=mode);
};
$('#favorites').onclick = () => {
  const list = Object.keys(collections).map(key => problemList(key,true)).join('');
  openDialog('Избранное',list || '<p>Здесь пока нет заданий. Нажми на закладку рядом с подсказкой, чтобы вернуться к задаче позже.</p>');
};
$('#solution').onclick = () => {
  openDialog(`Решение задания №${current()+1}`,`
    <div class="worked">${math(task().question,true)}</div>
    <ol>${task().steps.map(s => `<li>${richText(s)}</li>`).join('')}</ol>
    <details class="result"><summary>Показать ответ</summary>${math(task().answer+'+C',true)}</details>`);
  const result = $('.result');
  result.ontoggle = () => {
    result.querySelector('summary').textContent = result.open ? 'Скрыть ответ' : 'Показать ответ';
    if (result.open) result.scrollIntoView({block:'nearest'});
  };
};
$('#input-help').onclick = () => {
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
    <p>Все ответы и черновики в разделе «${collections[mode].title}» будут удалены. Избранное и другой раздел сохранятся.</p>
    <div class="confirm"><button class="secondary" id="cancel">Отмена</button>
    <button class="primary" id="confirm">Сбросить</button></div>`);
  $('#cancel').onclick = () => dialog.close();
  $('#confirm').onclick = () => {
    for (const a of state[mode].answers) {
      a.solved = false;
      a.draft = '';
    }
    selectTask(0);
  };
};

window.addEventListener('hashchange',showPage);
window.addEventListener('resize',fitEquation);
applyTheme();
showPage();
document.fonts.ready.then(fitEquation);
