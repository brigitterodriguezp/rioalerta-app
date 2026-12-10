// RíoAlerta SD · modelo hidrológico y de riesgo (compartido por la PWA y el Worker)
// Lluvia horaria -> escorrentía (Número de Curva SCS ajustado por humedad antecedente)
// -> hidrograma unitario triangular -> caudal -> nivel (curva de descarga) -> probabilidad (regresión logística)
// IMPORTANTE: solo el río Damas tiene umbrales basados en niveles reales reportados. En los demás ríos
// los umbrales son estimados (no hay API pública del INAMHI) y se ajustaron para que el simulacro
// "Tormenta extrema" escale amarilla -> naranja -> roja antes del desborde. Fuentes al lado de cada zona.
// th = [amarilla, naranja, roja] en metros; pop = habitantes del sector (INEC, Censo 2022, cuando existe el dato).

export const ZONES = [
  // Pove: atraviesa el centro de Santo Domingo. pop sin fuente oficial (valor del plan original).
  // Referencias de crecidas (no son lecturas de una estación): 8-may-2016, el agua subió a 3 m en Chigüilpe y Río Toachi
  // (SNGR, vía ReliefWeb); en El Vergel / Las Palmeras el río subió entre 3 y 4 m (Zaracay TV); 1-jun-2026, más de 5 m
  // de profundidad en la Coop. Las Playas (El Universo). Por eso la roja queda en 3,0 m; amarilla y naranja son estimadas.
  // Sector: la U. E. Marista Pío XII y el Mercado 29 de Diciembre están a menos de 400 m del punto (Google Maps).
  // lat/lon: cauce visible en la imagen satelital de Google Maps, junto a Parque Zaracay (revisado 10-dic-2026).
  // Punto seguro: Parque Zaracay, ~10 m sobre el cauce según la elevación de Open-Meteo (modelo de 90 m).
  { id: 'pove', name: 'Río Pove', sector: 'Centro: Pío XII, Mercado 29 de Diciembre', pop: 18500, lag: 2, area: 1.0, base: 0.5, c: 0.42, th: [1.8, 2.4, 3.0], lat: -0.2559, lon: -79.1683, vul: 0.9, safe: 'Parque Zaracay y Municipio (parte alta del centro)' },
  // Code: río urbano que nace en Santo Domingo; junto con el Pove, el Municipio lo priorizó para su recuperación
  // por contaminación con aguas servidas (El Universo 2017; El Comercio). Pasa por Los Pambiles (El Comercio), tiene un
  // brazo junto al asentamiento Laura Flores (El Diario) y se une al Pove antes de la comuna Chigüilpe.
  // lat/lon: quebrada boscosa junto a Los Pambiles / Urb. Portofino (satélite de Google Maps). Es el tramo más probable,
  // porque Google Maps no rotula el río; ~11 m más bajo que las calles del este (Open-Meteo). Antes estaba ~2 km al noreste.
  // Punto seguro: Colegio Nacional Eloy Alfaro, ~450 m al este y algo más alto que el cauce (~6 m, Open-Meteo).
  // pop sin fuente oficial (valor del plan original). Umbrales estimados, parecidos al Pove por ser río urbano.
  { id: 'code', name: 'Río Code', sector: 'Los Pambiles, Urb. Portofino', pop: 9200, lag: 2, area: 0.9, base: 0.5, c: 0.40, th: [1.7, 2.3, 2.9], lat: -0.2517, lon: -79.1903, vul: 0.8, safe: 'Colegio Nacional Eloy Alfaro (Av. Río Chila)' },
  // Baba: lat/lon = Malecón San Gabriel del Baba, a orillas del río (Google Maps). Antes estaba ~11 km al oeste.
  // Punto seguro: terreno al norte del malecón, ~30 m más alto que el río (elevación Open-Meteo).
  // pop = 771 hab. en la localidad San Gabriel del Baba (INEC, Censo 2022, vía citypopulation.de).
  // Desborde del 5-dic-2026: ~30 viviendas inundadas y 90 personas afectadas (Teleamazonas / ECU 911); sin dato de nivel.
  // Umbrales estimados; roja bajada de 3.8 a 3.6 m para que el simulacro pase por amarilla.
  { id: 'baba', name: 'Río Baba', sector: 'Comuna San Gabriel del Baba', pop: 771, lag: 5, area: 2.0, base: 0.8, c: 0.36, th: [2.4, 3.1, 3.6], lat: -0.3023, lon: -79.1531, vul: 0.75, safe: 'Zona alta al norte del malecón, por la vía de ingreso' },
  // Damas: lat/lon = río Damas en el centro de Alluriquín (búsqueda en Google Maps).
  // Punto seguro: Unidad Educativa Alluriquín, ~700 m al este y ~14 m más alta que el río (Google Maps + Open-Meteo).
  // pop = 8.607 hab. de la parroquia Alluriquín (INEC, Censo 2022). Umbrales con niveles reportados:
  //  - 3,0 m: nivel en el que "se encienden todas las alarmas", según el presidente del GAD parroquial (El Diario, 12-mar-2026).
  //  - 2,65 m: nivel del 8-mar-2026, sin daños graves pero "a punto de entrar en crisis" (El Diario) -> naranja.
  //  - Referencia: el 10-mar-2025 superó 2,8 m y rebasó el muro de contención (Teleamazonas).
  //  - Amarilla 2,0 m: estimada.
  { id: 'damas', name: 'Río Damas', sector: 'Alluriquín', pop: 8607, lag: 2, area: 1.2, base: 0.6, c: 0.40, th: [2.0, 2.65, 3.0], lat: -0.3230, lon: -78.9979, vul: 0.7, safe: 'Unidad Educativa Alluriquín' },
  // Toachi: lat/lon = cauce del Toachi al sur de Santa María del Toachi (satélite de Google Maps). Antes estaba ~24 km al noreste.
  // Punto seguro: U. E. Jaime del Hierro, ~10 m sobre el cauce (Open-Meteo, 90 m). Confirmar que no fue la escuela afectada el 28-oct-2026.
  // pop = 7.059 hab. de la parroquia Santa María del Toachi (INEC, Censo 2022); la población expuesta es menor.
  // Desborde del 28-oct-2026: 25 viviendas y una escuela afectadas en Santa María y Bimbe (El Comercio); sin dato de nivel.
  // Umbrales estimados; roja bajada de 4.6 a 4.5 m para que el simulacro pase por amarilla.
  { id: 'toachi', name: 'Río Toachi', sector: 'Santa María del Toachi, Bimbe', pop: 7059, lag: 4, area: 2.6, base: 1.1, c: 0.33, th: [3.0, 3.8, 4.5], lat: -0.6430, lon: -79.2301, vul: 0.65, safe: 'Unidad Educativa Jaime del Hierro (parte alta del pueblo)' }
];
export const N = 37;             // horas: 24 pasadas + ahora + 12 futuras
export const NOW = 24;           // índice de "ahora" con datos en vivo
export const LV = ['Normal', 'Amarilla', 'Naranja', 'Roja'];
export const ACT = [
  'Monitoreo normal.',
  'Vigilar cada 15 min y avisar a presidentes barriales.',
  'Preposicionar brigadas, abrir punto seguro y notificar a ECU 911.',
  'Evacuación preventiva, sirena comunitaria y coordinación con ECU 911 y Bomberos.'
];
export const PRESETS = { normal: { I: 4, w: 2, ant: 10 }, aguacero: { I: 22, w: 2, ant: 40 }, tormenta: { I: 42, w: 3, ant: 90 } };

