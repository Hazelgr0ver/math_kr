// Сначала объясняем выбор метода. Ученик сам решает, когда открыть вычисление.
function notationHelp() {
  const p = task();
  const introduction = !p.kind
    ? tex`$\int f(x)\,dx$ просит найти первообразную. Это такая функция $F$, у которой производная $F'(x)$ совпадает с $f(x)$. Например, $(x^2)'=2x$, поэтому $\int 2x\,dx=x^2+C$.`
    : p.kind==='convergence'
      ? tex`$\int$ с бесконечной границей или разрывом функции называется несобственным интегралом. Он сходится, когда при приближении к каждой проблемной границе получается конечное число. Буква $p$ в критерии сходимости обозначает показатель степени.`
      : tex`$\int_a^b f(x)\,dx$ складывает вклады функции от $a$ до $b$. Для обычного графика это площадь со знаком. Ниже оси $Ox$ вклад отрицателен. Число $a$ внизу — начало, $b$ вверху — конец.`;
  const lines = [
    introduction,
    tex`$f(x)$ читается «значение функции в точке $x$». Например, для $f(x)=x^2$ запись $f(3)$ означает $3^2=9$.`,
    tex`Штрих в $f'(x)$ обозначает производную. Она показывает скорость изменения функции. Например, у $y=2x$ наклон всегда равен 2, а у постоянного числа он равен нулю.`,
    tex`$dx$ показывает, по какой переменной интегрируем. Представь маленький шаг по оси $x$. При замене $t=3x$ такому шагу соответствует $dt=3\,dx$.`,
    tex`$t$, $u$ и $v$ часто служат короткими именами для целых выражений. Например, при $t=x+1$ запись $t^2$ означает $(x+1)^2$.`,
    tex`В $5x^2$ число 5 перед буквой — коэффициент, то есть множитель. Маленькая двойка справа вверху — показатель степени. Вся запись означает $5\cdot x\cdot x$.`,
    tex`$C$ — любое постоянное число. Его производная равна нулю. Поэтому у неопределённого интеграла пишут $+C$. При вычитании значений на двух концах одинаковые постоянные сокращаются.`
  ];
  return `<details class="notation"><summary>Как читать обозначения?</summary>
    ${lines.map(line=>`<p>${richText(line)}</p>`).join('')}</details>`;
}

function whyPanel(index, inReview=false) {
  const {items,summary} = lesson();
  const item = items[index];
  const {key,reason} = PATHS[mode][taskNumber(task(),current())][index];
  const {title,formula,explanation} = RULES[key];
  const calculation = item && !inReview ? `<details class="why-result">
    <summary>Показать вычисление</summary>${stepLine(item,true)}
    <p>В пропуск впиши <code>${item.answer}</code>.</p>
  </details>` : '';
  return `<div class="explanation">
    <h3>${item?'Зачем этот шаг':'Как собрать ответ'}</h3>
    <p>${richText(reason)}</p>
    <div class="rule-box">
      <h4>${title}</h4>
      ${math(formula,true)}
      <p>${richText(explanation)}</p>
    </div>
    ${inReview && item ? '' : `<h4>${item?'Как применить правило':'Последнее действие'}</h4>
    <p>${richText(item ? item.hint : summary)}</p>`}
    ${calculation}
    ${notationHelp()}
  </div>`;
}

function toggleWhy(open) {
  const panel = $('#why');
  if (open) {
    toggleHint(false);
    panel.innerHTML = whyPanel(record().step);
  } else {
    panel.replaceChildren();
  }
  panel.hidden = !open;
  $('#why-toggle').setAttribute('aria-expanded',String(open));
}
$('#why-toggle').onclick = () => {
  toggleWhy($('#why').hidden);
  if (!$('#why').hidden && $('#why').getBoundingClientRect().top>innerHeight-100) {
    $('.walk-top').scrollIntoView({block:'start'});
  }
};

// В длинном разборе формулы загружаются только при раскрытии нужного шага.
function whyDetails(index,label='Почему так?') {
  return `<details class="why-more" data-reason="${index}"><summary>${label}</summary></details>`;
}
content.addEventListener('toggle',event=>{
  const details = event.target;
  if (!details.matches('details[data-reason]') || !details.open || details.children.length>1) return;
  details.insertAdjacentHTML('beforeend',whyPanel(Number(details.dataset.reason),true));
},true);
