// Pestaña "Ríos" rediseñada para celular, con el lenguaje visual editorial de wildfirerisk.org:
// portada con imagen a todo el ancho y título encima, texto introductorio con enlaces, aviso en caja arena,
// resumen con barra comparativa, secciones en barra oscura (deslizables con el dedo), suscripción, fuentes y pie.
// Uso en src/App.jsx:  import VistaRiesgo from './rios/VistaRiesgo.jsx';
//                      <VistaRiesgo rios={rios} />   (en lugar de <VistaRios rios={rios} />)
// Archivo autocontenido: estilos propios (prefijo .wr) e iconos SVG en línea con trazos de Lucide.
import { useEffect, useRef, useState } from 'react';
import { ZONES, LV, ACT, horaGuayaquil } from '../model/model.js';
import { fmt, COLOR_HEX, store } from '../comun/util.js';
import { prepararAudio } from '../alertas/sirena.js';
import RioSvg from './RioSvg.jsx';
import Grafico from './Grafico.jsx';

// Línea de caudal GloFAS (la misma que mostraba la vista anterior)
function textoGlofas(rios) {
  if (rios.sim) return 'Simulacro activo: lluvia y suelo vienen de los controles de abajo.';
  const gl = rios.live?.glofas?.[rios.zone];
  if (!gl) return '';
  const i = gl.t.indexOf(horaGuayaquil().slice(0, 10));
  const q = gl.q[i >= 0 ? i : 7], mx = Math.max(...gl.mx.filter(v => v != null));
  return `Caudal GloFAS (diario, celda de 5 km, referencial): ${fmt(q ?? 0, 1)} m³/s hoy; máximo previsto en 7 días ${fmt(mx, 1)} m³/s.`;
}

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
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', oscuro ? '#121a16' : '#ffffff'));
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

      {/* ---------- portada con imagen a todo el ancho ---------- */}
      <header className="wr-hero">
        <Paisaje />
        <div className="wr-hero-top">
          {sim ? <div className="wr-live"><span className="wr-dot" />Simulacro activo</div> : <span />}
          <SelectorTema oscuro={oscuro} cambiar={cambiarTema} />
        </div>
        <div className="wr-hero-txt">
          <p className="wr-eyebrow">Santo Domingo de los Tsáchilas</p>
          <h1 className="wr-h1">Riesgo de desborde en su comunidad</h1>
        </div>
      </header>

      {/* ---------- introducción ---------- */}
      <div className="wr-body">
        <p className="wr-intro">
          RíoAlerta SD ayuda a los barrios ribereños a <a href="#wr-resumen">entender</a>, <a href="#wr-secciones">explorar</a> y <a href="#wr-que-hacer">reducir</a> su
          riesgo de inundación. Combina la lluvia de Open-Meteo, el caudal de GloFAS y la humedad del suelo para estimar la probabilidad
          de desborde de cinco ríos en las próximas 6 horas.
        </p>

        <aside className="wr-callout" role="note">
          <p className="wr-callout-t"><Icono n="info" s={18} /> No es un aviso oficial</p>
          <p>Es un pronóstico que complementa, no reemplaza, los avisos de la Secretaría de Gestión de Riesgos. En una emergencia llame al <a href="tel:911">911</a>.</p>
        </aside>

        {/* ---------- estado general de todos los ríos ---------- */}
        <div className="wr-estado" style={{ '--c': COLOR_HEX[res[rios.peor.id].lv] }} role="status">
          <b>{res[rios.peor.id].lv ? `Alerta ${LV[res[rios.peor.id].lv]} · ${rios.peor.name}` : 'Todos los ríos en normal'}</b>
          <span>{res[rios.peor.id].lv
            ? `${rios.peor.sector}. ${res[rios.peor.id].anticipada && res[rios.peor.id].tr3 != null ? `Desborde previsto en ${res[rios.peor.id].tr3} h.` : ACT[res[rios.peor.id].lv]}`
            : `Pronóstico a 6 h sin riesgo de desborde${sim ? ' (simulacro)' : ''}.`}</span>
        </div>

        {/* ---------- explorar ---------- */}
        <h2 className="wr-h2" id="wr-resumen">Explore su río</h2>
        <nav className="wr-zonas" aria-label="Elegir río">
          {ZONES.map(q => (
            <button key={q.id} className="wr-zona" aria-pressed={q.id === z.id} onClick={() => rios.setZone(q.id)}>
              <i style={{ background: COLOR_HEX[res[q.id].lv] }} />{q.name.replace('Río ', '')}
            </button>
          ))}
        </nav>

        <section className="wr-resumen" style={{ '--c': color }} aria-live="polite">
          <div className="wr-res-head">
            <div>
              <h3 className="wr-res-name">{z.name}</h3>
              <p className="wr-sector"><Icono n="pin" s={15} /> {z.sector}</p>
            </div>
            <span className="wr-badge" style={{ color: r.lv === 1 || r.lv === 2 ? '#1f1500' : '#fff' }}>{LV[r.lv]}</span>
          </div>
          <div className="wr-big">
            <b>{pct(r.p)}<small>%</small></b>
            <span>probabilidad de desborde<br />en las próximas 6 horas</span>
          </div>
          <p className="wr-desc">{DESC[r.lv]}</p>
          <div className="wr-rank">
            <p className="wr-rank-txt">
              Mayor que <b>{menores} de {otros.length}</b> ríos monitoreados en Santo Domingo.
            </p>
            <Rampa valor={r.p} marcas={otros.map(q => ({ id: q.id, p: res[q.id].p }))} />
            <div className="wr-ramp-lbl"><span>Bajo</span><span>Moderado</span><span>Alto</span><span>Muy alto</span></div>
          </div>
        </section>
      </div>

      {/* ---------- secciones ---------- */}
      <div className="wr-tabs" role="tablist" aria-label="Secciones del río" id="wr-secciones">
        {TABS.map(t => (
          <button key={t.id} role="tab" id={'wr-t-' + t.id} aria-selected={tab === t.id} aria-controls={'wr-p-' + t.id}
            className="wr-tab" onClick={() => setTab(t.id)}>
            {t.txt}
          </button>
        ))}
      </div>

      <div className="wr-panel" role="tabpanel" id={'wr-p-' + tab} aria-labelledby={'wr-t-' + tab}
        onTouchStart={inicio} onTouchEnd={fin}>
        {tab === 'riesgo' && <PanelRiesgo z={z} r={r} s={s} cur={cur} res={res} setZone={rios.setZone} hh={hh} glofas={textoGlofas(rios)} />}
        {tab === 'nivel' && <PanelNivel z={z} r={r} s={s} cur={cur} />}
        {tab === 'factores' && <PanelFactores r={r} />}
        {tab === 'accion' && <PanelAccion z={z} r={r} hh={hh} cur={cur} />}
        <p className="wr-hint">Deslice a los lados para cambiar de sección</p>
      </div>

      <div className="wr-body">
        {/* ---------- suscripción ---------- */}
        <aside className="wr-sub" id="wr-que-hacer">
          <p className="wr-sub-t">Reciba las alertas en su celular</p>
          <p>Únase al canal de Telegram y su teléfono sonará cuando un río entre en alerta.</p>
          <a className="wr-btn" href="#alertas">Suscribirse</a>
        </aside>

        <p className="wr-bold">Conozca cómo se calcula cada alerta en la sección <a href="#wr-secciones" onClick={() => setTab('factores')}>Factores</a>.</p>

        <TarjetaSimulacro rios={rios} />

        {/* ---------- fuentes ---------- */}
        <h2 className="wr-h2">Fuentes de datos</h2>
        <ul className="wr-fuentes">
          <li><b>Open-Meteo</b><span>Lluvia por hora</span></li>
          <li><b>GloFAS</b><span>Caudal, Copernicus</span></li>
          <li><b>INEC</b><span>Censo 2022</span></li>
          <li><b>OpenStreetMap</b><span>Cartografía</span></li>
        </ul>
      </div>

      {/* ---------- pie ---------- */}
      <footer className="wr-pie">
        <div className="wr-pie-marca"><Icono n="waves" s={26} /><span>RíoAlerta SD</span></div>
        <p>Alerta temprana de inundaciones con reportes ciudadanos para Santo Domingo de los Tsáchilas, Ecuador.</p>
        <p className="wr-pie-fino">Umbrales y zonas aproximados, pendientes de calibrar. Emergencias: <a href="tel:911">911</a>.</p>
      </footer>

      {toast && (
        <div className={'wr-toast wr-' + toast.tipo} role="status">
          <Icono n={toast.icon} s={20} /><span>{toast.txt}</span>
          <button className="wr-x" aria-label="Cerrar aviso" onClick={() => setToast(null)}><Icono n="x" s={18} /></button>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- portada: paisaje vectorial */
// Ilustración de un valle con río (estilo fotográfico atenuado); no usa imágenes externas.
function Paisaje() {
  return (
    <svg className="wr-paisaje" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="wrCielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f7280" /><stop offset=".55" stopColor="#a9a48f" /><stop offset="1" stopColor="#d7c3a0" />
        </linearGradient>
        <linearGradient id="wrRio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9d2bd" /><stop offset="1" stopColor="#8a9a9c" />
        </linearGradient>
        <linearGradient id="wrSombra" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".72" />
        </linearGradient>
        <linearGradient id="wrNiebla" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9e1cf" stopOpacity="0" /><stop offset=".5" stopColor="#e9e1cf" stopOpacity=".55" /><stop offset="1" stopColor="#e9e1cf" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#wrCielo)" />
      <circle cx="300" cy="118" r="26" fill="#f3e3bf" opacity=".75" />
      <path d="M0 150 L40 118 L78 136 L120 96 L168 132 L210 104 L252 128 L300 92 L344 124 L400 102 V300 H0Z" fill="#7b8580" opacity=".8" />
      <rect y="118" width="400" height="44" fill="url(#wrNiebla)" />
      <path d="M0 176 Q50 146 96 164 T190 154 T290 160 T400 146 V300 H0Z" fill="#55634f" />
      <path d="M0 200 Q60 176 120 192 T240 184 T400 178 V300 H0Z" fill="#3f4c38" />
      <path d="M170 300 C188 262 236 246 214 222 C200 206 232 196 262 190 L278 190 C252 198 236 208 250 224 C276 252 246 274 262 300Z" fill="url(#wrRio)" />
      <g fill="#2b3526">
        <path d="M0 230 Q40 214 90 226 T170 236 L176 300 H0Z" />
        <path d="M262 300 C258 270 290 240 330 236 Q370 232 400 222 V300Z" />
        {[12, 30, 50, 70, 92, 118, 300, 322, 346, 372, 392].map((x, i) => (
          <path key={i} d={`M${x} ${i < 6 ? 236 - (i % 3) * 6 : 240 - (i % 3) * 6} l9 -${26 + (i % 4) * 6} l9 ${26 + (i % 4) * 6}z`} />
        ))}
      </g>
      <rect width="400" height="300" fill="url(#wrSombra)" />
    </svg>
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

function PanelRiesgo({ z, r, s, cur, res, setZone, hh, glofas }) {
  const orden = [...ZONES].sort((a, b) => res[b.id].p - res[a.id].p);
  return (
    <>
      <div className="wr-grid">
        <Dato icon="waves" valor={`${fmt(r.nivel)} m`} txt="Nivel ahora" />
        <Dato icon="gauge" valor={`${pct(r.p)} %`} txt="Prob. desborde 6 h" />
        <Dato icon="clock" valor={r.now === 3 ? 'Desbordado' : r.lv > 0 && r.tr3 != null ? `${r.tr3} h` : 'Sin alerta'} txt="Anticipación" />
        <Dato icon="droplets" valor={`${fmt(s.rain[cur], 1)} mm/h`} txt="Lluvia ahora" />
      </div>
      <h3 className="wr-h3">Nivel observado y pronóstico</h3>
      <div className="fig chart wr-chart"><Grafico z={z} s={s} cur={cur} hh={hh} /></div>
      <p className="wr-note">Línea continua: nivel observado. Línea punteada: pronóstico. Barras: lluvia por hora. Líneas de color: umbrales de alerta amarilla, naranja y roja.</p>
      {glofas && <p className="wr-note wr-glofas">{glofas}</p>}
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

function PanelNivel({ z, r, s, cur }) {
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
      <h3 className="wr-h3">Corte del río</h3>
      <div className="fig river wr-river"><RioSvg z={z} s={s} cur={cur} /></div>
    </>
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
.wr{--wr-bg:light-dark(#ffffff,#121a16);--wr-sand:light-dark(#eef7f1,#1b2a22);--wr-card:light-dark(#ffffff,#18231d);
  --wr-ink:light-dark(#24332b,#e3eee7);--wr-mute:light-dark(#5f7268,#a3b8ac);--wr-line:light-dark(#e1ece5,#2a3a31);
  --wr-acc:light-dark(#3f8f63,#9fd8b4);--wr-acc-ink:light-dark(#ffffff,#10201a);--wr-mint:light-dark(#d4efdf,#2a4637);
  color:var(--wr-ink);margin:-12px -16px 0;background:var(--wr-bg);font-family:Barlow,system-ui,sans-serif}
.wr *{box-sizing:border-box}
.wr button{font-family:inherit;-webkit-tap-highlight-color:transparent}
.wr a{color:var(--wr-acc);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.wr-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

/* portada */
.wr-hero{position:relative;height:clamp(300px,82vw,440px);overflow:hidden;color:#fff;background:#3f4c38}
.wr-paisaje{position:absolute;inset:0;width:100%;height:100%}
.wr-hero-top{position:absolute;top:12px;left:16px;right:16px;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}
.wr-hero-txt{position:absolute;left:20px;right:20px;bottom:22px}
.wr-eyebrow{margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#dff3e6}
.wr .wr-h1{font:700 clamp(32px,9vw,48px)/1.02 "Barlow Condensed",Barlow,sans-serif;margin:0;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.35)}
.wr-live,.wr-tema{display:inline-flex;align-items:center;gap:8px;min-height:34px;padding:4px 12px;border-radius:3px;background:rgba(20,20,20,.45);
  -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.22);color:#fff;font-size:12px;font-weight:700;letter-spacing:.04em}
.wr-dot{width:8px;height:8px;border-radius:50%;background:#9fd08a;box-shadow:0 0 0 0 rgba(159,208,138,.6);animation:wr-pulse 2s infinite}
@keyframes wr-pulse{70%{box-shadow:0 0 0 8px rgba(159,208,138,0)}100%{box-shadow:0 0 0 0 rgba(159,208,138,0)}}
.wr-tema{position:relative;margin:0;padding-right:6px;cursor:pointer}
.wr-tema input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.wr-tema i{width:36px;height:20px;border-radius:10px;background:rgba(255,255,255,.3);position:relative;transition:background .2s}
.wr-tema i::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .2s}
.wr-tema input:checked~i{background:#7fcf9f}
.wr-tema input:checked~i::after{transform:translateX(16px)}
.wr-tema input:focus-visible~i{outline:3px solid #7fcf9f;outline-offset:2px}

/* cuerpo editorial */
.wr-body{padding:26px 20px 8px}
.wr-intro{margin:0 0 22px;font-size:17px;line-height:1.65}
.wr .wr-h2{font:700 28px/1.1 "Barlow Condensed",Barlow,sans-serif;margin:30px 0 14px;padding-bottom:6px;border-bottom:2px solid var(--wr-mint);display:inline-block}
.wr .wr-h3{font:700 20px/1.15 "Barlow Condensed",Barlow,sans-serif;margin:22px 0 12px}
.wr .wr-m0{margin:0}
.wr-callout{background:var(--wr-sand);border-left:3px solid var(--wr-acc);border-radius:0 6px 6px 0;padding:16px 18px;margin:0}
.wr-callout p{margin:0;font-size:15px;line-height:1.55;color:var(--wr-mute)}
.wr .wr-callout-t{display:flex;gap:8px;align-items:center;margin-bottom:6px;color:var(--wr-ink);font-weight:700;font-size:13px;letter-spacing:.1em;text-transform:uppercase}
.wr-callout-t svg{color:var(--wr-acc)}

/* estado general */
.wr-estado{display:flex;flex-direction:column;gap:2px;margin:22px 0 0;padding:14px 16px;border-left:3px solid var(--c);border-radius:0 6px 6px 0;background:var(--wr-sand)}
.wr-estado b{font:700 22px/1.15 "Barlow Condensed",sans-serif}
.wr-estado span{font-size:15px;color:var(--wr-mute)}
.wr-chart{border:1px solid var(--wr-line);background:var(--wr-card)}
.wr-river{border:1px solid var(--wr-line);margin-top:4px}
.wr-glofas{padding:10px 12px;background:var(--wr-sand);border-radius:6px}

/* selector de río */
.wr-zonas{display:flex;gap:0;overflow-x:auto;margin:0 -20px;padding:0 20px;border-bottom:1px solid var(--wr-line);scrollbar-width:none;scroll-snap-type:x mandatory;scroll-padding-inline:20px}
.wr-zonas::-webkit-scrollbar{display:none}
.wr .wr-zona{flex:none;scroll-snap-align:start;display:flex;gap:8px;align-items:center;min-height:50px;padding:8px 14px;border:0;border-radius:0;
  border-bottom:2px solid transparent;margin-bottom:-1px;background:transparent;color:var(--wr-mute);font-weight:700;font-size:15px;letter-spacing:.06em;text-transform:uppercase}
.wr .wr-zona i{width:10px;height:10px;border-radius:50%}
.wr .wr-zona[aria-pressed=true]{color:var(--wr-acc);border-bottom-color:var(--wr-acc);background:transparent}

/* resumen */
.wr-resumen{padding:22px 0 4px}
.wr-res-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.wr .wr-res-name{font:700 30px/1.05 "Barlow Condensed",Barlow,sans-serif;margin:0 0 6px}
.wr-sector{display:flex;gap:6px;align-items:center;margin:0;color:var(--wr-mute);font-size:15px}
.wr-badge{flex:none;font:800 12px/1 Barlow,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:7px 10px;border-radius:999px;color:#fff;background:var(--c)}
.wr-big{display:flex;align-items:flex-end;gap:14px;margin:20px 0 4px}
.wr-big b{font:700 76px/.85 "Barlow Condensed",Barlow,sans-serif;color:var(--wr-ink);padding-left:12px;border-left:3px solid var(--c)}
.wr-big small{font-size:34px;margin-left:2px}
.wr-big span{font-size:14px;line-height:1.35;color:var(--wr-mute);padding-bottom:4px;text-transform:uppercase;letter-spacing:.06em;font-weight:600}
.wr-desc{margin:14px 0 0;font-size:16px;line-height:1.6}
.wr-rank{margin-top:22px;padding:18px 16px 16px;background:var(--wr-sand);border-radius:6px}
.wr-rank-txt{margin:0 0 44px;font-size:15px;line-height:1.45}
.wr-ramp{position:relative;height:16px;background:linear-gradient(90deg,#6f9a5c 0 50%,#e0b33f 50% 70%,#d9731f 70% 85%,#a8261d 85%)}
.wr-tick{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:rgba(255,255,255,.75)}
.wr-pin{position:absolute;top:-12px;width:0;height:0;margin-left:-9px;border-left:9px solid transparent;border-right:9px solid transparent;border-top:12px solid var(--wr-ink);transition:left .5s cubic-bezier(.2,.8,.2,1)}
.wr-pin b{position:absolute;bottom:16px;left:0;transform:translateX(var(--tx,-50%));white-space:nowrap;font:700 13px/1 Barlow,sans-serif;background:var(--wr-ink);color:var(--wr-bg);padding:5px 8px;border-radius:2px}
.wr-ramp-lbl{display:flex;justify-content:space-between;margin-top:8px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--wr-mute)}

/* pestañas de sección (barra oscura como la navegación del sitio) */
.wr-tabs{position:sticky;top:var(--wr-sticky,56px);z-index:5;display:flex;margin:26px 0 0;background:var(--wr-bg);border-top:1px solid var(--wr-line);border-bottom:1px solid var(--wr-line);overflow-x:auto;scrollbar-width:none}
.wr .wr-tab{flex:1 0 auto;min-height:50px;padding:8px 12px;border:0;border-radius:0;border-bottom:2px solid transparent;background:transparent;color:var(--wr-mute);font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.wr .wr-tab[aria-selected=true]{color:var(--wr-acc);border-bottom-color:var(--wr-acc);background:var(--wr-sand)}
.wr-panel{padding:6px 20px 0;touch-action:pan-y;animation:wr-in .25s ease}
@keyframes wr-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.wr-hint{text-align:center;font-size:12px;color:var(--wr-mute);margin:18px 0 0;letter-spacing:.04em}

/* datos */
.wr-grid{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--wr-line);border-left:1px solid var(--wr-line);margin-top:18px}
.wr-grid-2{margin-top:20px}
.wr-dato{padding:14px;border-right:1px solid var(--wr-line);border-bottom:1px solid var(--wr-line);display:flex;flex-direction:column;gap:2px}
.wr-dato svg{color:var(--wr-acc);margin-bottom:6px}
.wr-dato b{font:700 28px/1 "Barlow Condensed",Barlow,sans-serif;white-space:nowrap}
.wr-dato span{font-size:12px;color:var(--wr-mute);text-transform:uppercase;letter-spacing:.06em;font-weight:600}
.wr-lista{list-style:none;margin:0;padding:0;border-top:1px solid var(--wr-line)}
.wr .wr-fila{width:100%;display:grid;grid-template-columns:4.8em 1fr 3em 16px;gap:10px;align-items:center;min-height:52px;padding:8px 2px;border:0;border-bottom:1px solid var(--wr-line);border-radius:0;background:transparent;color:var(--wr-ink);text-align:left}
.wr .wr-fila[aria-current=true]{background:var(--wr-sand);box-shadow:inset 3px 0 0 var(--wr-acc);padding-left:10px}
.wr-fila-n{font-weight:700;text-transform:uppercase;letter-spacing:.05em;font-size:14px}
.wr-fila-v{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
.wr-fila svg{color:var(--wr-mute)}
.wr-bar{height:10px;background:var(--wr-sand);overflow:hidden}
.wr-bar i{display:block;height:100%;transition:width .5s}

/* nivel */
.wr-nivel{position:relative;padding:36px 0 46px}
.wr-seg{display:flex;height:16px;overflow:hidden}
.wr-seg i{display:block;height:100%}
.wr-mk{position:absolute;width:3px;margin-left:-1.5px;background:var(--wr-ink);transition:left .5s}
.wr-mk b{position:absolute;left:50%;transform:translateX(var(--tx,-50%));white-space:nowrap;font-size:12px;font-weight:700;padding:4px 7px;border-radius:2px}
.wr-mk-now{top:28px;height:32px}.wr-mk-now b{bottom:100%;margin-bottom:2px;background:var(--wr-ink);color:var(--wr-bg)}
.wr-mk-max{top:36px;height:32px;opacity:.75;background:repeating-linear-gradient(var(--wr-ink) 0 3px,transparent 3px 6px)}.wr-mk-max b{top:100%;margin-top:2px;border:1px solid var(--wr-line);background:var(--wr-bg)}
.wr-umbrales{list-style:none;margin:4px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);border-left:1px solid var(--wr-line);border-top:1px solid var(--wr-line)}
.wr-umbrales li{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--wr-mute);border-right:1px solid var(--wr-line);border-bottom:1px solid var(--wr-line);padding:10px}
.wr-umbrales i{width:28px;height:4px}
.wr-umbrales b{color:var(--wr-ink);font:700 22px/1 "Barlow Condensed",sans-serif;letter-spacing:0}
.wr-note{font-size:14px;color:var(--wr-mute);margin:10px 0 0;line-height:1.5}

/* factores */
.wr-fact{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:14px}
.wr-fact li{display:grid;grid-template-columns:1fr 3.2em;grid-template-areas:"n v" "t t";gap:6px 8px;align-items:center}
.wr-fact-n{grid-area:n;font-weight:600;font-size:15px}
.wr-fact em{grid-area:v;font-style:normal;text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
.wr-fact-t{grid-area:t;position:relative;height:10px;background:var(--wr-sand)}
.wr-fact-t::after{content:"";position:absolute;left:50%;top:-4px;bottom:-4px;width:2px;background:var(--wr-mute)}
.wr-fact-t i{position:absolute;top:0;bottom:0}

/* qué hacer */
.wr-accion{display:flex;gap:12px;padding:18px;margin-top:18px;background:var(--wr-sand);border-left:3px solid var(--c);border-radius:0 6px 6px 0}
.wr-accion svg{flex:none;color:var(--c)}
.wr-accion b{font:700 24px/1.1 "Barlow Condensed",sans-serif}
.wr-accion p{margin:6px 0 0;font-size:15px;line-height:1.5}
.wr-pasos{list-style:none;margin:8px 0 0;padding:0}
.wr-pasos li{display:flex;gap:14px;align-items:flex-start;padding:14px 0;border-bottom:1px solid var(--wr-line)}
.wr-pasos svg{flex:none;color:var(--wr-acc);margin-top:2px}
.wr-pasos b{display:block;text-transform:uppercase;letter-spacing:.06em;font-size:13px}.wr-pasos span{font-size:15px;color:var(--wr-mute)}
.wr .wr-cta{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:18px;min-height:54px;border-radius:6px;background:#a8261d;color:#fff;font-weight:800;font-size:15px;letter-spacing:.12em;text-transform:uppercase;text-decoration:none}

/* suscripción y botones */
.wr-sub{margin:30px 0 0;padding:22px 20px;background:var(--wr-sand);border-radius:6px;text-align:center}
.wr .wr-sub-t{margin:0 0 6px;font:700 24px/1.1 "Barlow Condensed",sans-serif}
.wr-sub p{margin:0 0 16px;color:var(--wr-mute);font-size:15px;line-height:1.5}
.wr .wr-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 26px;border-radius:6px;background:var(--wr-acc);color:var(--wr-acc-ink);text-decoration:none;font-weight:800;font-size:14px;letter-spacing:.14em;text-transform:uppercase}
.wr-bold{font-weight:700;font-size:16px;margin:24px 0 0}

/* simulacro */
.wr-card{background:var(--wr-card);border:1px solid var(--wr-line);border-radius:6px;padding:18px 16px;margin:28px 0 0}
.wr-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
.wr-switch{position:relative;display:inline-flex;margin:0;cursor:pointer}
.wr-switch input{position:absolute;opacity:0;width:52px;height:30px;margin:0}
.wr-switch span{width:52px;height:30px;border-radius:15px;background:var(--wr-line);position:relative;transition:background .2s}
.wr-switch span::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
.wr-switch input:checked+span{background:var(--wr-acc)}
.wr-switch input:checked+span::after{transform:translateX(22px)}
.wr-switch input:focus-visible+span{outline:3px solid var(--wr-acc);outline-offset:2px}
.wr-seg-btn{display:flex;margin-top:14px;border:1px solid var(--wr-line);border-radius:6px;overflow:hidden}
.wr .wr-seg-btn button{flex:1;min-height:44px;padding:6px;border:0;border-radius:0;background:transparent;color:var(--wr-mute);font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.wr .wr-seg-btn button+button{border-left:1px solid var(--wr-line)}
.wr .wr-seg-btn button[aria-pressed=true]{background:var(--wr-mint);color:var(--wr-ink)}
.wr-rango{display:block;margin-top:16px;font-weight:600;font-size:15px}
.wr-rango output{float:right;font-weight:600;color:var(--wr-mute)}
.wr-rango input{width:100%;height:32px;accent-color:var(--wr-acc)}
.wr-play{display:flex;gap:12px;align-items:flex-end}
.wr-grow{flex:1}
.wr .wr-playbtn{flex:none;width:54px;height:54px;border-radius:50%;border:0;background:var(--wr-acc);color:var(--wr-acc-ink);padding:0}
.wr-chk{display:flex;gap:10px;align-items:center;margin-top:12px;font-weight:500;min-height:32px}
.wr-chk input{width:20px;height:20px;accent-color:var(--wr-acc)}

/* fuentes y pie */
.wr-fuentes{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--wr-line);border:1px solid var(--wr-line)}
.wr-fuentes li{background:var(--wr-bg);padding:18px 12px;text-align:center;display:flex;flex-direction:column;gap:2px}
.wr-fuentes b{font:700 20px/1.1 "Barlow Condensed",sans-serif;color:var(--wr-mute);filter:grayscale(1)}
.wr-fuentes span{font-size:12px;color:var(--wr-mute);text-transform:uppercase;letter-spacing:.06em}
.wr-pie{margin-top:34px;padding:28px 20px 30px;background:var(--wr-sand);border-top:1px solid var(--wr-line);color:var(--wr-mute);text-align:center}
.wr-pie-marca{display:inline-flex;align-items:center;gap:8px;color:var(--wr-acc);margin-bottom:10px}
.wr-pie-marca span{font:700 22px "Barlow Condensed",sans-serif;color:var(--wr-ink)}
.wr-pie p{margin:0 auto 8px;max-width:30em;font-size:14px;line-height:1.5}
.wr .wr-pie a{color:var(--wr-acc)}
.wr-pie-fino{font-size:12px!important;opacity:.85}

/* aviso flotante */
.wr-toast{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:1100;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:14px 12px 14px 16px;border-radius:8px;color:#fff;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.3);animation:wr-in .25s ease}
.wr-toast span{flex:1}
.wr-peligro{background:#a8261d}.wr-ok{background:var(--wr-mint);color:var(--wr-ink)}.wr-ok svg:first-child{color:var(--wr-acc)}
.wr .wr-x{flex:none;min-height:36px;width:36px;padding:0;border:0;border-radius:2px;background:transparent;color:inherit;opacity:.8}
@media (min-width:600px){.wr-grid{grid-template-columns:repeat(4,1fr)}.wr-grid-2{grid-template-columns:1fr 1fr}.wr-body{padding:32px 28px 8px}.wr-panel{padding:6px 28px 0}.wr-fuentes{grid-template-columns:repeat(4,1fr)}}
@media (prefers-reduced-motion:reduce){.wr *{animation:none!important;transition:none!important}}
/* estilo "Tarjetas redondeadas": fondo verde muy claro, todo en tarjetas blancas y controles tipo píldora */
.wr{--wr-bg:light-dark(#f1f5f2,#121a16);--wr-sand:light-dark(#e4eee7,#1b2a22);--wr-shadow:light-dark(0 6px 20px rgba(36,51,43,.07),0 6px 20px rgba(0,0,0,.35))}
.wr-hero{margin:12px 12px 0;border-radius:24px}
.wr-zonas{border:0;gap:8px;padding-top:4px;padding-bottom:4px}
.wr .wr-zona{border:1px solid var(--wr-line);border-radius:999px;min-height:42px;margin:0;background:var(--wr-card)}
.wr .wr-zona[aria-pressed=true]{background:var(--wr-acc);color:var(--wr-acc-ink);border-color:var(--wr-acc)}
.wr-resumen{background:var(--wr-card);border-radius:22px;padding:20px 18px;margin-top:16px;box-shadow:var(--wr-shadow)}
.wr-tabs{margin:22px 16px 0;border:0;background:var(--wr-sand);border-radius:14px;padding:4px;top:calc(var(--wr-sticky,56px) + 4px)}
.wr .wr-tab{border-radius:10px;border-bottom:0;min-height:44px}
.wr .wr-tab[aria-selected=true]{background:var(--wr-card);box-shadow:0 2px 6px rgba(0,0,0,.08)}
.wr-grid{border:0;gap:10px}
.wr-dato{border:0;background:var(--wr-card);border-radius:18px;box-shadow:var(--wr-shadow)}
.wr-chart,.wr-callout,.wr-estado,.wr-sub,.wr-card,.wr-accion{border-radius:20px;border:0;background:var(--wr-card);box-shadow:var(--wr-shadow)}
.wr-callout,.wr-estado,.wr-accion{box-shadow:var(--wr-shadow),inset 4px 0 0 var(--c,var(--wr-acc))}
.wr-river{border:0;border-radius:20px;box-shadow:var(--wr-shadow)}
.wr-lista{border:0;display:grid;gap:8px}
.wr .wr-fila{border:0;border-radius:16px;background:var(--wr-card);padding:8px 14px;box-shadow:var(--wr-shadow)}
.wr .wr-fila[aria-current=true]{box-shadow:var(--wr-shadow),inset 0 0 0 2px var(--wr-acc);padding-left:14px}
.wr-umbrales{border:0;gap:8px}.wr-umbrales li{border:0;border-radius:16px;background:var(--wr-card);box-shadow:var(--wr-shadow)}
.wr-pasos{display:grid;gap:8px}.wr-pasos li{border:0;border-radius:16px;background:var(--wr-card);padding:14px;box-shadow:var(--wr-shadow)}
.wr-fuentes{gap:8px;background:transparent;border:0}.wr-fuentes li{border-radius:16px;background:var(--wr-card);box-shadow:var(--wr-shadow)}
.wr-seg-btn{border-radius:12px;background:var(--wr-sand);border:0;padding:4px;gap:4px}
.wr .wr-seg-btn button{border-radius:9px}.wr .wr-seg-btn button+button{border-left:0}
.wr .wr-seg-btn button[aria-pressed=true]{background:var(--wr-card);box-shadow:0 2px 6px rgba(0,0,0,.08)}
.wr .wr-btn,.wr .wr-cta{border-radius:999px}
.wr-pie{margin:34px 12px 12px;border-radius:24px;border:0}
.wr-glofas{background:var(--wr-sand)}
`;