export function storm(I, w, center = 20) {
  const r = [];
  for (let i = 0; i < N; i++) { const d = (i - center) / w; r.push(+(0.3 + I * Math.exp(-0.5 * d * d)).toFixed(2)); }
  return r;
}
export function curveNumber(ant) {
  return ant <= 13 ? 58 + 17 * ant / 13 : ant <= 55 ? 75 + 13 * (ant - 13) / 42 : Math.min(94, 88 + (ant - 55) * 0.06);
}
export function simulate(z, rain, ant) {
  const CN = curveNumber(ant), S = 25400 / CN - 254, Ia = 0.2 * S;
  let Pc = 0, Qp = 0; const q = [];
  for (const p of rain) { Pc += p; const Q = Pc > Ia ? (Pc - Ia) ** 2 / (Pc - Ia + S) : 0; q.push(Q - Qp); Qp = Q; }
  const L = z.lag, B = Math.round(2.67 * L), uh = []; let s = 0;
  for (let k = 0; k <= B; k++) { const v = k <= L ? k / L : Math.max(0, (B - k) / (B - L)); uh.push(v); s += v; }
  const flow = q.map((_, t) => { let f = 0; for (let k = 0; k < uh.length && k <= t; k++) f += q[t - k] * uh[k] / s; return 4 * z.area + ant * 0.03 * z.area + f * z.area; });
  const stage = flow.map(f => z.base + z.c * Math.pow(f, 0.6) - z.c * Math.pow(4 * z.area, 0.6) * 0.9);
  return { CN, flow, stage };
}
export const level = (h, th) => h >= th[2] ? 3 : h >= th[1] ? 2 : h >= th[0] ? 1 : 0;

