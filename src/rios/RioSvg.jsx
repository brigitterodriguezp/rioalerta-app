// Dibujo del corte del río con el limnímetro y el agua animada · Responsable: Andy
// Estilo renovado (agua con reflejo, regla redondeada, umbrales en píldoras, casa con ventanas);
// los datos y la animación son los mismos de antes.
import { useEffect, useId, useRef } from 'react';
import { LV, level } from '../model/model.js';
import { fmt, LC, COLOR_HEX, reduceMotion } from '../comun/util.js';
import { useTamano } from '../comun/useTamano.js';

export default function RioSvg({ z, s, cur, lv }) {
  const [ref, { w: W, h: Hh }] = useTamano();
  const agua = useRef(null), brillo = useRef(null), etiqueta = useRef(null), fondo = useRef(null), texto = useRef(null);
  const uid = useId().replace(/:/g, '');
  const geo = useRef(null), objetivo = useRef(0), mostrado = useRef(null);

  const top = z.th[2] * 1.45, y = h => Hh - 20 - (Hh - 50) * h / top, px = W * .5;
  geo.current = { W, Hh, y, px, th: z.th };
  objetivo.current = s.stage[cur];
  if (mostrado.current == null) mostrado.current = s.stage[cur];

  // animación del agua: sube o baja suavemente hasta el nivel actual
  useEffect(() => {
    let raf;
    const paso = () => {
      const g = geo.current;
      if (g.W && !document.hidden && agua.current) {
        mostrado.current += (objetivo.current - mostrado.current) * (reduceMotion ? 1 : 0.07);
        const h = mostrado.current, yy = g.y(h), t = performance.now() / 600;
        let d = `M0,${g.Hh} L0,${yy}`;
        for (let x = 0; x <= g.W; x += g.W / 24) d += ` L${x},${yy + Math.sin(x / 38 + t) * 2.5}`;
        agua.current.setAttribute('d', d + ` L${g.W},${g.Hh}Z`);
        let b = '';
        for (let x = 0; x <= g.W; x += g.W / 24) b += `${b ? ' L' : 'M'}${x},${yy + 6 + Math.sin(x / 38 + t + 1) * 1.8}`;
        brillo.current.setAttribute('d', b);
        etiqueta.current.setAttribute('transform', `translate(${g.px - 10},${yy})`);
        const n = level(h, g.th);
        fondo.current.setAttribute('fill', COLOR_HEX[n]);
        texto.current.setAttribute('fill', n === 1 || n === 2 ? '#1f1500' : '#ffffff');
        texto.current.textContent = fmt(h) + ' m';
      }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!W) return <svg ref={ref} role="img" aria-label="Corte del río con el limnímetro" />;

  const bank = y(z.th[2]), rb = y(z.th[2] * 1.2), cl = W * .28, cr = W * .72, bot = y(0);
  const ground = `M0,${bank} L${cl},${bank} L${W * .38},${bot} L${W * .62},${bot} L${cr},${rb} L${W},${rb - 12} L${W},${Hh} L0,${Hh}Z`;
  const air = `M0,0 L${W},0 L${W},${rb - 12} L${cr},${rb} L${W * .62},${bot} L${W * .38},${bot} L${cl},${bank} L0,${bank}Z`;
  const edges = [0, ...z.th, top];
  const ticks = []; for (let m = 0; m <= top; m += 0.5) ticks.push(m);
  // gotas de lluvia (cantidad según la lluvia de esta hora)
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const nd = Math.round(Math.min(80, s.rain[cur] * 2.2)), gotas = [];
  for (let i = 0; i < nd; i++) { const x = rnd() * W * 1.1, yy = rnd() * Hh * .55 - 60; gotas.push(<line key={i} x1={x} y1={yy} x2={x - 5} y2={yy + 16} />); }
  const hw = Math.min(80, W * .16), hx = W * .05;

  const lvl = lv ?? level(s.stage[cur], z.th);
  const sombra = `rs-sh-${uid}`, cielo = `rs-sky-${uid}`, aguaG = `rs-wt-${uid}`, aire = `rs-air-${uid}`;
  const sinTrazo = { stroke: 'none' };
  const chip = { fill: 'var(--panel)' };
  const llueve = s.rain[cur] >= 5;

  return (
    <svg ref={ref} role="img" aria-label="Corte del río con el limnímetro">
      <defs>
        <linearGradient id={cielo} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--sky1)' }} /><stop offset="1" style={{ stopColor: 'var(--sky2)' }} /></linearGradient>
        <linearGradient id={aguaG} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--water2)' }} /><stop offset="1" style={{ stopColor: 'var(--water)' }} /></linearGradient>
        <clipPath id={aire}><path d={air} /></clipPath>
        <filter id={sombra} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodOpacity=".25" /></filter>
      </defs>
      <rect width={W} height={Hh} fill={`url(#${cielo})`} />
      <circle cx={W * .66} cy={Hh * .2} r={Math.min(18, W * .05)} fill="#f3ead0" opacity={llueve ? .2 : .75} />
      <path d={`M0,${bank - Hh * .16} Q${W * .17},${bank - Hh * .28} ${W * .33},${bank - Hh * .2} T${W * .67},${bank - Hh * .23} T${W},${bank - Hh * .25} V${Hh} H0Z`} style={{ fill: 'var(--bank)' }} opacity=".3" />
      <g stroke="#7fa9bb" strokeWidth="1.6" strokeLinecap="round" opacity=".65"><g className="rain">{gotas}</g></g>
      <path d={ground} style={{ fill: 'var(--soil)' }} />
      <path d={`M0,${bank} L${cl},${bank} L${W * .38},${bot} L${W * .62},${bot} L${cr},${rb} L${W},${rb - 12}`} fill="none" style={{ stroke: 'var(--bank)' }} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      <g transform={`translate(${hx},${bank})`} filter={`url(#${sombra})`}>
        <rect y={-hw * .55} width={hw} height={hw * .55} rx="3" fill="#fbf7ef" />
        <path d={`M-6,-${hw * .52} L${hw / 2},-${hw * .95} L${hw + 6},-${hw * .52}Z`} fill="#c4553a" />
        <rect x={hw * .14} y={-hw * .42} width={hw * .22} height={hw * .18} rx="2" fill="#9fc8de" />
        <rect x={hw * .64} y={-hw * .42} width={hw * .22} height={hw * .18} rx="2" fill="#9fc8de" />
        <rect x={hw * .4} y={-hw * .3} width={hw * .2} height={hw * .3} rx="2" fill="#7a5a3c" />
      </g>
      <g clipPath={`url(#${aire})`}>
        <path ref={agua} fill={`url(#${aguaG})`} opacity=".95" />
        <path ref={brillo} fill="none" stroke="#ffffff" strokeWidth="1.5" opacity=".45" />
      </g>
      {z.th.map((t, i) => (
        <g key={'th' + i}>
          <line x1={W * .36} x2={W * .66} y1={y(t)} y2={y(t)} style={{ stroke: LC[i + 1] }} strokeWidth="1.5" strokeDasharray="4 4" />
          <g transform={`translate(${px + 14},${y(t) - 9})`}>
            <rect width="82" height="18" rx="9" style={{ fill: LC[i + 1] }} opacity=".18" />
            <circle cx="9" cy="9" r="3.5" style={{ fill: LC[i + 1] }} />
            <text x="17" y="13" style={{ ...sinTrazo, fontSize: 11, fontWeight: 700 }}>{LV[i + 1]} {fmt(t, 1)} m</text>
          </g>
        </g>
      ))}
      <g filter={`url(#${sombra})`}>
        <rect x={px - 7} y={y(top) - 2} width="14" height={y(0) - y(top) + 4} rx="7" fill="#ffffff" />
        {[0, 1, 2, 3].map(i => <rect key={'b' + i} x={px - 5} y={y(edges[i + 1])} width="10" height={y(edges[i]) - y(edges[i + 1])} style={{ fill: LC[i] }} />)}
      </g>
      {ticks.map(m => <line key={'k' + m} x1={px - 5} x2={px + (m % 1 ? 1 : 5)} y1={y(m)} y2={y(m)} stroke="#ffffff" strokeWidth="1" opacity=".85" />)}
      <g ref={etiqueta} filter={`url(#${sombra})`}>
        <path ref={fondo} d="M0,0 l-7,-8 h-54 a8,8 0 0 0 0,16 h54z" fill={COLOR_HEX[0]} />
        <text ref={texto} x="-36" y="4" textAnchor="middle" style={{ ...sinTrazo, fontWeight: 800, fontSize: 12 }} />
      </g>
      <g transform="translate(10,10)" filter={`url(#${sombra})`}>
        <rect width={LV[lvl].length * 8 + 34} height="24" rx="12" style={chip} />
        <circle cx="13" cy="12" r="5" fill={COLOR_HEX[lvl]} />
        <text x="24" y="16" style={{ ...sinTrazo, fontSize: 11, fontWeight: 800, letterSpacing: '.06em' }}>{LV[lvl].toUpperCase()}</text>
      </g>
      <g transform={`translate(${W - 10},10)`}>
        <rect x="-100" width="100" height="24" rx="12" style={chip} opacity=".92" />
        <text x="-50" y="16" textAnchor="middle" style={{ ...sinTrazo, fontSize: 11, fontWeight: 700, fill: 'var(--mute)' }}>Lluvia {fmt(s.rain[cur], 1)} mm/h</text>
      </g>
      <g transform={`translate(${W - 98},40)`}>
        <rect width="88" height="20" rx="10" fill="#3f8f63" opacity=".92" />
        <text x="44" y="14" textAnchor="middle" style={{ ...sinTrazo, fontSize: 10.5, fontWeight: 700, fill: '#ffffff' }}>Punto seguro</text>
      </g>
    </svg>
  );
}
