// Pestaña "Ríos" rediseñada para celular, inspirada en la estructura de wildfirerisk.org:
// portada oscura con buscador de comunidad, resumen de riesgo con barra comparativa,
// secciones por pestañas (deslizables con el dedo) y llamado a la acción.
// Uso en src/App.jsx:  import VistaRiesgo from './rios/VistaRiesgo.jsx';
//                      <VistaRiesgo rios={rios} />   (en lugar de <VistaRios rios={rios} />)
// Archivo autocontenido: estilos propios (prefijo .wr) e iconos SVG en línea con trazos de Lucide.
import { useEffect, useRef, useState } from 'react';
import { ZONES, N, LV, ACT } from '../model/model.js';
import { fmt, COLOR_HEX, store } from '../comun/util.js';
import { prepararAudio } from '../alertas/sirena.js';

/* ---------------------------------------------------------------- iconos */
const PATHS = {
  waves: 'M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
  pin: 'M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0Z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z M12 16v-4 M12 8h.01',
  alert: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3 M12 9v4 M12 17h.01',
  shield: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z M9 12l2 2 4-4',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
  play: 'M6 3l14 9-14 9V3z',
  pause: 'M14 4h4v16h-4z M6 4h4v16H6z',
  droplets: 'M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97',
  gauge: 'm12 14 4-4 M3.34 19a10 10 0 1 1 17.32 0',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z M12 6v6l4 2',
  activity: 'M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  check: 'M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4 12 14.01l-3-3',
  siren: 'M7 18v-6a5 5 0 1 1 10 0v6 M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z M21 12h1 M18.5 4.5 18 5 M2 12h1 M12 2v1 M4.93 4.93l.71.71',
  sliders: 'M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M2 14h4 M10 8h4 M18 16h4',
  chevron: 'm9 18 6-6-6-6',
  x: 'M18 6 6 18 M6 6l12 12',
  trend: 'M22 7 13.5 15.5 8.5 10.5 2 17 M16 7h6v6',
  moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 2v2 M12 20v2 M4.93 4.93l1.41 1.41 M17.66 17.66l1.41 1.41 M2 12h2 M20 12h2 M6.34 17.66l-1.41 1.41 M19.07 4.93l-1.41 1.41'
};
function Icono({ n, s = 20, ...p }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}>
      <path d={PATHS[n]} />
    </svg>
  );
}

/* ---------------------------------------------------------------- utilidades */
const pct = p => Math.round(p * 100);
const TABS = [
  { id: 'riesgo', txt: 'Riesgo', icon: 'gauge' },
  { id: 'nivel', txt: 'Nivel', icon: 'activity' },
  { id: 'factores', txt: 'Factores', icon: 'sliders' },
  { id: 'accion', txt: 'Qué hacer', icon: 'shield' }
];
const PRESETS = [['normal', 'Día normal'], ['aguacero', 'Aguacero'], ['tormenta', 'Tormenta extrema']];
const DESC = [
  'El río está dentro de su cauce y el pronóstico a 6 horas no muestra riesgo de desborde.',
  'El nivel sube. Conviene vigilar el río y tener lista la mochila de emergencia.',
  'Riesgo alto de desborde. Prepárese para evacuar y ubique su punto seguro.',
  'Desborde inminente o en curso. Evacúe hacia zonas altas por rutas seguras.'
];

/* ---------------------------------------------------------------- modo claro / oscuro */
// Cambia el color-scheme de toda la página (app.css usa light-dark(), así que el encabezado,
// el mapa y las demás pestañas también cambian). Se guarda en el celular; la primera vez sigue al sistema.
const oscuroSistema = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
function useTema() {
  const [oscuro, setOscuro] = useState(() => { const t = store.get('ra.tema', null); return t ? t === 'oscuro' : oscuroSistema(); });
  useEffect(() => {
    document.documentElement.style.colorScheme = oscuro ? 'dark' : 'light';
    document.documentElement.dataset.theme = oscuro ? 'dark' : 'light';
    // la compilación de Vite convierte light-dark() de app.css en estas dos variables; se fijan aquí
    const h = document.documentElement.style;
    h.setProperty('--lightningcss-light', oscuro ? ' ' : 'initial');
    h.setProperty('--lightningcss-dark', oscuro ? 'initial' : ' ');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? '#0b1410' : '#0f3d2b');
  }, [oscuro]);
  const cambiar = v => { setOscuro(v); store.set('ra.tema', v ? 'oscuro' : 'claro'); };
  return [oscuro, cambiar];
}

