// Номер на листе и последовательность строк решения. Условие и ответ берём из банка заданий.
// В промежуточных вычислениях первообразные записаны с точностью до константы.
function notebookRows(source) {
  return Object.fromEntries(source.trim().split('\n').map(line => {
    const [number,...rows] = line.trim().split(';');
    return [number,rows];
  }));
}

const NOTEBOOK = {
  idz: notebookRows(tex`
1;\sqrt[3]x=x^{1/3},\quad (1-x^4)^2=1-2x^4+x^8;I=\int(x^{-1/3}-2x^{11/3}+x^{23/3})\,dx;I=\frac{x^{2/3}}{2/3}-2\frac{x^{14/3}}{14/3}+\frac{x^{26/3}}{26/3}+C
2;t=\sin x,\quad dt=\cos x\,dx;\sqrt[3]{\sin^2 x}=t^{2/3};I=\int t^{-2/3}\,dt=3t^{1/3}+C
3;t=1-3x^5,\quad dt=-15x^4\,dx;I=-\frac1{15}\int 5^t\,dt=-\frac{5^t}{15\ln 5}+C
4;5x^2+7=7\left(1+\frac57 x^2\right);t=x\sqrt{\frac57},\quad dx=\sqrt{\frac75}\,dt;I=\frac1{\sqrt{35}}\int\frac{dt}{1+t^2}=\frac{\arctg t}{\sqrt{35}}+C
5;t=3-7\tg x,\quad dt=-\frac{7\,dx}{\cos^2x};I=-\frac17\int\frac{dt}t=-\frac17\ln|t|+C
6;t=2^{\ln x},\quad dt=t\ln2\,\frac{dx}x;4^{\ln x}=t^2,\quad I=\frac1{\ln2}\int\frac{dt}{\sqrt{1+t^2}};I=\frac{\ln(t+\sqrt{1+t^2})}{\ln2}+C
7;t=\sqrt x,\quad x=t^2,\quad dx=2t\,dt;I=2\int\frac{dt}{t^2-7};I=\frac1{\sqrt7}\ln\left|\frac{t-\sqrt7}{t+\sqrt7}\right|+C
8;t=x^2,\quad dt=2x\,dx;I=2\int\frac{dt}{\sqrt{1+t^2}}+\frac12\int\frac{t\,dt}{\sqrt{1+t^2}};I=2\ln(t+\sqrt{1+t^2})+\frac12\sqrt{1+t^2}+C
9;t=\arctg x,\quad dt=\frac{dx}{1+x^2};I=\int(t^3+1)\,dt+3\int\frac{2x\,dx}{1+x^2};I=\frac{t^4}4+t+3\ln(1+x^2)+C
10;t=3\ln x,\quad dt=3\,dx/x;I=\frac13\int\frac{dt}{\sqrt{4-t^2}}=\frac13\arcsin\frac t2+C
11;t=x^2,\quad dt=2x\,dx,\quad I=\frac12\int(t+1)e^{-t}\,dt;u=t+1,\quad du=dt,\quad dv=e^{-t}dt,\quad v=-e^{-t};2I=-(t+1)e^{-t}+\int e^{-t}\,dt=-(t+2)e^{-t}+C
12;u=\arcsin(5x),\quad du=\frac{5\,dx}{\sqrt{1-25x^2}},\quad v=x;I=x\arcsin(5x)-5\int\frac{x\,dx}{\sqrt{1-25x^2}};t=1-25x^2,\quad dt=-50x\,dx;I=x\arcsin(5x)+\frac1{10}\int t^{-1/2}\,dt
13;u=1-7x,\quad du=-7\,dx;dv=\sin 3x\,dx,\quad v=-\tfrac13\cos 3x;I=-\frac{1-7x}3\cos 3x-\frac73\int\cos 3x\,dx
14;u=\ln x,\quad du=dx/x,\quad dv=\sqrt x\,dx,\quad v=\tfrac23x^{3/2};I=\frac23x^{3/2}\ln x-\frac23\int\sqrt x\,dx;I=\frac23 x^{3/2}\ln x-\frac49 x^{3/2}+C
15;u=x,\quad du=dx,\quad dv=\frac{dx}{\sin^2 x},\quad v=-\ctg x;I=-x\ctg x+\int\frac{\cos x}{\sin x}\,dx;t=\sin x,\quad\int\frac{dt}t=\ln|t|+C
16;J=\int e^{-x}\sin(x/2)\,dx;I=-e^{-x}\cos(x/2)-\frac12J;J=-e^{-x}\sin(x/2)+\frac12I;\frac54I=e^{-x}\left(\frac12\sin(x/2)-\cos(x/2)\right)+C
17;1-3x-x^2=\frac{13-(2x+3)^2}4;t=2x+3,\quad dt=2\,dx;I=2\int\frac{dt}{13-t^2}=\frac1{\sqrt{13}}\ln\left|\frac{\sqrt{13}+t}{\sqrt{13}-t}\right|+C
18;3-2x-x^2=4-(x+1)^2;t=x+1,\quad dt=dx;I=\int\frac{dt}{\sqrt{4-t^2}}=\arcsin\frac t2+C
19;Q=3x^2+2x+1,\quad Q'=6x+2;5x+6=\frac56Q'+\frac{13}3;I=\frac56\ln Q+\frac{13}3\int\frac{dx}Q;t=3x+1,\quad 3Q=t^2+2;\int\frac{dx}Q=\int\frac{dt}{t^2+2}=\frac1{\sqrt2}\arctg\frac t{\sqrt2}+C
20;t=x+1,\quad x^2+2x+5=t^2+4;8x-11=8t-19;I=8\int\frac{t\,dt}{\sqrt{t^2+4}}-19\int\frac{dt}{\sqrt{t^2+4}};I=8\sqrt{t^2+4}-19\ln(t+\sqrt{t^2+4})+C
21;\frac{x^2+x+1}{x(x+1)(x-2)}=\frac Ax+\frac B{x+1}+\frac D{x-2};x^2+x+1=A(x+1)(x-2)+Bx(x-2)+Dx(x+1);x=0,-1,2\ \Rightarrow\ A=-\tfrac12,\ B=\tfrac13,\ D=\tfrac76;I=\int\Bigl(-\frac1{2x}+\frac1{3(x+1)}+\frac7{6(x-2)}\Bigr)dx
22;x^4+3x^2=x^2(x^2+3);\frac{x^3+2}{x^2(x^2+3)}=\frac{x}{x^2+3}+\frac23\left(\frac1{x^2}-\frac1{x^2+3}\right);I=\frac12\ln(x^2+3)-\frac2{3x}-\frac23\int\frac{dx}{x^2+3}
23;\frac{x^2}{(x^2+2)(x+4)^2}=\frac{A}{x+4}+\frac B{(x+4)^2}+\frac{Dx+E}{x^2+2};x^2=(A(x+4)+B)(x^2+2)+(Dx+E)(x+4)^2;x=-4\Rightarrow 16=18B,\quad B=\frac89;A+D=0,\quad 4A+B+8D+E=1,\quad 8A+2B+16E=0;A=-\frac4{81},\quad D=\frac4{81},\quad E=-\frac7{81};81I=\int\Bigl(\frac{-4}{x+4}+\frac{72}{(x+4)^2}+\frac{4x-7}{x^2+2}\Bigr)dx;\int\frac{4x-7}{x^2+2}\,dx=2\ln(x^2+2)-\frac7{\sqrt2}\arctg\frac{x}{\sqrt2}+C
24;x^4+8x=x(x^3+8);\frac1{x(x^3+8)}=\frac18\left(\frac1x-\frac{x^2}{x^3+8}\right);t=x^3+8,\quad 8I=\ln|x|-\tfrac13\int\frac{dt}t
25;t=\sqrt[6]x,\quad dx=6t^5\,dt;I=6\int\frac{t^3}{t+1}\,dt=6\int\left(t^2-t+1-\frac1{t+1}\right)dt;I=2t^3-3t^2+6t-6\ln(1+t)+C
26;t=\sqrt{x+2},\quad x=t^2-2,\quad dx=2t\,dt;I=2\int\frac{t^2-1}{t^2-2}\,dt=2\int\left(1+\frac1{t^2-2}\right)dt;I=2t+\frac1{\sqrt2}\ln\left|\frac{t-\sqrt2}{t+\sqrt2}\right|+C
27;t=\sqrt{1+1/x},\quad x=\frac1{t^2-1},\quad dx=\frac{-2t\,dt}{(t^2-1)^2};I=\int\frac{t}{x}\,dx=-2\int\left(1+\frac1{t^2-1}\right)dt;I=-2t+\ln\frac{t+1}{t-1}+C
28;t=1+x^4,\quad dt=4x^3\,dx;I=\frac14\int\frac{t-1}{\sqrt t}\,dt;I=\frac14\left(\frac23t^{3/2}-2\sqrt t\right)+C
29;t=\sqrt{1+x^2},\quad x\,dx=t\,dt;I=\int\frac{t^4}{t^2-1}\,dt=\int\left(t^2+1+\frac1{t^2-1}\right)dt;I=\frac{t^3}3+t+\frac12\ln\frac{t-1}{t+1}+C
30;x=2\sin t,\quad t=\arcsin(x/2),\quad dx=2\cos t\,dt;\sqrt{4-x^2}=2\cos t,\quad I=4\int\sin^2t\,dt;I=2\int(1-\cos 2t)\,dt=2t-\sin 2t+C;\sin 2t=2\sin t\cos t=\frac x2\sqrt{4-x^2}
31;2\sin 2x\cos x=\sin 3x+\sin x;2\sin 3x\cos 7x=\sin 10x-\sin 4x;2\sin x\cos 7x=\sin 8x-\sin 6x;4I=\int(\sin 10x-\sin 4x+\sin 8x-\sin 6x)\,dx
32;t=\ctg 2x,\quad dt=-2(1+t^2)\,dx;I=-\frac12\int\frac{t^5}{1+t^2}\,dt;I=-\frac12\int\left(t^3-t+\frac t{1+t^2}\right)dt;I=-\frac{t^4}8+\frac{t^2}4-\frac14\ln(1+t^2)+C
33;t=\tg(x/2),\quad dx=\frac{2\,dt}{1+t^2};\sin x=\frac{2t}{1+t^2},\quad\cos x=\frac{1-t^2}{1+t^2};I=\int\frac{2\,dt}{3(1+t^2)+10t+3(1-t^2)}=\int\frac{dt}{3+5t}
34;I=\int\frac{dx}{\cos^2x(3\tg^2x+8)};t=\tg x,\quad dt=\frac{dx}{\cos^2x};I=\frac18\int\frac{dt}{1+(\sqrt{3/8}\,t)^2}
35;t=\cos x,\quad dt=-\sin x\,dx,\quad \sin^4x=(1-t^2)^2;I=-\int(t^{-4/3}-2t^{2/3}+t^{8/3})\,dt;I=3t^{-1/3}+\frac65t^{5/3}-\frac3{11}t^{11/3}+C
36;t=\ctg x,\quad dt=-\frac{dx}{\sin^2 x};\frac1{\sin^4x}=(1+t^2)^2;I=-\int(1+2t^2+t^4)\,dt
37;\cos^2x\sin^4x=\frac14\sin^2 2x\sin^2 x=\frac{(1-\cos 4x)(1-\cos 2x)}{16};2\cos 4x\cos 2x=\cos 6x+\cos 2x;16I=\int(1-\tfrac12\cos 2x-\cos 4x+\tfrac12\cos 6x)\,dx
38;t=1+e^{-x},\quad dt=-e^{-x}dx;I=\int\frac{e^{-2x}}{(1+e^{-x})^2}\,dx=-\int\frac{t-1}{t^2}\,dt;I=\int(t^{-2}-t^{-1})\,dt=-\frac1t-\ln t+C
`),
  definite: notebookRows(tex`
1.1;\frac{1+\sqrt x}{x^2}=x^{-2}+x^{-3/2};F(x)=-\frac1x-\frac2{\sqrt x};I=F(4)-F(1)=(-\tfrac14-1)-(-1-2)
1.2;x=\sin t,\quad dx=\cos t\,dt,\quad t:0\to\pi/2;\sqrt{(1-x^2)^3}=\cos^3t,\quad I=\int_0^{\pi/2}\cos^4t\,dt;\cos^4 t=\left(\frac{1+\cos 2t}2\right)^2=\frac{3+4\cos 2t+\cos 4t}8;I=\frac18\left[3t+2\sin 2t+\tfrac14\sin 4t\right]_0^{\pi/2}=\frac18\cdot\frac{3\pi}2
1.3;f(x)=\ln(x+\sqrt{1+x^2});(\sqrt{1+x^2}-x)(\sqrt{1+x^2}+x)=1;f(-x)=\ln\frac1{\sqrt{1+x^2}+x}=-f(x);I=\int_0^2(f(-x)+f(x))\,dx=0
1.4;t=\tg(x/2),\quad t:0\to1;\cos x=\frac{1-t^2}{1+t^2},\quad dx=\frac{2\,dt}{1+t^2};I=\int_0^1\frac{2\,dt}{5(1+t^2)-3(1-t^2)}=\int_0^1\frac{dt}{1+4t^2};I=\frac12[\arctg(2t)]_0^1
1.5;x^4-1=(x^2-1)(x^2+1);\frac{x^2}{x^4-1}=\frac12\left(\frac1{x^2-1}+\frac1{x^2+1}\right);I=\left[\frac14\ln\left|\frac{x-1}{x+1}\right|+\frac12\arctg x\right]_0^{1/2};I=\frac14\ln\frac13+\frac12\arctg\frac12
1.6;t=\sqrt[3]{x+1},\quad dx=3t^2dt,\quad t:0\to1;I=3\int_0^1\frac{t^2\,dt}{1+t}=3\int_0^1\left(t-1+\frac1{1+t}\right)dt;I=3\left[\frac{t^2}2-t+\ln(1+t)\right]_0^1=3(\tfrac12-1+\ln2)
2.1;\bar y=\frac1\pi\int_0^\pi\cos^3 x\,dx;\cos^3 x=(1-\sin^2 x)\cos x;\bar y=\frac1\pi\left[\sin x-\frac{\sin^3 x}3\right]_0^\pi
2.2;\bar y=\frac12\int_0^2\frac{dx}{e^x+1};\frac1{e^x+1}=1-\frac{e^x}{e^x+1};\bar y=\frac12[x-\ln(e^x+1)]_0^2=\frac12(2-\ln(e^2+1)+\ln2)
3.1;q=x^2-2x=(x-1)^2-1,\quad 0\le x\le3;-1\le q\le3\ \Rightarrow\ 0\le q^2\le9;0\le\sqrt[3]{q^2}\le\sqrt[3]9;0\cdot(3-0)\le I\le(3-0)\sqrt[3]9
3.2;f=x^2\ln x,\quad f'=x(2\ln x+1);f'=0\ \Rightarrow\ x=e^{-1/2};f(1/e)=-1/e^2,\quad f(e^{-1/2})=-1/(2e),\quad f(1)=0;-\frac1{2e}\left(1-\frac1e\right)\le I\le0
4.1;t=4x^2,\quad dt=8x\,dx;I=\frac18\lim_{b\to\infty}\int_0^b\frac{dt}{1+t^2};I=\frac18\lim_{b\to\infty}\arctg b=\frac{\pi}{16}<\infty
4.2;2-4x=0\ \Rightarrow\ x=\tfrac12;|f(x)|=4^{-3/5}|x-\tfrac12|^{-3/5};\int_0^1|f(x)|\,dx=\frac2{4^{3/5}}\int_0^{1/2}t^{-3/5}\,dt;\frac35<1,\quad \int_0^{1/2}t^{-3/5}\,dt=\frac52(1/2)^{2/5}<\infty
4.3;x\ge1\ \Rightarrow\ x(x+3)(x+6)\ge x^3;0<\frac1{\sqrt{x(x+3)(x+6)}}\le\frac1{x^{3/2}};\int_1^\infty x^{-3/2}\,dx=\lim_{b\to\infty}(2-2/\sqrt b)=2<\infty
4.4;e^{\sin 2x}-1=0\ \Rightarrow\ x=0,\ \pi/2\quad (0\le x\le2);x\to0+:\quad f(x)\sim\frac{x^{5/7}}{2x}=\tfrac12x^{-2/7},\quad \tfrac27<1;a=\pi/2,\quad e^{\sin 2x}-1\sim-2(x-a)\quad (x\to a);f(x)\sim\frac{\ln(1+a^{5/7})}{2(a-x)}\quad (x\to a-);\int_1^a\frac{dx}{a-x}=+\infty\ \Rightarrow\ \int_1^a f(x)\,dx=+\infty
5.1;e^x=e^{-x}\Rightarrow x=0,\quad e^{\pm x}=e\Rightarrow x=\pm1;S=2\int_0^1(e-e^x)\,dx;S=2[e\cdot x-e^x]_0^1=2(e-e+1)
5.2;\rho\ge0,\quad -\pi/2\le\varphi\le\pi/2;S=\frac12\int_{-\pi/2}^{\pi/2}(36-16)\cos^2\varphi\,d\varphi;S=5\left[\varphi+\frac{\sin 2\varphi}2\right]_{-\pi/2}^{\pi/2}
5.3;x'=-3\sin t,\quad x(0)=3,\quad x(\pi/2)=0;S=-\int_0^{\pi/2}yx'\,dt=12\int_0^{\pi/2}\sin^2t\cos^2t\,dt;S=\frac32\int_0^{\pi/2}(1-\cos 4t)\,dt=\frac32\left[t-\frac{\sin 4t}4\right]_0^{\pi/2}
6.1;0\le x\le3,\quad R^2=y^2=4x/3;V=\pi\int_0^3 R^2\,dx=\frac{4\pi}3\int_0^3 x\,dx;V=\frac{4\pi}3\left[\frac{x^2}2\right]_0^3=\frac{4\pi}3\cdot\frac92
6.2;h=(x+\sin^2 x)-x=\sin^2 x;V=2\pi\int_0^\pi x\sin^2 x\,dx=2\pi I;t=\pi-x\ \Rightarrow\ I=\int_0^\pi(\pi-t)\sin^2 t\,dt;2I=\pi\int_0^\pi\sin^2 x\,dx=\frac\pi2\left[x-\frac{\sin 2x}2\right]_0^\pi=\frac{\pi^2}2;V=2\pi\cdot\frac{\pi^2}4
7.1;y'=\frac{1-x}{\sqrt{1-x^2}};\sqrt{1+(y')^2}=\sqrt{1+\frac{1-x}{1+x}}=\sqrt{\frac2{1+x}};L=\sqrt2\lim_{a\to-1+}\int_a^1\frac{dx}{\sqrt{1+x}};L=2\sqrt2\lim_{a\to-1+}(\sqrt2-\sqrt{1+a})
7.2;x'=2e^t\cos t,\quad y'=-2e^t\sin t;\sqrt{(x')^2+(y')^2}=2e^t\sqrt{\cos^2 t+\sin^2 t}=2e^t;L=2\int_{\pi/6}^{\pi/4} e^t\,dt=2[e^t]_{\pi/6}^{\pi/4}
8;R=3,\quad 0\le h\le R,\quad w(h)=2\sqrt{R^2-h^2};p=\rho gh,\quad dF=pw(h)\,dh;F=2\rho g\int_0^R h\sqrt{R^2-h^2}\,dh;u=R^2-h^2,\quad du=-2h\,dh,\quad u:R^2\to0;F=\rho g\int_0^{R^2}\sqrt u\,du=\frac23\rho g R^3;F=\frac23\cdot1000\cdot9{,}81\cdot27\ \text{Н}
`),
  trainer: notebookRows(tex`
1;\int x^n\,dx=\frac{x^{n+1}}{n+1}+C,\quad n\ne-1;I=\frac{x^{3+1}}{3+1}+C
2;I=6\int x^2\,dx-4\int x\,dx+\int dx;I=6\frac{x^3}3-4\frac{x^2}2+x+C
3;1/\sqrt x=x^{-1/2};I=\int x^{-1/2}\,dx=\frac{x^{1/2}}{1/2}+C
4;t=3x,\quad dx=dt/3;I=\frac13\int\cos t\,dt=\frac13\sin t+C
5;t=2x-5,\quad dx=dt/2;I=\frac12\int\frac{dt}t=\frac12\ln|t|+C
6;t=x^2,\quad dt=2x\,dx;I=\frac12\int e^t\,dt=\frac12 e^t+C
7;t=x/3,\quad dx=3\,dt;I=\frac39\int\frac{dt}{1+t^2}=\frac13\arctg t+C
8;t=1-x^2,\quad dt=-2x\,dx;I=-\frac12\int t^{-1/2}\,dt=-\sqrt t+C
9;u=x,\quad du=dx,\quad dv=\cos x\,dx,\quad v=\sin x;I=x\sin x-\int\sin x\,dx
10;u=\ln x,\quad du=dx/x,\quad dv=dx,\quad v=x;I=x\ln x-\int x\frac{dx}x=x\ln x-\int dx
11;\frac1{x^2-1}=\frac12\left(\frac1{x-1}-\frac1{x+1}\right);I=\frac12(\ln|x-1|-\ln|x+1|)+C
12;\sin^2x=\frac{1-\cos 2x}2;I=\frac12\int dx-\frac12\int\cos 2x\,dx
`),
  'trainer-definite': notebookRows(tex`
1;F(x)=x^2+x;I=[x^2+x]_1^3=(9+3)-(1+1)
2;F(x)=-\cos x;I=[-\cos x]_0^{\pi/2}=-0+1
3;t=1+x^2,\quad dt=2x\,dx,\quad t:1\to2;I=\int_1^2\frac{dt}t=\ln 2-\ln 1
4;\bar y=\frac1{3-0}\int_0^3 x^2\,dx;\bar y=\frac13\left[\frac{x^3}3\right]_0^3=\frac{27}9
5;I=\lim_{b\to\infty}\int_1^b x^{-2}\,dx;I=\lim_{b\to\infty}[-1/x]_1^b=\lim_{b\to\infty}(1-1/b)
6;x=x^2\Rightarrow x=0,1,\quad x\ge x^2\quad(0\le x\le1);S=\int_0^1(x-x^2)\,dx=\left[\frac{x^2}2-\frac{x^3}3\right]_0^1=\frac12-\frac13
7;R^2=(\sqrt x)^2=x,\quad 0\le x\le2;V=\pi\int_0^2 x\,dx=\pi\left[\frac{x^2}2\right]_0^2
8;y'=3,\quad\sqrt{1+(y')^2}=\sqrt{10};L=\int_0^2\sqrt{10}\,dx=\sqrt{10}(2-0)
`)
};
