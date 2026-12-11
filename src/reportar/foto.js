// Comprime la foto en el celular para que quepa gratis en Firestore · Responsable: Lady
export function comprimir(file, max, calidad) {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', calidad));
    };
    img.onerror = mal; img.src = URL.createObjectURL(file);
  });
}

// Foto grande (< 300 KB) y miniatura (160 px)
export async function prepararFoto(file) {
  let q = 0.7, grande = await comprimir(file, 1024, q);
  while (grande.length > 300000 && q > 0.3) { q -= 0.15; grande = await comprimir(file, 900, q); }
  const mini = await comprimir(file, 160, 0.6);
  return { grande, mini };
}

// Fecha en que se tomó la foto (EXIF DateTimeOriginal). Devuelve milisegundos o null si no tiene.
export async function fechaFoto(file) {
  try {
    const v = new DataView(await file.slice(0, 131072).arrayBuffer());
    if (v.getUint16(0) !== 0xFFD8) return null;               // no es JPEG
    let p = 2;
    while (p + 4 < v.byteLength) {
      const marca = v.getUint16(p), largo = v.getUint16(p + 2);
      if (marca === 0xFFE1 && v.getUint32(p + 4) === 0x45786966) return leerExif(v, p + 10);
      if ((marca & 0xFF00) !== 0xFF00) return null;
      p += 2 + largo;
    }
  } catch { }
  return null;
}

function leerExif(v, t) {
  const le = v.getUint16(t) === 0x4949, u16 = o => v.getUint16(t + o, le), u32 = o => v.getUint32(t + o, le);
  const etiquetas = ifd => { const n = u16(ifd), m = {}; for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; m[u16(e)] = e; } return m; };
  const texto = e => { const o = u32(e + 8); let s = ''; for (let i = 0; i < 19; i++) s += String.fromCharCode(v.getUint8(t + o + i)); return s; };
  const ifd0 = etiquetas(u32(4));
  let fecha = ifd0[0x0132] ? texto(ifd0[0x0132]) : null;      // DateTime
  if (ifd0[0x8769]) { const ex = etiquetas(u32(ifd0[0x8769] + 8)); if (ex[0x9003]) fecha = texto(ex[0x9003]); } // DateTimeOriginal
  const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/.exec(fecha || '');
  return m ? new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime() : null;
}

// Revisa si la foto está casi toda negra, blanca o de un solo color (no muestra nada).
// Usa la miniatura: calcula el brillo promedio y cuánto varía entre píxeles.
export function fotoSinContenido(dataUrl) {
  return new Promise(ok => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let suma = 0, suma2 = 0; const n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) { const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; suma += y; suma2 += y * y; }
      const media = suma / n, desv = Math.sqrt(Math.max(0, suma2 / n - media * media));
      ok(media < 25 || media > 240 || desv < 12);
    };
    img.onerror = () => ok(true);
    img.src = dataUrl;
  });
}
