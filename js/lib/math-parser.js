// Узел хранит формулу для предпросмотра и вычисляет пару [значение, производная].
// Используем цепное правило, без вычисления произвольного JS и без конечных разностей.
const compileExpression = (() => {
  const { sin, cos, tan, sqrt, cbrt, log, exp, atan, asin, acos, abs, sign, PI, E } = Math;
  const functions = {
    sin: [sin, cos], cos: [cos, x => -sin(x)],
    tg: [tan, x => 1/cos(x)**2], ctg: [x => 1/tan(x), x => -1/sin(x)**2],
    arctg: [atan, x => 1/(1+x*x)], arcctg: [x => PI/2-atan(x), x => -1/(1+x*x)],
    arcsin: [asin, x => 1/sqrt(1-x*x)], arccos: [acos, x => -1/sqrt(1-x*x)],
    ln: [log, x => 1/x], lg: [Math.log10, x => 1/(x*Math.LN10)],
    exp: [exp, exp], abs: [abs, sign], sqrt: [sqrt, x => .5/sqrt(x)],
    cbrt: [cbrt, x => 1/(3*cbrt(x)**2)],
    asinh: [Math.asinh, x => 1/sqrt(1+x*x)],
    atanh: [Math.atanh, x => 1/(1-x*x)],
    sinh: [Math.sinh, Math.cosh], cosh: [Math.cosh, Math.sinh]
  };
  const names = [...Object.keys(functions), 'pi', 'x', 't', 'e'].sort((a,b) => b.length-a.length);

  function normalize(value) {
    return value.trim().toLowerCase().replace(/\s/g,'')
      .replace(/х/g,'x').replace(/е/g,'e').replace(/с/g,'c').replace(/π|пи/g,'pi')
      .replace(/^f\(x\)=/,'').replace(/[−–—]/g,'-').replace(/[-+]c$/,'')
      .replace(/,/g,'.').replace(/[·×∙⋅]/g,'*').replace(/[:÷]/g,'/').replace(/\*\*/g,'^')
      .replace(/²/g,'^2').replace(/³/g,'^3').replace(/⁴/g,'^4').replace(/⁵/g,'^5')
      .replace(/√|корень/g,'sqrt').replace(/∛/g,'cbrt').replace(/лн|log/g,'ln')
      .replace(/тг/g,'tg').replace(/arctan|atan(?!h)/g,'arctg').replace(/arccot|acot/g,'arcctg')
      .replace(/asin(?!h)/g,'arcsin').replace(/acos/g,'arccos')
      .replace(/tan(?!h)/g,'tg').replace(/cot/g,'ctg')
      .replace(/\[/g,'(').replace(/\]/g,')');
  }

  function tokenize(value) {
    const tokens = [];
    let openBar = false;
    for (let i=0; i<value.length;) {
      const rest = value.slice(i);
      if (rest[0] === '|') {
        tokens.push(...(openBar ? [')'] : ['abs','(']));
        openBar = !openBar;
        i++;
        continue;
      }
      const token = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+|[-+*/^()])/)?.[0]
        || names.find(name => rest.startsWith(name));
      if (!token) throw Error('symbol');
      i += token.length;
      tokens.push(token);
    }
    if (openBar || tokens.length > 280) throw Error('expression');
    return tokens;
  }

  // Действительный корень нечётной степени из отрицательного числа.
  function realPower(x, n) {
    if (x >= 0 || Number.isInteger(n)) return x ** n;
    for (let q=3; q<=99; q+=2) {
      const p = Math.round(n*q);
      if (abs(n*q-p) < 1e-12) return (p%2 ? -1 : 1)*(-x)**n;
    }
    return NaN;
  }

  function binary(left, op, right) {
    const a=left.tex, b=right.tex;
    const tex = op==='/' ? `\\frac{${a}}{${b}}` : op==='^' ? `{${a}}^{${b}}`
      : a + (op==='*' ? '\\cdot ' : op==='implicit' ? '\\,' : op) + b;
    return {tex, at(x) {
      const [u,du] = left.at(x), [v,dv] = right.at(x);
      if (!Number.isFinite(u) || !Number.isFinite(v)) return [NaN,NaN];
      switch (op) {
        case '+': return [u+v, du+dv];
        case '-': return [u-v, du-dv];
        case '/': return [u/v, (du*v-u*dv)/(v*v)];
        case '^': {
          const y = realPower(u,v);
          if (!dv) return [y, v===0 ? 0 : v*realPower(u,v-1)*du];
          return [y, y*(dv*log(u)+v*du/u)];
        }
        default: return [u*v, du*v+u*dv];
      }
    }};
  }

  function call(name, arg) {
    const [fn, derivative] = functions[name];
    const a = arg.tex;
    const tex = name==='abs' ? `\\left|${a}\\right|`
      : name==='sqrt' || name==='cbrt' ? `\\sqrt${name==='cbrt'?'[3]':''}{${a}}`
      : `\\operatorname{${name}}\\left(${a}\\right)`;
    return {tex, at(x) {
      const [u,du] = arg.at(x);
      return [fn(u), derivative(u)*du];
    }};
  }

  return function compileExpression(input, {constantOnly=false, variable='x'}={}) {
    if (input.length > 512) throw Error('length');
    if (constantOnly && /[+−–—-]\s*[cс]\s*$/i.test(input)) throw Error('constant');
    const tokens = tokenize(normalize(input));
    if (tokens.some(t => (t==='x' || t==='t') && (constantOnly || t!==variable))) throw Error('variable');
    let index=0;
    const peek = () => tokens[index];
    const take = () => tokens[index++];
    function expression() {
      let a = term();
      while (peek()==='+' || peek()==='-') a = binary(a,take(),term());
      return a;
    }
    function term() {
      let a = unary();
      while (peek() && ![')', '+', '-'].includes(peek())) {
        if (peek()==='*' || peek()==='/') a = binary(a,take(),unary());
        else if (/^[a-z(]/.test(peek())) a = binary(a,'implicit',power());
        else throw Error('operator');
      }
      return a;
    }
    function unary() {
      if (peek()==='+' || peek()==='-') {
        const op=take(), arg=unary();
        return op==='+' ? arg : {tex:'-'+arg.tex, at:x => arg.at(x).map(y => -y)};
      }
      return power();
    }
    function power() {
      const base = primary();
      if (peek()!=='^') return base;
      take();
      return binary(base,'^',unary());
    }
    function group() {
      const a = expression();
      if (take()!==')') throw Error('parentheses');
      return a;
    }
    function primary() {
      const t = take();
      if (!t) throw Error('missing');
      if (t==='(') {
        const a = group();
        return {tex:`\\left(${a.tex}\\right)`, at:a.at};
      }
      if (t===variable) return {tex:variable, at:x => [x,1]};
      if (t==='e' || t==='pi' || /^[\d.]/.test(t)) {
        const value = t==='e' ? E : t==='pi' ? PI : Number(t);
        return {tex:t==='pi' ? '\\pi' : t, at:() => [value,0]};
      }
      if (!functions[t]) throw Error('function');
      let exponent;
      if (peek()==='^') { take(); exponent = unary(); }
      let arg;
      if (peek()==='(') { take(); arg = group(); }
      else {
        const coefficient = /^[\d.]/.test(peek());
        arg = power();
        if (coefficient && peek()===variable) arg = binary(arg,'implicit',power());
      }
      const fn = call(t,arg);
      return exponent ? binary(fn,'^',exponent) : fn;
    }
    const root = expression();
    if (peek()) throw Error('tail');
    return {...root, usesVariable:tokens.includes(variable)};
  };
})();