export function risk(z, sim, rain, cur, ant) {
  const fut = sim.stage.slice(cur, cur + 7), hmax = Math.max(...fut);
  const p6 = rain.slice(Math.max(0, cur - 5), cur + 1).reduce((a, b) => a + b, 0);
  const tr = sim.stage[cur] - sim.stage[Math.max(0, cur - 3)];
  const f = {
    'Nivel pronosticado': 3.2 * (hmax / z.th[2] - 0.85),
    'Lluvia últimas 6 h': 0.045 * (p6 - 20),
    'Suelo saturado': 0.012 * (ant - 40),
    'Tendencia del río': 1.4 * tr,
    'Vulnerabilidad': 1.2 * (z.vul - 0.7)
  };
  const p = 1 / (1 + Math.exp(-(-0.6 + Object.values(f).reduce((a, b) => a + b, 0))));
  const now = level(sim.stage[cur], z.th);
  let fl = 0; fut.forEach(h => { fl = Math.max(fl, level(h, z.th)); });
  // alerta escalonada: la prevista solo sube según la probabilidad (evita falsas alarmas)
  const lv = Math.max(now, p >= 0.85 ? fl : p >= 0.7 ? Math.min(fl, 2) : p >= 0.5 ? Math.min(fl, 1) : 0);
  let tr3 = null; for (let i = cur; i < sim.stage.length; i++) if (sim.stage[i] >= z.th[2]) { tr3 = i - cur; break; }
  return { p, f, hmax, now, fl, lv, anticipada: lv > now, tr3, p6, nivel: sim.stage[cur], caudal: sim.flow[cur] * 6 };
}

const fmt = n => n.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Plantillas de mensajes (respaldo cuando no hay IA)
export function plantilla(z, r, horaDesborde) {
  if (r.lv === 0) return {
    titulo: 'Sin alertas', resumen: `${z.name} en nivel normal.`,
    sms: `RíoAlerta SD: ${z.name} en nivel normal. Seguimos vigilando. Emergencias: 911.`,
    telegram: `🟢 ${z.name} (${z.sector}) en nivel normal. Seguimos vigilando la lluvia y el caudal cada hora.`,
    voz: `Atención vecinos de ${z.sector}. El ${z.name} se encuentra en nivel normal.`
  };
  const act = ['', 'Esté atento a nuevos avisos y tenga lista su mochila de emergencia.', 'Prepárese para evacuar: documentos, agua y medicinas. Ubique su punto seguro.', 'Evacúe ahora hacia zonas altas por rutas seguras. No cruce el río ni puentes.'][r.lv];
  const cuando = r.lv === 3 && r.now < 3 && horaDesborde ? `podría desbordarse cerca de las ${horaDesborde}` : r.now === 3 ? 'está desbordándose' : `sube de nivel (${fmt(r.nivel)} m)`;
  const L = LV[r.lv].toUpperCase();
  return {
    titulo: `Alerta ${LV[r.lv]} · ${z.name}`,
    resumen: `${z.sector}: el río ${cuando}. ${act}`,
    sms: `ALERTA ${L} RíoAlerta SD: ${z.name} (${z.sector}) ${cuando}. ${act} Emergencias: 911.`,
    telegram: `${['🟢', '🟡', '🟠', '🔴'][r.lv]} ALERTA ${L} · ${z.name}\nSector: ${z.sector}\nSituación: el río ${cuando}. Probabilidad de desborde en 6 h: ${Math.round(r.p * 100)} %.\n\nQué hacer:\n• ${act}\n• Punto seguro: ${z.safe}\n• Ayude a niños, adultos mayores y personas con discapacidad.\n\nEmergencias: 911`,
    voz: `Atención. Alerta ${LV[r.lv]} en ${z.sector}. El ${z.name} ${cuando}. ${act} En emergencias llame al nueve uno uno.`
  };
}

// Convierte la respuesta horaria de Open-Meteo en {rain[N], ant}
export function seriesDesdeOpenMeteo(hourly, nowIso) {
  const p = hourly.precipitation.map(v => v || 0), t = hourly.time;
  let k = t.indexOf(nowIso); if (k < 0) k = t.length - 25;
  const rain = p.slice(k - 24, k + 13);
  while (rain.length < N) rain.push(0);
  const ant = p.slice(Math.max(0, k - 96), k - 24).reduce((a, b) => a + b, 0);
  return { rain, ant: Math.round(ant) };
}
export function horaGuayaquil(d = new Date()) {
  return d.toLocaleString('sv-SE', { timeZone: 'America/Guayaquil' }).slice(0, 13).replace(' ', 'T') + ':00';
}