function SelectorTema({ oscuro, cambiar }) {
  return (
    <label className="wr-tema">
      <Icono n={oscuro ? 'moon' : 'sun'} s={16} />
      <span>{oscuro ? 'Modo oscuro' : 'Modo claro'}</span>
      <input type="checkbox" role="switch" checked={oscuro} onChange={e => cambiar(e.target.checked)} aria-label="Modo oscuro" />
      <i aria-hidden="true" />
    </label>
  );
}

/* ---------------------------------------------------------------- vista */
export default function VistaRiesgo({ rios }) {
  const { zona: z, res, sims, cur, sim, hh } = rios;
  const r = res[z.id], s = sims[z.id];
  const [tab, setTab] = useState('riesgo');
  const [oscuro, cambiarTema] = useTema();
  const [toast, setToast] = useState(null);
  const primera = useRef(true);
  const toque = useRef(null);

  // aviso flotante al activar o terminar el simulacro
  useEffect(() => {
    if (primera.current) { primera.current = false; return; }
    setToast(sim
      ? { tipo: 'peligro', icon: 'siren', txt: 'Simulacro activado: tormenta convectiva en curso.' }
      : { tipo: 'ok', icon: 'check', txt: 'Simulacro finalizado: datos reales restaurados.' });
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [sim]);

  // deslizar a izquierda o derecha cambia de sección
  const inicio = e => { const t = e.touches[0]; toque.current = { x: t.clientX, y: t.clientY }; };
  const fin = e => {
    if (!toque.current) return;
    const t = e.changedTouches[0], dx = t.clientX - toque.current.x, dy = t.clientY - toque.current.y;
    toque.current = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const i = TABS.findIndex(q => q.id === tab), j = Math.min(TABS.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1)));
    setTab(TABS[j].id);
  };

  const otros = ZONES.filter(q => q.id !== z.id);
  const menores = otros.filter(q => res[q.id].p < r.p).length;
  const color = COLOR_HEX[r.lv];

  return (
    <div className="wr">
      <style>{CSS}</style>

      {/* ---------- portada ---------- */}
      <header className="wr-hero">
        <div className="wr-eyebrow"><Icono n="waves" s={16} /> Riesgo de desborde por comunidad</div>
        <h1 className="wr-h1">¿Qué tan expuesta está su comunidad?</h1>
        <p className="wr-lead">Elija un río para ver su probabilidad de desborde en las próximas 6 horas y cómo se compara con los demás.</p>
        <div className="wr-pills">
          <div className="wr-live"><span className="wr-dot" />{sim ? 'Simulacro activo' : rios.modo}</div>
          <SelectorTema oscuro={oscuro} cambiar={cambiarTema} />
        </div>
      </header>

      {/* ---------- aviso tipo "Not a real-time alert" ---------- */}
      <aside className="wr-callout" role="note">
        <Icono n="info" s={20} />
        <p>Pronóstico basado en lluvia y suelo. Complementa, no reemplaza, los avisos oficiales de la SNGR. Emergencias: <a href="tel:911">911</a>.</p>
      </aside>

      {/* ---------- selector de comunidad ---------- */}
      <nav className="wr-zonas" aria-label="Elegir río">
        {ZONES.map(q => (
          <button key={q.id} className="wr-zona" aria-pressed={q.id === z.id} onClick={() => rios.setZone(q.id)}>
            <i style={{ background: COLOR_HEX[res[q.id].lv] }} />
            <span>{q.name.replace('Río ', '')}</span>
            <small>{pct(res[q.id].p)} %</small>
          </button>
        ))}
      </nav>

      {/* ---------- resumen ---------- */}
      <section className="wr-card wr-resumen" style={{ '--c': color }} aria-live="polite">
        <div className="wr-top">
          <span className="wr-badge">{LV[r.lv].toUpperCase()}</span>
          <span className="wr-muted">Prob. 6 h: <b>{pct(r.p)} %</b></span>
        </div>
        <h2 className="wr-h2">{z.name}</h2>
        <p className="wr-sector"><Icono n="pin" s={16} /> {z.sector}</p>
        <p className="wr-desc">{DESC[r.lv]}</p>

        <div className="wr-rank">
          <p className="wr-rank-txt">
            Probabilidad de desborde <b>mayor que {menores} de {otros.length}</b> ríos monitoreados en Santo Domingo.
          </p>
          <Rampa valor={r.p} marcas={otros.map(q => ({ id: q.id, p: res[q.id].p }))} />
          <div className="wr-ramp-lbl"><span>Bajo</span><span>Moderado</span><span>Alto</span><span>Muy alto</span></div>
        </div>
      </section>

      {/* ---------- pestañas de sección ---------- */}
      <div className="wr-tabs" role="tablist" aria-label="Secciones del río">
        {TABS.map(t => (
          <button key={t.id} role="tab" id={'wr-t-' + t.id} aria-selected={tab === t.id} aria-controls={'wr-p-' + t.id}
            className="wr-tab" onClick={() => setTab(t.id)}>
            <Icono n={t.icon} s={18} />{t.txt}
          </button>
        ))}
      </div>

      <div className="wr-panel" role="tabpanel" id={'wr-p-' + tab} aria-labelledby={'wr-t-' + tab}
        onTouchStart={inicio} onTouchEnd={fin}>
        {tab === 'riesgo' && <PanelRiesgo z={z} r={r} s={s} cur={cur} res={res} setZone={rios.setZone} />}
        {tab === 'nivel' && <PanelNivel z={z} r={r} s={s} cur={cur} hh={hh} />}
        {tab === 'factores' && <PanelFactores r={r} />}
        {tab === 'accion' && <PanelAccion z={z} r={r} hh={hh} cur={cur} />}
        <p className="wr-hint">Deslice a los lados para cambiar de sección</p>
      </div>

      <TarjetaSimulacro rios={rios} />

      {toast && (
        <div className={'wr-toast wr-' + toast.tipo} role="status">
          <Icono n={toast.icon} s={20} /><span>{toast.txt}</span>
          <button className="wr-x" aria-label="Cerrar aviso" onClick={() => setToast(null)}><Icono n="x" s={18} /></button>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- barra comparativa */
function Rampa({ valor, marcas }) {
  return (
    <div className="wr-ramp" role="img" aria-label={`Probabilidad ${pct(valor)} % en una escala de 0 a 100`}>
      {marcas.map(m => <i key={m.id} className="wr-tick" style={{ left: pct(m.p) + '%' }} />)}
      <span className="wr-pin" style={{ left: `clamp(13px, ${pct(valor)}%, calc(100% - 13px))`, '--tx': valor < .1 ? '-20%' : valor > .9 ? '-80%' : '-50%' }}><b>{pct(valor)} %</b></span>
    </div>
  );
}

/* ---------------------------------------------------------------- paneles */
function Dato({ icon, valor, txt }) {
  return (
    <div className="wr-dato">
      <Icono n={icon} s={18} />
      <b>{valor}</b>
      <span>{txt}</span>
    </div>
  );
}

function PanelRiesgo({ z, r, s, cur, res, setZone }) {
  const orden = [...ZONES].sort((a, b) => res[b.id].p - res[a.id].p);
  return (
    <>
      <div className="wr-grid">
        <Dato icon="waves" valor={`${fmt(r.nivel)} m`} txt="Nivel ahora" />
        <Dato icon="gauge" valor={`${pct(r.p)} %`} txt="Prob. desborde 6 h" />
        <Dato icon="clock" valor={r.now === 3 ? 'Desbordado' : r.lv > 0 && r.tr3 != null ? `${r.tr3} h` : 'Sin alerta'} txt="Anticipación" />
        <Dato icon="droplets" valor={`${fmt(s.rain[cur], 1)} mm/h`} txt="Lluvia ahora" />
      </div>
      <h3 className="wr-h3">Comparar con otros ríos</h3>
      <ul className="wr-lista">
        {orden.map(q => {
          const rq = res[q.id];
          return (
            <li key={q.id}>
              <button className="wr-fila" aria-current={q.id === z.id || undefined} onClick={() => setZone(q.id)}>
                <span className="wr-fila-n">{q.name.replace('Río ', '')}</span>
                <span className="wr-bar"><i style={{ width: Math.max(2, pct(rq.p)) + '%', background: COLOR_HEX[rq.lv] }} /></span>
                <span className="wr-fila-v">{pct(rq.p)} %</span>
                <Icono n="chevron" s={16} />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function PanelNivel({ z, r, s, cur, hh }) {
  const top = Math.max(z.th[2] * 1.25, ...s.stage) * 1.02;
  const w = v => Math.min(100, (v / top) * 100) + '%';
  // las etiquetas se alinean hacia adentro cerca de los bordes para no salirse de la pantalla
  const tx = v => ({ '--tx': v / top < .2 ? '-10%' : v / top > .8 ? '-90%' : '-50%' });
  return (
    <>
      <h3 className="wr-h3">Nivel frente a los umbrales</h3>
      <div className="wr-nivel">
        <div className="wr-seg">
          <i style={{ width: w(z.th[0]), background: COLOR_HEX[0] }} />
          <i style={{ width: `calc(${w(z.th[1])} - ${w(z.th[0])})`, background: COLOR_HEX[1] }} />
          <i style={{ width: `calc(${w(z.th[2])} - ${w(z.th[1])})`, background: COLOR_HEX[2] }} />
          <i style={{ flex: 1, background: COLOR_HEX[3] }} />
        </div>
        <span className="wr-mk wr-mk-now" style={{ left: w(r.nivel), ...tx(r.nivel) }}><b>Ahora {fmt(r.nivel)} m</b></span>
        <span className="wr-mk wr-mk-max" style={{ left: w(r.hmax), ...tx(r.hmax) }}><b>Máx. 6 h {fmt(r.hmax)} m</b></span>
      </div>
      <ul className="wr-umbrales">
        {z.th.map((t, i) => (
          <li key={i}><i style={{ background: COLOR_HEX[i + 1] }} />{LV[i + 1]}<b>{fmt(t)} m</b></li>
        ))}
      </ul>
      <h3 className="wr-h3">Últimas 24 h y próximas 12 h</h3>
      <Grafica z={z} s={s} cur={cur} hh={hh} top={top} />
      <p className="wr-note">Línea continua: nivel estimado. Línea punteada: pronóstico. Barras: lluvia por hora.</p>
    </>
  );
}

function Grafica({ z, s, cur, hh, top }) {
  const W = 340, H = 180, m = { l: 30, r: 8, t: 34, b: 20 };
  const x = i => m.l + (W - m.l - m.r) * i / (N - 1);
  const y = h => H - m.b - (H - m.t - m.b) * h / top;
  const rmax = Math.max(20, ...s.rain), bw = Math.max(2, (W - m.l - m.r) / N - 2);
  const linea = (a, b) => s.stage.slice(a, b + 1).map((h, k) => `${k ? 'L' : 'M'}${x(a + k).toFixed(1)},${y(h).toFixed(1)}`).join(' ');
  const horas = []; for (let i = 0; i < N; i += 9) horas.push(i);
  const metros = []; for (let v = 0; v <= top; v += 1) metros.push(v);
  return (
    <svg className="wr-graf" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Nivel del río observado y pronosticado, con lluvia por hora">
      {metros.map(v => (
        <g key={v}>
          <line x1={m.l} x2={W - m.r} y1={y(v)} y2={y(v)} className="wr-g-grid" />
          <text x={m.l - 4} y={y(v) + 3} textAnchor="end">{v} m</text>
        </g>
      ))}
      {s.rain.map((v, i) => (
        <rect key={i} x={x(i) - bw / 2} y={4} width={bw} height={Math.max(0, (m.t - 10) * v / rmax)} className="wr-g-rain" opacity={i > cur ? .45 : .9} />
      ))}
      {z.th.map((t, i) => <line key={i} x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke={COLOR_HEX[i + 1]} strokeWidth="1.5" strokeDasharray="4 3" />)}
      <rect x={x(cur)} y={m.t} width={x(N - 1) - x(cur)} height={H - m.t - m.b} className="wr-g-fut" />
      <path d={linea(0, cur)} className="wr-g-line" />
      <path d={linea(cur, N - 1)} className="wr-g-line" strokeDasharray="6 4" />
      <line x1={x(cur)} x2={x(cur)} y1={m.t} y2={H - m.b} className="wr-g-now" />
      <text x={x(cur) - 4} y={m.t + 10} textAnchor="end">Ahora</text>
      {horas.map(i => <text key={i} x={x(i)} y={H - 5} textAnchor={i === 0 ? 'start' : i === N - 1 ? 'end' : 'middle'}>{hh(i)}</text>)}
    </svg>
  );
}

function PanelFactores({ r }) {
  const items = Object.entries(r.f), mx = Math.max(1, ...items.map(([, v]) => Math.abs(v)));
  return (
    <>
      <h3 className="wr-h3">Qué empuja la probabilidad</h3>
      <p className="wr-note">Cada factor sube (derecha) o baja (izquierda) el riesgo calculado por el modelo.</p>
      <ul className="wr-fact">
        {items.map(([k, v]) => (
          <li key={k}>
            <span className="wr-fact-n">{k}</span>
            <span className="wr-fact-t">
              <i style={v >= 0
                ? { left: '50%', width: (Math.abs(v) / mx) * 50 + '%', background: COLOR_HEX[3] }
                : { right: '50%', width: (Math.abs(v) / mx) * 50 + '%', background: COLOR_HEX[0] }} />
            </span>
            <em>{v >= 0 ? '+' : '−'}{fmt(Math.abs(v), 1)}</em>
          </li>
        ))}
      </ul>
      <div className="wr-grid wr-grid-2">
        <Dato icon="droplets" valor={`${fmt(r.p6, 1)} mm`} txt="Lluvia últimas 6 h" />
        <Dato icon="trend" valor={`${fmt(r.caudal, 1)} m³/s`} txt="Caudal estimado" />
      </div>
    </>
  );
}

function PanelAccion({ z, r, hh, cur }) {
  return (
    <>
      <div className="wr-accion" style={{ '--c': COLOR_HEX[r.lv] }}>
        <Icono n={r.lv >= 2 ? 'alert' : 'shield'} s={24} />
        <div>
          <b>{r.lv ? `Alerta ${LV[r.lv]}` : 'Nivel normal'}</b>
          <p>{ACT[r.lv]}</p>
          {r.lv === 3 && r.now < 3 && r.tr3 != null && <p>Desborde previsto cerca de las {hh(cur + r.tr3)}.</p>}
        </div>
      </div>
      <ul className="wr-pasos">
        <li><Icono n="pin" s={20} /><div><b>Punto seguro</b><span>{z.safe}</span></div></li>
        <li><Icono n="users" s={20} /><div><b>Población del sector</b><span>{z.pop.toLocaleString('es-EC')} habitantes</span></div></li>
        <li><Icono n="shield" s={20} /><div><b>Mochila de emergencia</b><span>Documentos, agua, medicinas, linterna y cargador.</span></div></li>
      </ul>
      <a className="wr-cta" href="tel:911"><Icono n="phone" s={20} /> Llamar al 911</a>
    </>
  );
}

/* ---------------------------------------------------------------- simulacro */
function TarjetaSimulacro({ rios }) {
  const play = () => { if (rios.alternarPlay()) prepararAudio(); };
  return (
    <section className="wr-card wr-sim">
      <div className="wr-top">
        <h3 className="wr-h3 wr-m0">Simulacro de tormenta</h3>
        <label className="wr-switch">
          <input type="checkbox" checked={rios.sim} onChange={e => rios.setSim(e.target.checked)} />
          <span aria-hidden="true" /><em className="wr-sr">Activar simulacro</em>
        </label>
      </div>
      <p className="wr-note">Simula una tormenta para ver cómo se anticipa la alerta. Al apagarlo vuelven los datos reales.</p>
      {rios.sim && (
        <>
          <div className="wr-seg-btn" role="group" aria-label="Escenario">
            {PRESETS.map(([id, txt]) => (
              <button key={id} aria-pressed={rios.preset === id} onClick={() => rios.setPreset(id)}>{txt}</button>
            ))}
          </div>
          <label className="wr-rango">Intensidad máxima <output>{rios.I} mm/h</output>
            <input type="range" min="0" max="60" value={rios.I} onChange={e => rios.setI(+e.target.value)} />
          </label>
          <label className="wr-rango">Lluvia de las últimas 72 h <output>{rios.ant} mm</output>
            <input type="range" min="0" max="150" step="5" value={rios.ant} onChange={e => rios.setAnt(+e.target.value)} />
          </label>
          <div className="wr-play">
            <button className="wr-playbtn" onClick={play} aria-label={rios.playing ? 'Pausar' : 'Reproducir'}>
              <Icono n={rios.playing ? 'pause' : 'play'} s={22} />
            </button>
            <label className="wr-rango wr-grow">Hora <output>{rios.hh(rios.cur)}</output>
              <input type="range" min="1" max="30" value={rios.cur} onChange={e => rios.setCur(+e.target.value)} />
            </label>
          </div>
          <label className="wr-chk"><input type="checkbox" checked={rios.sonido} onChange={e => rios.setSonido(e.target.checked)} /> Sirena al pasar a roja</label>
          <label className="wr-chk"><input type="checkbox" checked={rios.enviarTg} onChange={e => rios.setEnviarTg(e.target.checked)} /> Enviar el simulacro al canal de Telegram</label>
        </>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- estilos */
const CSS = `
.wr{--wr-bg:light-dark(#f6f8f7,#0b1410);--wr-card:light-dark(#fff,#111d18);--wr-ink:light-dark(#102019,#e6efe9);--wr-mute:light-dark(#566a60,#9db1a6);
  --wr-line:light-dark(#dfe7e2,#22332b);--wr-hero:#0c2a1f;--wr-acc:#16b07a;--wr-soft:light-dark(#eaf3ee,#16251f);
  color:var(--wr-ink);margin:-12px -16px 0;padding-bottom:24px;background:var(--wr-bg);font-family:Barlow,system-ui,sans-serif}
.wr *{box-sizing:border-box}
.wr button{font-family:inherit;-webkit-tap-highlight-color:transparent}
.wr-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.wr-hero{background:radial-gradient(120% 90% at 100% 0,#1c5a3f 0,transparent 60%),linear-gradient(180deg,var(--wr-hero),#081c15);color:#fff;padding:28px 20px 36px}
.wr-eyebrow{display:inline-flex;gap:6px;align-items:center;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#7fe0b6}
.wr-h1{font:700 clamp(30px,8.5vw,44px)/1.02 "Barlow Condensed",Barlow,sans-serif;margin:10px 0 10px;letter-spacing:-.01em}
.wr-lead{margin:0;color:#c8ddd3;font-size:16px;line-height:1.45;max-width:36em}
.wr-pills{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.wr-tema{position:relative;display:inline-flex;align-items:center;gap:8px;margin:0;min-height:36px;padding:4px 6px 4px 12px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);font-size:13px;font-weight:600;color:#fff;cursor:pointer}
.wr-tema input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.wr-tema i{width:40px;height:24px;border-radius:12px;background:rgba(255,255,255,.25);position:relative;transition:background .2s}
.wr-tema i::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .2s}
.wr-tema input:checked~i{background:#16b07a}
.wr-tema input:checked~i::after{transform:translateX(16px)}
.wr-tema input:focus-visible~i{outline:3px solid #f07c1e;outline-offset:2px}
.wr-live{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);font-size:13px;font-weight:600}
.wr-dot{width:8px;height:8px;border-radius:50%;background:#2fe29b;box-shadow:0 0 0 0 rgba(47,226,155,.6);animation:wr-pulse 2s infinite}
@keyframes wr-pulse{70%{box-shadow:0 0 0 8px rgba(47,226,155,0)}100%{box-shadow:0 0 0 0 rgba(47,226,155,0)}}
.wr-callout{display:flex;gap:10px;align-items:flex-start;margin:-18px 16px 0;position:relative;background:var(--wr-card);border:1px solid var(--wr-line);border-left:4px solid #f2c230;border-radius:12px;padding:12px 14px;box-shadow:0 6px 20px rgba(0,0,0,.12)}
.wr-callout svg{flex:none;color:#d9a400;margin-top:1px}
.wr-callout p{margin:0;font-size:14px;line-height:1.4;color:var(--wr-mute)}
.wr-callout a{color:var(--wr-ink);font-weight:700}
.wr-zonas{display:flex;gap:8px;overflow-x:auto;padding:16px 16px 4px;scroll-snap-type:x mandatory;scroll-padding-inline:16px;scrollbar-width:none}
.wr-zonas::-webkit-scrollbar{display:none}
.wr .wr-zona{flex:none;scroll-snap-align:start;display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:8px;align-items:center;text-align:left;
  min-height:56px;padding:8px 14px;border-radius:14px;border:1px solid var(--wr-line);background:var(--wr-card);color:var(--wr-ink)}
.wr .wr-zona i{grid-row:1/3;width:12px;height:12px;border-radius:50%}
.wr .wr-zona span{font-weight:700;font-size:15px;line-height:1.1}
.wr .wr-zona small{font-size:12px;color:var(--wr-mute)}
.wr .wr-zona[aria-pressed=true]{background:var(--wr-ink);color:var(--wr-bg);border-color:var(--wr-ink)}
.wr .wr-zona[aria-pressed=true] small{color:inherit;opacity:.75}
.wr-card{background:var(--wr-card);border:1px solid var(--wr-line);border-radius:18px;padding:18px 16px;margin:12px 16px 0}
.wr-resumen{border-top:6px solid var(--c)}
.wr-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
.wr-badge{font:800 12px/1 Barlow,sans-serif;letter-spacing:.08em;padding:6px 10px;border-radius:8px;color:#fff;background:var(--c)}
.wr-muted{font-size:14px;color:var(--wr-mute)}.wr-muted b{color:var(--wr-ink)}
.wr .wr-h2{font:700 30px/1.05 "Barlow Condensed",Barlow,sans-serif;margin:14px 0 4px}
.wr-sector{display:flex;gap:6px;align-items:center;margin:0;color:var(--wr-mute);font-size:15px}
.wr-desc{margin:12px 0 0;font-size:16px;line-height:1.45}
.wr-rank{margin-top:16px;padding-top:16px;border-top:1px solid var(--wr-line)}
.wr-rank-txt{margin:0 0 30px;font-size:15px;line-height:1.4}
.wr-ramp{position:relative;height:14px;border-radius:7px;background:linear-gradient(90deg,#2e9e5b 0 50%,#f2c230 50% 70%,#f07c1e 70% 85%,#d8312a 85%)}
.wr-tick{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--wr-ink);opacity:.35;border-radius:1px}
.wr-pin{position:absolute;top:-6px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:var(--wr-card);border:4px solid var(--wr-ink);transition:left .5s cubic-bezier(.2,.8,.2,1)}
.wr-pin b{position:absolute;bottom:28px;left:50%;transform:translateX(var(--tx,-50%));white-space:nowrap;font:700 13px/1 Barlow,sans-serif;background:var(--wr-ink);color:var(--wr-card);padding:4px 7px;border-radius:6px}
.wr-ramp-lbl{display:flex;justify-content:space-between;margin-top:8px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--wr-mute)}
.wr-tabs{position:sticky;top:var(--wr-sticky,56px);z-index:5;display:flex;gap:4px;margin:16px 16px 0;padding:4px;border-radius:14px;background:var(--wr-soft);border:1px solid var(--wr-line);overflow-x:auto;scrollbar-width:none}
.wr .wr-tab{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:52px;padding:6px 8px;border:0;border-radius:10px;background:transparent;color:var(--wr-mute);font-size:13px;font-weight:700}
.wr .wr-tab[aria-selected=true]{background:var(--wr-card);color:var(--wr-ink);box-shadow:0 1px 4px rgba(0,0,0,.12)}
.wr-panel{margin:0 16px;padding:16px 2px 0;touch-action:pan-y;animation:wr-in .25s ease}
@keyframes wr-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.wr-hint{text-align:center;font-size:12px;color:var(--wr-mute);margin:16px 0 0}
.wr .wr-h3{font:700 20px/1.1 "Barlow Condensed",Barlow,sans-serif;margin:18px 0 10px}
.wr .wr-m0{margin:0}
.wr-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.wr-grid-2{margin-top:16px}
.wr-dato{background:var(--wr-card);border:1px solid var(--wr-line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:2px}
.wr-dato svg{color:var(--wr-acc);margin-bottom:4px}
.wr-dato b{font:700 24px/1.1 "Barlow Condensed",Barlow,sans-serif;white-space:nowrap}
.wr-dato span{font-size:13px;color:var(--wr-mute)}
.wr-lista{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.wr .wr-fila{width:100%;display:grid;grid-template-columns:4.6em 1fr 3em 16px;gap:10px;align-items:center;min-height:48px;padding:8px 12px;border-radius:12px;border:1px solid var(--wr-line);background:var(--wr-card);color:var(--wr-ink);text-align:left}
.wr .wr-fila[aria-current=true]{border:2px solid var(--wr-ink)}
.wr-fila-n{font-weight:700}
.wr-fila-v{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
.wr-fila svg{color:var(--wr-mute)}
.wr-bar{height:10px;border-radius:5px;background:var(--wr-soft);overflow:hidden}
.wr-bar i{display:block;height:100%;border-radius:5px;transition:width .5s}
.wr-nivel{position:relative;padding:34px 0 44px}
.wr-seg{display:flex;height:16px;border-radius:8px;overflow:hidden}
.wr-seg i{display:block;height:100%}
.wr-mk{position:absolute;width:3px;margin-left:-1.5px;background:var(--wr-ink);transition:left .5s}
.wr-mk b{position:absolute;left:50%;transform:translateX(var(--tx,-50%));white-space:nowrap;font-size:12px;font-weight:700;padding:3px 6px;border-radius:6px}
.wr-mk-now{top:26px;height:32px}.wr-mk-now b{bottom:100%;margin-bottom:2px;background:var(--wr-ink);color:var(--wr-card)}
.wr-mk-max{top:34px;height:32px;opacity:.7;background:repeating-linear-gradient(var(--wr-ink) 0 3px,transparent 3px 6px)}.wr-mk-max b{top:100%;margin-top:2px;border:1px solid var(--wr-line);background:var(--wr-card)}
.wr-umbrales{list-style:none;margin:6px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.wr-umbrales li{display:flex;flex-direction:column;gap:2px;font-size:13px;color:var(--wr-mute);border:1px solid var(--wr-line);border-radius:12px;padding:8px 10px;background:var(--wr-card)}
.wr-umbrales i{width:24px;height:4px;border-radius:2px}
.wr-umbrales b{color:var(--wr-ink);font:700 20px/1 "Barlow Condensed",sans-serif}
.wr-graf{width:100%;height:auto;display:block;background:var(--wr-card);border:1px solid var(--wr-line);border-radius:14px}
.wr-graf text{font:10px Barlow,sans-serif;fill:var(--wr-mute);stroke:none}
.wr-g-grid{stroke:var(--wr-line)}.wr-g-rain{fill:#5d8fa8}.wr-g-fut{fill:var(--wr-ink);opacity:.05}
.wr-g-line{fill:none;stroke:var(--wr-ink);stroke-width:2.5;stroke-linejoin:round}.wr-g-now{stroke:var(--wr-ink)}
.wr-note{font-size:14px;color:var(--wr-mute);margin:8px 0 0;line-height:1.4}
.wr-fact{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:12px}
.wr-fact li{display:grid;grid-template-columns:1fr 3.2em;grid-template-areas:"n v" "t t";gap:4px 8px;align-items:center}
.wr-fact-n{grid-area:n;font-weight:600;font-size:15px}
.wr-fact em{grid-area:v;font-style:normal;text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
.wr-fact-t{grid-area:t;position:relative;height:10px;border-radius:5px;background:var(--wr-soft)}
.wr-fact-t::after{content:"";position:absolute;left:50%;top:-3px;bottom:-3px;width:2px;background:var(--wr-mute)}
.wr-fact-t i{position:absolute;top:0;bottom:0;border-radius:5px}
.wr-accion{display:flex;gap:12px;padding:16px;border-radius:16px;background:color-mix(in srgb,var(--c) 14%,var(--wr-card));border:1px solid color-mix(in srgb,var(--c) 45%,transparent)}
.wr-accion svg{flex:none;color:var(--c)}
.wr-accion b{font:700 22px/1.1 "Barlow Condensed",sans-serif}
.wr-accion p{margin:4px 0 0;font-size:15px;line-height:1.4}
.wr-pasos{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px}
.wr-pasos li{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:14px;border:1px solid var(--wr-line);background:var(--wr-card)}
.wr-pasos svg{flex:none;color:var(--wr-acc);margin-top:2px}
.wr-pasos b{display:block}.wr-pasos span{font-size:14px;color:var(--wr-mute)}
.wr-cta{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:14px;min-height:56px;border-radius:14px;background:#d8312a;color:#fff;font-weight:700;font-size:18px;text-decoration:none}
.wr-switch{position:relative;display:inline-flex;margin:0;cursor:pointer}
.wr-switch input{position:absolute;opacity:0;width:52px;height:32px;margin:0}
.wr-switch span{width:52px;height:32px;border-radius:16px;background:var(--wr-line);position:relative;transition:background .2s}
.wr-switch span::after{content:"";position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
.wr-switch input:checked+span{background:var(--wr-acc)}
.wr-switch input:checked+span::after{transform:translateX(20px)}
.wr-switch input:focus-visible+span{outline:3px solid #f07c1e;outline-offset:2px}
.wr-seg-btn{display:flex;gap:4px;margin-top:12px;padding:4px;border-radius:12px;background:var(--wr-soft)}
.wr .wr-seg-btn button{flex:1;min-height:44px;padding:6px;border:0;border-radius:9px;background:transparent;color:var(--wr-mute);font-size:14px;font-weight:700}
.wr .wr-seg-btn button[aria-pressed=true]{background:var(--wr-card);color:var(--wr-ink);box-shadow:0 1px 4px rgba(0,0,0,.12)}
.wr-rango{display:block;margin-top:14px;font-weight:600;font-size:15px}
.wr-rango output{float:right;font-weight:500;color:var(--wr-mute)}
.wr-rango input{width:100%;height:32px;accent-color:var(--wr-acc)}
.wr-play{display:flex;gap:12px;align-items:flex-end}
.wr-grow{flex:1}
.wr .wr-playbtn{flex:none;width:56px;height:56px;border-radius:50%;border:0;background:var(--wr-acc);color:#fff;padding:0}
.wr-chk{display:flex;gap:10px;align-items:center;margin-top:12px;font-weight:500;min-height:32px}
.wr-chk input{width:20px;height:20px;accent-color:var(--wr-acc)}
.wr-toast{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:1100;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:14px 12px 14px 16px;border-radius:14px;color:#fff;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.3);animation:wr-in .25s ease}
.wr-toast span{flex:1}
.wr-peligro{background:#d8312a}.wr-ok{background:#123326;border:1px solid #1f5a40}.wr-ok svg:first-child{color:#2fe29b}
.wr .wr-x{flex:none;min-height:36px;width:36px;padding:0;border:0;border-radius:8px;background:transparent;color:inherit;opacity:.8}
@media (min-width:600px){.wr-grid{grid-template-columns:repeat(4,1fr)}.wr-grid-2{grid-template-columns:1fr 1fr}.wr-hero{padding:40px 28px 48px}}
@media (prefers-reduced-motion:reduce){.wr *{animation:none!important;transition:none!important}}
`;
