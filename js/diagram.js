// Схемы в подсказках ИДЗ. Оранжевый отрезок показывает выбранное сечение.
function addDiagram(container, number) {
  const {PI, sin, cos, exp, sqrt, abs} = Math;
  const plots = {
    '5.1': {
      title:'Область между экспонентами и прямой y = e',
      bounds:[-1.6,1.6,-.2,3.2], range:[-1,1], label:'Абсцисса x', initial:76,
      low:x=>exp(abs(x)), high:()=>Math.E, measure:'Высота'
    },
    '5.2': {
      title:'Область между двумя касающимися окружностями',
      bounds:[-3.47,9.47,-3.5,3.5], range:[-PI/2,PI/2], label:'Угол φ', initial:66,
      measure:'Длина отрезка',
      section:t=>[4,6].map(r=>[r*cos(t)**2,r*cos(t)*sin(t)])
    },
    '5.3': {
      title:'Область между дугой и осью Ox',
      bounds:[-.3,3.4,-.23,1.85], range:[0,3], label:'Абсцисса x',
      low:()=>0, high:x=>4*sqrt(1-(x/3)**2)*(x/3)**2, measure:'Высота'
    },
    '6.1': {
      title:'Область между параболой и прямой x = 3. Ось вращения Ox',
      bounds:[-2.6,6,-2.46,2.46], range:[0,3], label:'Абсцисса x',
      low:x=>-sqrt(4*x/3), high:x=>sqrt(4*x/3), measure:'Радиус диска',
      section:x=>[[x,0],[x,sqrt(4*x/3)]], axis:'x'
    },
    '6.2': {
      title:'Область между прямой и кривой. Ось вращения Oy',
      bounds:[-1.8,5.1,-.38,3.57], range:[0,PI], label:'Абсцисса x',
      low:x=>x, high:x=>x+sin(x)**2, measure:'Высота оболочки', axis:'y'
    },
    '8': {
      title:'Полукруг под поверхностью воды и горизонтальная полоска на глубине h',
      bounds:[-3.8,3.8,-3.45,.66], range:[0,3], label:'Глубина h', measure:'Ширина', unit:' м',
      section:h=>[[-sqrt(9-h*h),-h],[sqrt(9-h*h),-h]]
    }
  };
  const plot = plots[number];
  if (!plot) return;
  const [left,right,bottom,top] = plot.bounds;
  const [a,b] = plot.range;
  const X = x=>+(340*(x-left)/(right-left)).toFixed(2);
  const Y = y=>+(184*(top-y)/(top-bottom)).toFixed(2);
  const point = ([x,y])=>X(x)+','+Y(y);
  const at = p=>a+(b-a)*p/100;
  const boundary = plot.low ? (x=>[[x,plot.low(x)],[x,plot.high(x)]]) : plot.section;
  const segment = plot.section || boundary;
  const sections = Array.from({length:201},(_,i)=>boundary(at(i/2)));
  const polygon = [...sections.map(s=>s[1]),...sections.reverse().map(s=>s[0])].map(point).join(' ');
  const water = number==='8';
  const unit = plot.unit || '';
  const figure = document.createElement('figure');
  figure.className = 'slice';
  figure.innerHTML = `<svg viewBox="0 0 340 184" role="img" aria-label="${plot.title}">
    <path class="axis ${plot.axis==='x'?'rotation':''}" d="M5 ${Y(0)} H335"/>
    <path class="axis ${plot.axis==='y'?'rotation':''}" d="M${X(0)} ${water ? Y(0) : 5} V178"/>
    ${water ? '<text x="170" y="19" text-anchor="middle">Уровень воды</text>' :
    `<text x="324" y="${Y(0)-7}">x</text><text x="${X(0)+7}" y="14">y</text>`}
    <polygon points="${polygon}" fill-rule="evenodd"/>
    <line class="cut"/>
  </svg>
  <figcaption><label for="slice-range">${plot.label}</label><output for="slice-range"></output></figcaption>
  <input id="slice-range" type="range" min="0" max="100" value="${plot.initial ?? 50}">`;
  const line = figure.querySelector('.cut');
  const range = figure.querySelector('input');
  const format = n=>n.toFixed(2).replace('.',',');
  function draw() {
    const t = at(range.valueAsNumber);
    const [[x1,y1],[x2,y2]] = segment(t);
    line.setAttribute('x1',X(x1));
    line.setAttribute('x2',X(x2));
    line.setAttribute('y1',Y(y1));
    line.setAttribute('y2',Y(y2));
    const param = format(t)+(number==='5.2'?' рад':unit);
    figure.querySelector('label').textContent = plot.label+' = '+param;
    range.setAttribute('aria-valuetext',param);
    figure.querySelector('output').textContent = plot.measure+' ≈ '+format(Math.hypot(x1-x2,y1-y2))+unit;
  }
  range.oninput = draw;
  draw();
  container.append(figure);
}
