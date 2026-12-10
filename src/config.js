// Configuración de RíoAlerta SD. Rellenen estos valores siguiendo el README.
// Todo es opcional: si algo queda vacío, la app sigue funcionando en modo local.
export const CONFIG = {
  // Lady · Firebase > Configuración del proyecto > Tus apps > App web
  // (es público por diseño; la seguridad está en firestore.rules)
  firebase: {
    apiKey: 'AIzaSyAuwNXGcsDjHcr4iarIhRcCepPmaDLNwAY',
    authDomain: 'rioalerta-sd.firebaseapp.com',
    projectId: 'rioalerta-sd',
    appId: '1:928029023869:web:c2e7747d810cf58ea31b14'
  },
  // Axel · URL del Cloudflare Worker, por ejemplo 'https://rioalerta.su-usuario.workers.dev'
  workerUrl: '',
  // Axel · Nombre público del canal de Telegram, sin @ (por ejemplo 'RioAlertaSD')
  telegramCanal: ''
};
