const GUIDE = [
  ['Что такое первообразная', [
    tex`Функция $F$ называется первообразной для $f$ на промежутке, если $F'(x)=f(x)$ на всём этом промежутке.`,
    tex`Все первообразные на одном промежутке отличаются на константу. Поэтому $\int f(x)\,dx=F(x)+C$.`,
    tex`Для проверки найди производную ответа. Например, $(x^3/3+C)'=x^2$.`
  ]],
  ['Основные формулы', [
    tex`$\displaystyle\int x^n\,dx=\frac{x^{n+1}}{n+1}+C,\quad n\ne -1$`,
    tex`$\displaystyle\int\frac{dx}x=\ln|x|+C$`,
    tex`$\displaystyle\int e^x\,dx=e^x+C$`,
    tex`$\displaystyle\int a^x\,dx=\frac{a^x}{\ln a}+C,\quad a>0,\quad a\ne1$`,
    tex`$\displaystyle\int\sin x\,dx=-\cos x+C$`,
    tex`$\displaystyle\int\cos x\,dx=\sin x+C$`,
    tex`$\displaystyle\int\frac{dx}{\cos^2x}=\tg x+C$`,
    tex`$\displaystyle\int\frac{dx}{\sin^2x}=-\ctg x+C$`
  ]],
  ['Дроби и корни', [
    tex`В этих формулах $a>0$.`,
    tex`$\displaystyle\int\frac{dx}{a^2+x^2}=\frac1a\arctg\frac xa+C$`,
    tex`$\displaystyle\int\frac{dx}{\sqrt{a^2-x^2}}=\arcsin\frac xa+C$`,
    tex`$\displaystyle\int\frac{dx}{\sqrt{x^2+a^2}}=\ln(x+\sqrt{x^2+a^2})+C$`,
    tex`$\displaystyle\int\frac{dx}{x^2-a^2}=\frac1{2a}\ln\left|\frac{x-a}{x+a}\right|+C$`
  ]],
  ['Замена переменной', [
    tex`Ищи выражение, производная которого встречается рядом с ним. Если $t=g(x)$, то $dt=g'(x)\,dx$.`,
    tex`$\displaystyle\int f(g(x))g'(x)\,dx=\int f(t)\,dt$`,
    tex`Например, для $\int 2x\cos(x^2)\,dx$ возьми $t=x^2$. Получится $\int\cos t\,dt=\sin(x^2)+C$.`,
    tex`Если в знаменателе стоит функция, а в числителе её производная, используй $\int g'(x)/g(x)\,dx=\ln|g(x)|+C$.`
  ]],
  ['Интегрирование по частям', [
    tex`$\displaystyle\int u\,dv=uv-\int v\,du$`,
    tex`В качестве $u$ часто удобно брать многочлен, логарифм или обратную тригонометрическую функцию. Выбери $dv$ так, чтобы было легко найти $v$.`,
    tex`Например, при $u=x$, $dv=e^x\,dx$ получаем $\int xe^x\,dx=xe^x-e^x+C$.`
  ]],
  ['Рациональные дроби', [
    tex`Если степень числителя не меньше степени знаменателя, сначала раздели многочлены с остатком.`,
    tex`Разложи знаменатель на множители. Каждому $(x-a)^k$ соответствуют дроби $\frac{A_1}{x-a},\ldots,\frac{A_k}{(x-a)^k}$.`,
    tex`Для неприводимого квадратного множителя возьми числитель $Ax+B$. Умножь равенство на общий знаменатель и сравни коэффициенты.`,
    tex`Для приведения к табличному интегралу полезно выделить квадрат, например $x^2+2x+5=(x+1)^2+4$.`
  ]],
  ['Тригонометрические преобразования', [
    tex`$\sin^2 x+\cos^2 x=1$ и $1+\tg^2 x=1/\cos^2 x$.`,
    tex`$\displaystyle\sin^2 x=\frac{1-\cos 2x}2,\quad\cos^2 x=\frac{1+\cos 2x}2$`,
    tex`$2\sin a\cos b=\sin(a+b)+\sin(a-b)$`,
    tex`$2\cos a\cos b=\cos(a+b)+\cos(a-b)$`,
    tex`Для дробей с синусом и косинусом часто помогает $t=\tg(x/2)$.`,
    tex`$\displaystyle\sin x=\frac{2t}{1+t^2},\quad\cos x=\frac{1-t^2}{1+t^2},\quad dx=\frac{2\,dt}{1+t^2}$`
  ]]
];
