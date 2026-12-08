// 👩‍💼 MARY DEL AGENDADOR · recepcionista por WhatsApp (sin IA). Servicio aparte: NO toca a Mary de Epic ni su Evolution.
//   · Alguien escribe → si su número tiene cita, se la muestra con el link para cambiarla; si no, le manda el link para agendar.
//   · Foto del pago → la pasa a la cita que espera abono.        · Correo del banco del negocio → confirma la cita sola.
//   · Estados de WhatsApp con los cupos de hoy (cada mañana) y de la semana (un día a la semana).   · Recordatorio antes de la cita.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const T = require('./textos'), C = require('./correo'), E = require('./estado'), A = require('./asistente');

const VERSION = 'agendador-ia-3.80';
const env = (k, d) => (process.env[k] === undefined || process.env[k] === '' ? d : process.env[k]);
const CFG = {
  puerto: parseInt(env('PUERTO', '3060'), 10),
  evo: String(env('EVO_URL', 'http://evolution-agendador:8080')).replace(/\/+$/, ''), evoKey: env('EVO_KEY', ''),
  gas: env('GAS_URL', ''), maryKey: env('MARY_KEY', ''),
  publico: String(env('PUBLICO', 'http://agendador-ia:3060')).replace(/\/+$/, ''),   // dirección con la que Evolution (por dentro) baja las imágenes de los estados
  datos: env('DATOS', path.join(__dirname, 'datos')), negocios: env('NEGOCIOS', path.join(__dirname, 'negocios.json')),
  modo: String(env('MARY_MODO', 'prueba')).toLowerCase(),   // prueba (solo MARY_PRUEBA) | todos | apagado
  prueba: String(env('MARY_PRUEBA', '')).split(/[,\s]+/).map((x) => x.replace(/\D/g, '')).filter((x) => x.length >= 10),
  leerDirecto: env('LEER_DIRECTO', 'si') !== 'no',
  volverEspacioMs: parseInt(env('VOLVER_ESPACIO_MS', String(3 * 60000)), 10),   // 3.32: minutos entre un recordatorio de servicio y el siguiente   // 3.30: días/horas/cupos calculados en el VPS (LEER_DIRECTO=no → todo por Google como antes)
  estadosTope: parseInt(env('ESTADOS_TOPE', '1500'), 10),   // 3.51: máximo de contactos a los que se manda un estado
  guiaEspacioMs: parseInt(env('GUIA_ESPACIO_MS', '20000'), 10),   // 3.43: segundos entre las 2 imágenes de «Cómo agendar» (para que lleguen en orden)
  silencioMin: parseInt(env('SILENCIO_MIN', '15'), 10),     // no repite lo mismo en un chat antes de esto (salvo que el cliente diga algo de la lista)
  humanoMin: parseFloat(env('HUMANO_MIN', '30')),           // 3.1: si el dueño escribe a mano en un chat, se calla ahí 30 min (o lo que diga su panel)
  agruparMs: parseInt(env('AGRUPAR_MS', '7000'), 10),
  oido: String(env('OIDO_URL', 'http://oido-agendador:9000')).replace(/\/+$/, ''),   // 3.13: el oído (notas de voz → texto)   // 3.6: espera a que el cliente termine de escribir (varios mensajes = UNA respuesta)
  tz: env('TZ', 'America/Bogota'), esperaMs: parseInt(env('ESPERA_MS', '2000'), 10),
  // 2.2 · motor de WhatsApp: evolution (el de siempre) o waha. Cada negocio puede tener el suyo en negocios.json ("motor", "sesion").
  // 🤖 3.65 · respuestas inteligentes con Claude: la llave va en agendador-ia.env (nunca en el código). Sin llave, no hay IA y todo sigue igual.
  ia: { clave: env('ANTHROPIC_API_KEY', ''), modo: String(env('IA_MODO', 'sombra')).toLowerCase(), modelo: env('IA_MODELO', ''), topeDia: parseInt(env('IA_TOPE_DIA', '40'), 10), topeChat: parseInt(env('IA_TOPE_CHAT', '15'), 10),   // 3.79: 15 por chat (con 8 una clienta que escribe mucho terminaba en el menú frío)
       // 3.70 (Alex: «el gasto debe ser súper mínimo»): topes más bajos
    precioEntrada: Number(env('IA_USD_ENTRADA', '0.10')), precioSalida: Number(env('IA_USD_SALIDA', '0.50')) },   // US$ por millón de tokens (Haiku 5.5)
  motor: String(env('WA_MOTOR', env('WAHA_KEY', '') ? 'waha' : 'evolution')).toLowerCase(),   // 3.1: con WAHA del agendador, los negocios nuevos van por WAHA
  waha: String(env('WAHA_URL', 'http://waha-agendador:3000')).replace(/\/+$/, ''), wahaKey: env('WAHA_KEY', '')
};
const log = (...a) => console.log(new Date().toISOString(), ...a);
const est = { desde: new Date().toISOString(), recibidos: 0, respondidos: 0, fotos: 0, pagosLeidos: 0, pagosConfirmados: 0, estados: 0, recordatorios: 0, errores: 0, directo: 0, directoFallo: 0 };   // 3.30: directo = cálculos hechos en el VPS sin gastar Google
const ultimos = []; const anotar = (x) => { ultimos.push(Object.assign({ t: new Date().toISOString() }, x)); if (ultimos.length > 300) ultimos.shift(); };

// ---------- negocios (negocios.json, se relee solo al cambiar) ----------
let NEG = [], negT = 0;
function negocios() {
  try { const t = fs.statSync(CFG.negocios).mtimeMs; if (t !== negT) { NEG = JSON.parse(fs.readFileSync(CFG.negocios, 'utf8')).filter((n) => n && n.bid && n.instancia && n.activo !== false); negT = t; log('📒 negocios:', NEG.map((n) => n.bid).join(', ') || '(ninguno)'); } }
  catch (e) { if (negT !== -1) log('⚠️ No pude leer negocios.json:', e.message); negT = -1; NEG = []; }
  return NEG;
}
const negDe = (inst) => negocios().find((n) => n.instancia === inst);

// ---------- memoria pequeña en disco (último mensaje por chat, estados publicados, chats en manos del dueño) ----------
const MEM_F = path.join(CFG.datos, 'memoria.json');
let MEM = { chats: {}, estados: {}, humano: {}, enviados: [] };
try { MEM = Object.assign(MEM, JSON.parse(fs.readFileSync(MEM_F, 'utf8'))); } catch (e) { /* primera vez */ }
let memSucia = false; const memGuardar = () => { memSucia = true; };
setInterval(() => { if (!memSucia) return; memSucia = false; try { fs.mkdirSync(CFG.datos, { recursive: true }); fs.writeFileSync(MEM_F + '.tmp', JSON.stringify(MEM)); fs.renameSync(MEM_F + '.tmp', MEM_F); } catch (e) { log('memoria:', e.message); } }, 5000).unref();

// ---------- Evolution (el de Mary del agendador) ----------
async function evo(metodo, ruta, cuerpo, ms) {
  const r = await fetch(CFG.evo + ruta, { method: metodo, headers: { apikey: CFG.evoKey, 'Content-Type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined, signal: AbortSignal.timeout(ms || 30000) });
  const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch (e) { j = { raw: txt.slice(0, 300) }; }
  if (!r.ok) throw new Error('Evolution ' + r.status + ' ' + ruta + ': ' + txt.slice(0, 200));
  return j;
}
// ---------- WAHA (otro motor de WhatsApp) ----------
const esWaha = (neg) => String((neg && neg.motor) || CFG.motor) === 'waha';
const sesionDe = (neg) => String((neg && (neg.sesion || neg.instancia)) || 'default');
async function waha(metodo, ruta, cuerpo, ms) {
  const r = await fetch(CFG.waha + ruta, { method: metodo, headers: Object.assign({ 'Content-Type': 'application/json', Accept: 'application/json' }, CFG.wahaKey ? { 'X-Api-Key': CFG.wahaKey } : {}), body: cuerpo ? JSON.stringify(cuerpo) : undefined, signal: AbortSignal.timeout(ms || 30000) });
  const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch (e) { j = { raw: txt.slice(0, 300) }; }
  if (!r.ok) throw new Error('WAHA ' + r.status + ' ' + ruta + ': ' + txt.slice(0, 200));
  return j;
}
// 2.6: número real (…@s.whatsapp.net / …@c.us) escondido en cualquier parte del aviso, que no sea el del propio negocio
function telEnAviso(p, me) {
  const mio = String((me && me.id) || '').split('@')[0].replace(/\D/g, '');
  let hallado = '';
  (function mirar(o, prof) {
    if (hallado || o == null || prof > 6) return;
    if (typeof o === 'string') { const m = o.match(/^(\d{10,15})(?::\d+)?@(s\.whatsapp\.net|c\.us)$/); if (m && m[1] !== mio) hallado = m[1] + '@s.whatsapp.net'; return; }
    if (typeof o === 'object') for (const v of Object.values(o)) mirar(v, prof + 1);
  })(p, 0);
  return hallado;
}
function buscarClave(o, re, prof) {
  if (o == null || typeof o !== 'object' || (prof || 0) > 7) return '';
  for (const [k, v] of Object.entries(o)) { if (re.test(k) && (typeof v === 'string' || typeof v === 'number') && String(v)) return String(v); const r = buscarClave(v, re, (prof || 0) + 1); if (r) return r; }
  return '';
}
// Convierte lo que manda WAHA al mismo formato que ya entiende Mary (el de Evolution)
function deWaha(b) {
  const ev = String(b.event || ''), p = b.payload || {};
  const neg = negocios().find((n) => (n.sesion || n.instancia) === b.session) || { instancia: b.session };
  if (ev === 'session.status') return { event: 'connection.update', instance: neg.instancia, data: { state: String(p.status || '').toUpperCase() === 'WORKING' ? 'open' : 'close', wuid: (b.me && b.me.id) || '' } };
  if (!/^message(\.any)?$/.test(ev)) return null;
  const chat = String(p.fromMe ? (p.to || '') : (p.from || '')), jid = chat.replace(/@c\.us$/, '@s.whatsapp.net');
  const d = p._data || {};
  let alt = String((d.key && d.key.remoteJidAlt) || d.senderPn || p.participant || '').replace(/@c\.us$/, '@s.whatsapp.net');
  if (!/@(s\.whatsapp\.net|c\.us)$/.test(jid) && !/@s\.whatsapp\.net$/.test(alt)) alt = telEnAviso(p, b.me) || alt;   // 2.6: WhatsApp oculta el número (…@lid): se busca el real
  const mime = String((p.media && p.media.mimetype) || '');
  const fila = buscarClave(p, /^selectedrowid$/i);   // 3.0: tocó una opción de una lista
  const interactivo = !p.fromMe && /"(listMessage|buttonsMessage|templateMessage|interactiveMessage|ListMessage|ButtonsMessage|TemplateMessage|InteractiveMessage)"/.test(JSON.stringify(p._data || {}));
  const esAudio = (p.hasMedia && /audio|ogg|opus/.test(mime)) || /^(ptt|audio|voice)$/i.test(String(p.type || d.type || ''));
  const message = interactivo && !fila ? { conversation: String(p.body || ''), _interactivo: true } : fila ? { listResponseMessage: { title: String(p.body || ''), singleSelectReply: { selectedRowId: String(fila) } } }
    : esAudio ? { audioMessage: { mimetype: mime || 'audio/ogg' } }
    : p.hasMedia && /image|pdf/.test(mime) ? (/pdf/.test(mime) ? { documentMessage: { mimetype: mime } } : { imageMessage: { mimetype: mime, caption: p.body || '' } }) : { conversation: String(p.body || '') };
  return { event: 'messages.upsert', instance: neg.instancia, data: { key: { remoteJid: jid, remoteJidAlt: /@/.test(alt) ? alt : '', fromMe: p.fromMe === true, id: String(p.id || '') }, pushName: String(d.notifyName || d.pushName || (d.Info && (d.Info.PushName || d.Info.pushName)) || ''),   /* 3.30: GOWS manda el nombre en Info.PushName */ message, mediaUrl: String((p.media && p.media.url) || ''), mediaError: p.hasMedia && !(p.media && p.media.url) ? String((p.media && p.media.error) || 'hasMedia sin url') : '' } };
}
async function bajarMediaWaha(url) {
  if (!url) return '';
  if (!/^https?:/.test(url)) url = CFG.waha + (url.startsWith('/') ? '' : '/') + url;
  const u = url.replace(/^https?:\/\/[^/]+/, CFG.waha);   // WAHA a veces da su dirección pública: se baja por dentro
  const r = await fetch(u, { headers: CFG.wahaKey ? { 'X-Api-Key': CFG.wahaKey } : {}, signal: AbortSignal.timeout(45000) });
  if (!r.ok) return '';
  return Buffer.from(await r.arrayBuffer()).toString('base64');
}
function numeroWa(x) { let d = String(x || '').replace(/\D/g, ''); if (d.length === 10 && /^3/.test(d)) d = '57' + d; return d; }
const ULT_ENVIO = new Map();   // chat → cuándo le escribió Mary (para no confundir su propio eco con el dueño)
// 🙊 3.6: nunca se le manda a un cliente el MISMO mensaje dos veces seguidas en 15 min
function yaLoDije(neg, n, texto, ventanaMs) {
  MEM.dicho = MEM.dicho || {};
  const k = neg.bid + ':' + n, h = normal(texto), x = MEM.dicho[k];
  if (x && x.h === h && Date.now() - x.t < (ventanaMs || 15 * 60000)) { anotar({ bid: neg.bid, chat: n.slice(-4), que: '🙊 no repito el mismo mensaje' }); return true; }
  MEM.dicho[k] = { h, t: Date.now() }; memGuardar();
  return false;
}
async function escribir(neg, numero, texto) {
  const n = numeroWa(numero); if (n.length < 11) { const e = new Error('número inválido'); e.permanente = true; throw e; }
  if (yaLoDije(neg, n, texto)) return { key: { id: '' }, repetido: true };
  ULT_ENVIO.set(neg.bid + ':' + n, Date.now());
  let r;
  if (esWaha(neg)) {
    const chatId = n + '@c.us', session = sesionDe(neg);
    try { await waha('post', '/api/startTyping', { session, chatId }, 8000); await new Promise((ok) => setTimeout(ok, 1200)); await waha('post', '/api/stopTyping', { session, chatId }, 8000); } catch (e) { /* no importa */ }
    try { r = await waha('post', '/api/sendText', { session, chatId, text: texto, linkPreview: false }); }
    catch (e) { if (/WAHA 4\d\d/.test(e.message) && !/WAHA 42/.test(e.message)) e.permanente = true; throw e; }
    const idw = r && (r.id && (r.id._serialized || r.id.id || r.id)) || (r && r.key && r.key.id); r = { key: { id: typeof idw === 'string' ? idw : '' } };
  } else {
    try { await evo('post', '/chat/sendPresence/' + encodeURIComponent(neg.instancia), { number: n, presence: 'composing', delay: 1200 }, 8000); } catch (e) { /* no importa */ }
    try { r = await evo('post', '/message/sendText/' + encodeURIComponent(neg.instancia), { number: n, text: texto, linkPreview: false }); }
    catch (e) { if (/Evolution 4\d\d/.test(e.message)) e.permanente = true; throw e; }   // 400: número sin WhatsApp → no se reintenta
  }
  const id = r && r.key && r.key.id; if (id) { MEM.enviados.push(id); if (MEM.enviados.length > 500) MEM.enviados.splice(0, 100); memGuardar(); }
  hilo(neg.bid + ':' + n, true, texto);   // 3.65: lo último que se habló (para que la IA no repita)
  casoAnotar(neg, n, texto);              // 3.68: caso de entrenamiento, SIN nombres ni números
  est.respondidos++;
  return r;
}

// 📋 3.0 · LISTA de WhatsApp («Ver opciones»): por WAHA o por Evolution. Si el motor no la acepta, va como texto con números.
//    L = { texto, boton, pie, secciones: [{ titulo, filas: [{ id, titulo, desc }] }] }  (WhatsApp: máximo 10 filas en total)
async function escribirLista(neg, numero, L) {
  const n = numeroWa(numero); if (n.length < 11) { const e = new Error('número inválido'); e.permanente = true; throw e; }
  // 3.28: una lista es el siguiente paso que el cliente pidió al tocar una opción: solo se frena si es la MISMA en los últimos 30 s
  //       (doble toque). Antes eran 15 min y, si el cliente volvía a agendar, el bot se quedaba mudo en «¿Qué día?».
  if (yaLoDije(neg, n, L.texto + '|' + L.secciones.map((x) => x.filas.map((f) => f.id).join(',')).join(';'), 30000)) return { key: { id: '' }, repetido: true };
  // 3.3: WAHA EXIGE título en la lista y en cada sección (si va vacío la rechaza y salía el texto con números).
  //      Título = primera línea del mensaje (sin *), como «🎬 Elige tu Amazon» en Epic; el resto va de descripción.
  const lineas = String(L.texto || '').split('\n'), i0 = lineas.findIndex((x) => x.trim());
  const l0 = String(lineas[i0] || '').replace(/\*/g, '').trim();
  const corto = l0 && l0.length <= 60;   // si la primera línea es larga, no se corta: va completa en el cuerpo y el título es el negocio
  const titulo = corto ? l0 : (String(L.pie || '').split(' · ')[0].trim() || 'Opciones').slice(0, 60);
  const cuerpo = (corto ? lineas.slice(i0 + 1).join('\n') : String(L.texto || '')).trim();
  const sec = L.secciones.filter((x) => x.filas.length).map((x) => ({ title: String(x.titulo || 'Opciones').slice(0, 24) || 'Opciones', rows: x.filas.map((f) => Object.assign({ title: String(f.titulo).slice(0, 24), rowId: f.id }, f.desc ? { description: String(f.desc).slice(0, 72) } : {})) }));
  ULT_ENVIO.set(neg.bid + ':' + n, Date.now());
  try {
    let r;
    if (esWaha(neg)) {
      r = await waha('post', '/api/sendList', { session: sesionDe(neg), chatId: n + '@c.us', message: Object.assign({ title: titulo, button: String(L.boton || 'Ver opciones').slice(0, 20), sections: sec }, cuerpo ? { description: cuerpo } : {}, L.pie ? { footer: String(L.pie).slice(0, 60) } : {}) });
      const idw = r && (r.id && (r.id._serialized || r.id.id || r.id)) || (r && r.key && r.key.id); r = { key: { id: typeof idw === 'string' ? idw : '' } };
    } else r = await evo('post', '/message/sendList/' + encodeURIComponent(neg.instancia), { number: n, title: titulo, description: cuerpo || ' ', buttonText: String(L.boton || 'Ver opciones').slice(0, 20), footerText: L.pie || ' ', sections: sec });
    const id = r && r.key && r.key.id; if (id) { MEM.enviados.push(id); if (MEM.enviados.length > 500) MEM.enviados.splice(0, 100); memGuardar(); }
    est.respondidos++;
    { const txt = L.texto + ' [lista: ' + L.secciones.map((x) => x.filas.map((f) => f.titulo).join(' / ')).join(' / ') + ']'; hilo(neg.bid + ':' + n, true, txt); casoAnotar(neg, n, txt); }   // 3.68
    return r;
  } catch (e) {
    if (/número inválido/.test(e.message)) throw e;
    log('lista → texto:', e.message);
    if (MEM.dicho) delete MEM.dicho[neg.bid + ':' + n];
    let i = 0; const op = L.secciones.map((x) => x.filas.map((f) => `${++i}. ${f.titulo}`).join('\n')).join('\n');
    return escribir(neg, numero, L.texto + '\n\n' + op + '\n\nResponde con el número 👆');
  }
}

// 👂 3.13 · el oído: baja la nota de voz (WAHA o Evolution) y se la pasa a oido-agendador. Si no puede, devuelve '' (y el asistente pide que escriba)
async function escuchar(neg, c) {
  try {
    let b64 = c.base64;
    if (!b64 && c.mediaUrl) b64 = await bajarMediaWaha(c.mediaUrl);
    if (!b64 && !esWaha(neg)) { const r = await evo('post', '/chat/getBase64FromMediaMessage/' + encodeURIComponent(neg.instancia), { message: { key: { id: c.id } }, convertToMp4: false }, 45000); b64 = String(r.base64 || ''); }
    if (!b64) { anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '🎤 no pude bajar el audio de WhatsApp (' + (c.mediaUrl ? 'WAHA no lo entregó: ' + c.mediaUrl.slice(-40) : 'el aviso no trae el archivo' + (c.mediaError ? ': ' + c.mediaError : '')) + ')' }); return ''; }
    const datos = Buffer.from(String(b64).replace(/^data:[^,]+,/, ''), 'base64');
    const r = await fetch(CFG.oido + '/transcribir', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: datos, signal: AbortSignal.timeout(120000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🎤 el oído no pudo: ' + String(j.error || r.status).slice(0, 80) }); return ''; }
    return String(j.texto || '').trim();
  } catch (e) { anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '🎤 el oído no respondió: ' + e.message.slice(0, 60) }); return ''; }
}

// ---------- servidor del agendador (Apps Script, acción "mary") ----------
async function gas(neg, op, datos) {
  if (!CFG.gas || !CFG.maryKey) throw new Error('Falta GAS_URL o MARY_KEY en agendador-ia.env');
  const r = await fetch(CFG.gas, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'mary', businessId: neg.bid, key: CFG.maryKey, op }, datos || {})), redirect: 'follow', signal: AbortSignal.timeout(60000) });
  const txt = await r.text(); let j; try { j = JSON.parse(txt); } catch (e) { throw new Error('El servidor respondió algo raro: ' + txt.slice(0, 160)); }
  if (!j.ok) throw new Error(j.error || 'error del servidor');
  const bc = j.data && (j.data.bot || (j.data.info && j.data.info.bot));
  if (bc && Date.now() - (BOT_LEIDO.get(neg.bid) || 0) > 60000) BOT.set(neg.bid, { cfg: bc, t: Date.now() });   // la base (panel) manda   // 3.1: «💬 WhatsApp Bot» del panel (viene en cada respuesta, sin gastar llamadas extra)
  return j.data;
}
// ---------- 3.1 · configuración del panel «WhatsApp Bot» (por negocio) ----------
const BOT = new Map();
const BOT_DEF = { guardado: false, audios: true, activo: true, agendar: true, cupos: true, saludoDiario: true, pedirNombre: true, pedirCorreo: true, loDeSiempre: true, recordatorioMin: 120, recordatorioConfirmar: true, cambios: true, pausaMin: 30, estados: { activo: true, horas: ['11:00'], manana: true, semanal: false, todos: true, pagina: true }, guia: { activo: true, hora: '08:00', cadaDias: 3 } };
function botDe(neg) { const x = BOT.get(neg.bid); const c = Object.assign({}, BOT_DEF, x ? x.cfg : {}); c.estados = Object.assign({}, BOT_DEF.estados, (x && x.cfg.estados) || {}); c.guia = Object.assign({}, BOT_DEF.guia, (x && x.cfg.guia) || {}); if (!x) c.pausaMin = CFG.humanoMin; return apagarGlobal(c, BOT_OFF.L); }
// 🤖 3.45 · lo que el superusuario APAGÓ para todas las tiendas (platform/public.botOff) manda sobre lo de cada tienda
const BOT_OFF = { L: [], t: 0 };
function apagarGlobal(c, off) {
  (off || []).forEach((k) => {
    if (k === 'recordatorio') c.recordatorioMin = 0;
    else if (k === 'estados') c.estados = Object.assign({}, c.estados, { activo: false });
    else if (k === 'guia') c.guia = Object.assign({}, c.guia, { activo: false });
    else if (k === 'volver') c.volver = Object.assign({}, c.volver || {}, { activo: false });
    else if (k === 'avisosWa') c.avisos = Object.assign({}, c.avisos || {}, { activo: false });
    else if (k === 'ia') c.ia = { activo: false };   // 3.65
    else if (k in BOT_DEF && typeof BOT_DEF[k] === 'boolean') c[k] = false;
  });
  return c;
}
async function botOffAlDia() {
  if (Date.now() - BOT_OFF.t < 60000) return;
  BOT_OFF.t = Date.now();
  try {
    const r = await fetch(FS.url + '/v1/projects/' + FS.proyecto + '/databases/(default)/documents/platform/public?key=' + FS.llave + '&mask.fieldPaths=botOff', { signal: AbortSignal.timeout(5000) });
    if (r.ok) { const f = ((await r.json()) || {}).fields || {}; BOT_OFF.L = (deFs(f.botOff) || []).map(String); }
  } catch (e) { /* queda lo último leído */ }
}
// 3.23 · lo que el dueño elige en el panel se lee DIRECTO de la base (cada minuto como mucho), sin pasar por Google:
//        si apaga el asistente, en menos de 1 minuto deja de responder aunque el servidor de Google esté caído
function deFs(v) {
  if (!v || typeof v !== 'object') return null;
  if ('booleanValue' in v) return v.booleanValue; if ('integerValue' in v) return Number(v.integerValue); if ('doubleValue' in v) return v.doubleValue;
  if ('stringValue' in v) return v.stringValue; if ('nullValue' in v) return null;
  if ('arrayValue' in v) return ((v.arrayValue || {}).values || []).map(deFs);
  if ('mapValue' in v) { const o = {}; Object.entries(((v.mapValue || {}).fields) || {}).forEach(([k, x]) => { o[k] = deFs(x); }); return o; }
  return null;
}
function botNormal(b, recordatorioViejo) {   // mismos valores por defecto que el servidor (maryBotCfg_) y el panel (BOT_DEF)
  b = b || {}; const e = b.estados || {}, d = (v, x) => (v === undefined || v === null || v === '' ? x : v);
  let horas = (Array.isArray(e.horas) ? e.horas : ['11:00']).filter((h) => /^\d{2}:\d{2}$/.test(String(h))).slice(0, 2); if (!horas.length) horas = ['11:00'];
  const c = {}; ['audios', 'activo', 'agendar', 'cupos', 'saludoDiario', 'pedirNombre', 'pedirCorreo', 'loDeSiempre', 'recordatorioConfirmar', 'cambios'].forEach((k) => { c[k] = d(b[k], true) !== false; });
  c.recordatorioMin = Math.max(0, Number(d(b.recordatorioMin, d(recordatorioViejo, 120)))); c.pausaMin = Math.max(5, Number(d(b.pausaMin, 30)));
  c.estados = { activo: d(e.activo, true) !== false, horas, manana: d(e.manana, true) !== false, semanal: d(e.semanal, false) === true, todos: d(e.todos, true) !== false, pagina: d(e.pagina, true) !== false };   // 3.51: a todos mis contactos · también en la página
  const v = b.volver || {}; c.volver = { activo: v.activo === true, dias: Math.max(0, Math.min(60, Number(v.dias || 0))) };   // 3.32: recordatorio de servicio (lo elige el dueño)
  c.guardado = b.guardado === true;   // 3.52: guardado inteligente de contactos (apagado por defecto: lo activa el dueño)
  const av = b.avisos || {}; let avn = String(av.numero || '').replace(/\D/g, ''); if (avn.length === 10) avn = '57' + avn; c.avisos = { activo: av.activo === true && avn.length >= 11, numero: avn };   // 3.47: avisos al WhatsApp personal del dueño
  c.ia = { activo: ((b.ia || {}).activo) !== false };   // 3.65: respuestas inteligentes
  const g = b.guia || {}; c.guia = { activo: g.activo !== false, hora: /^\d{2}:\d{2}$/.test(String(g.hora || '')) ? g.hora : '08:00', cadaDias: Math.max(1, Math.min(30, Number(g.cadaDias || 3))) };   // 3.43: estado «Cómo agendar»
  return c;
}
const BOT_LEIDO = new Map();   // bid → cuándo se leyó de la base
async function botDesdeBase(neg) {
  try {
    const r = await fetch(FS.url + '/v1/projects/' + FS.proyecto + '/databases/(default)/documents/businesses/' + encodeURIComponent(neg.bid) + '/settings/general?key=' + FS.llave + '&mask.fieldPaths=maryBot&mask.fieldPaths=maryReminderMinutes', { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return false;
    const f = ((await r.json()) || {}).fields || {};
    BOT.set(neg.bid, { cfg: botNormal(deFs(f.maryBot), deFs(f.maryReminderMinutes)), t: Date.now() }); BOT_LEIDO.set(neg.bid, Date.now());
    return true;
  } catch (e) { return false; }
}
async function botAlDia(neg) { await botOffAlDia(); if (Date.now() - (BOT_LEIDO.get(neg.bid) || 0) > 60000) await botDesdeBase(neg); return botDe(neg); }
async function botFresco(neg, maxMs) { const x = BOT.get(neg.bid); if (!x || Date.now() - x.t > maxMs) await gas(neg, 'info').catch(() => {}); return botDe(neg); }

// ---------- 🛑 3.5 · FRENO ANTI-BOTS (función pura, con pruebas) ----------
//  Se pausa en un chat si el mensaje parece de un bot o una empresa: repite uno anterior, trae listas/botones, es publicidad,
//  o es un texto largo que llega en menos de 3 s después de nuestra respuesta (ninguna persona escribe tan rápido).
//  Pausado: si llega un mensaje DISTINTO a los anteriores, vuelve a responder; si es el MISMO de antes, sigue pausado.
const PUBLICIDAD = /mensaje automatico|respuesta automatica|asistente virtual|soy un (bot|asistente)|responde con el numero|escribe el numero|marca (el )?\d|gracias por (comunicarte|contactarnos|escribirnos|tu mensaje)|en breve (te|le) (atenderemos|responderemos|contactaremos)|horario de atencion|promocion|\boferta|descuento|\bgana(s)? hasta|\bgratis\b|cuentas de streaming|ver opciones|haz clic|clic aqui|suscribete|unete a nuestro|catalogo/;
const normal = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
function frenoRobot({ texto, rowId, interactivo, enFlujo, ultimoEnvio, ahora, hist }) {
  const t = normal(texto), largo = t.length;
  const vistos = ((hist && hist.textos) || []).filter((x) => ahora - x[1] < 12 * 3600000).map((x) => x[0]);   // lo de las últimas 12 h
  const recientes = ((hist && hist.textos) || []).filter((x) => ahora - x[1] < 3 * 60000).map((x) => x[0]);
  const motivo =
    interactivo ? 'trae listas o botones automáticos'
    : rowId ? ''
    : (largo >= 25 && vistos.includes(t)) || (largo >= 4 && recientes.includes(t)) ? 'repite un mensaje anterior'   // 3.28: textos largos (bots) o lo mismo en menos de 3 min; «hola» o «quiero agendar» más tarde es normal
    : largo >= 40 && ultimoEnvio && ahora - ultimoEnvio < 3000 ? 'respondió en menos de 3 s (como un bot)'
    : (PUBLICIDAD.test(t) && largo >= 25) || (/https?:\/\/|www\./i.test(texto) && /\$\s?\d|\d+ ?%/.test(texto) && largo >= 60) ? 'parece publicidad o un mensaje automático'
    : '';
  const pausado = !!(hist && hist.pausa);
  if (motivo) return { responder: false, pausa: true, motivo };
  if (pausado && !rowId && vistos.includes(t)) return { responder: false, pausa: true, motivo: 'sigue igual (mensaje repetido)' };
  return { responder: true, pausa: false, motivo: pausado ? 'mensaje distinto: vuelve a responder' : '' };
}

// ---------- 🤖 3.0 · el asistente (agendar por listas, cupos, saludo una vez al día, nombre y gustos) ----------
// 📊 3.37 · REPORTE DEL BOT: cuántas personas escribieron, cuántas interacciones, cuántas eligieron de la lista,
//    recordatorios de servicio y «¿Seguimos?» enviados y cuántos terminaron agendando. Se cuenta por día en el VPS y se guarda
//    en Google una vez por hora (no por mensaje). De las personas solo se guarda una huella corta (no el número).
const huella = (tel) => require('crypto').createHash('sha256').update('agendador:' + String(tel || '').replace(/\D/g, '').slice(-10)).digest('hex').slice(0, 10);
function contar(bid, campo, tel) {
  MEM.stats = MEM.stats || {};
  const f = ahoraLocal().fecha, k = bid + '|' + f;
  const d = MEM.stats[k] = MEM.stats[k] || { bid, fecha: f, n: {}, personas: {}, listas: {}, cambio: true };
  d.n[campo] = (d.n[campo] || 0) + 1; d.cambio = true;
  if (tel && campo === 'mensajes') d.personas[huella(tel)] = 1;
  if (tel && campo === 'listas') d.listas[huella(tel)] = 1;
  memGuardar();
}
async function tickEstadisticas() {
  const S = MEM.stats || {}, hoy = ahoraLocal().fecha;
  for (const [k, d] of Object.entries(S)) {
    if (d.cambio) {
      const neg = negocios().find((x) => x.bid === d.bid);
      if (neg) {
        try { await gas(neg, 'estadisticas', { fecha: d.fecha, n: d.n, personas: Object.keys(d.personas), listas: Object.keys(d.listas) }); d.cambio = false; memGuardar(); }
        catch (e) { log('estadísticas', k, e.message); continue; }
      } else d.cambio = false;
    }
    if (!d.cambio && d.fecha < hoy && Date.parse(hoy) - Date.parse(d.fecha) > 2 * 86400000) { delete S[k]; memGuardar(); }   // ya guardado: se olvida
  }
}
// 💰 3.30 · ahorro de Google: días, horas y cupos se calculan en el VPS leyendo la base directo (como la página). Si falla → Google.
let CL = null;
function crearCL() { return require('./cuposLocal').crear({ fetch: (...x) => fetch(...x), url: FS.url, proyecto: FS.proyecto, llave: FS.llave, ahora: () => { const a = ahoraLocal(); const [h, m] = a.hm.split(':').map(Number); return { fecha: a.fecha, min: h * 60 + m }; } }); }
const DIRECTO = new Set(['horas', 'dias', 'cupos']);
async function leer(neg, op, d) {
  if (!DIRECTO.has(op) || CFG.leerDirecto === false) return gas(neg, op, d);
  try {
    CL = CL || crearCL();
    const cat = (ASIS._cat.get(neg.bid) || {}).d;
    if (op === 'cupos' && !cat) throw new Error('sin catálogo en memoria');   // el nombre y el link vienen del catálogo
    const r = await CL[op](neg.bid, d || {});
    est.directo++;
    return Object.assign({ link: (cat && cat.link) || '', negocio: (cat && cat.negocio) || '' }, r);
  } catch (e) {
    est.directoFallo++;
    if (!leer.avisado) { leer.avisado = true; log('💰 no pude calcular ' + op + ' en el VPS (' + String(e.message).slice(0, 80) + '): uso Google'); }
    return gas(neg, op, d);
  }
}
const ASIS = A.crear({ iaActiva: (neg) => !!CFG.ia.clave && CFG.ia.modo === 'activo' && ((botDe(neg).ia || {}).activo !== false), contar: (bid, campo) => contar(bid, campo), gas: (neg, op, d) => leer(neg, op, d), texto: (neg, tel, t) => escribir(neg, tel, t), lista: (neg, tel, L) => escribirLista(neg, tel, L),
  get mem() { return MEM; }, guardar: () => memGuardar(), anotar: (x) => anotar(x), tz: CFG.tz, bot: (neg) => botDe(neg) });

// ---------- ¿quién escribe? ----------
function leerMensaje(b) {
  const d = (b && b.data) || {}, k = d.key || {}, jid = String(k.remoteJid || '');
  const alt = String(k.remoteJidAlt || d.senderPn || k.senderPn || '');
  const tel = [jid, alt].map((x) => (/@(s\.whatsapp\.net|c\.us)$/.test(x) ? x.split('@')[0].replace(/\D/g, '') : '')).find((x) => x.length >= 10) || '';
  const m = d.message || {};
  const lr = m.listResponseMessage || {};
  const texto = String(m.conversation || (m.extendedTextMessage && m.extendedTextMessage.text) || (m.imageMessage && m.imageMessage.caption) || (m.buttonsResponseMessage && m.buttonsResponseMessage.selectedDisplayText) || lr.title || '').trim();
  const rowId = String((lr.singleSelectReply && lr.singleSelectReply.selectedRowId) || '');
  const media = m.imageMessage ? 'image' : (m.documentMessage && /image|pdf/.test(String(m.documentMessage.mimetype || ''))) ? 'document' : '';
  return {
    evento: String(b && b.event || '').toLowerCase().replace(/_/g, '.'), inst: String(b && b.instance || ''), jid, tel, texto, media, id: String(k.id || ''), rowId, audio: !!m.audioMessage,
    interactivo: !!(m._interactivo || m.listMessage || m.buttonsMessage || m.templateMessage || m.interactiveMessage),
    nombre: String(d.pushName || ''), deMi: k.fromMe === true, grupo: /@g\.us$/.test(jid), estado: /status@broadcast/.test(jid),
    base64: String(m.base64 || d.base64 || ''), mediaUrl: String(d.mediaUrl || ''), mediaError: String(d.mediaError || ''), mime: String((m.imageMessage && m.imageMessage.mimetype) || (m.documentMessage && m.documentMessage.mimetype) || 'image/jpeg')
  };
}
function atiende(c) {
  if (CFG.modo === 'apagado') return false;
  if (CFG.modo === 'todos') return true;
  return CFG.prueba.some((p) => c.tel.slice(-10) === p.slice(-10));
}
// ¿pregunta algo concreto? (entonces responde aunque haya respondido hace poco)
// 1.8: lo que siempre merece respuesta (aunque el cliente ya tenga su cita confirmada o Mary le haya escrito hace poco)
const PREGUNTA = /(^|\b)(hola|holi|buenas|buenos|buen d[ií]a|saludos|hey|info|informaci[oó]n)\b|cita|agend|reserv|turno|cupo|hora|confirm|cambi|cancel|mover|muev|reprogram|reagend|aplaz|pago|pagu|abono|transfer|consign|link|enlace|precio|cu[aá]nto|horario|disponib|ma[ñn]ana|hoy|direcci[oó]n|ubicaci|d[oó]nde|\bR-?[A-Z0-9]{6}\b/i;
// ¿Mary responde este texto? (función pura, con pruebas en el banco)
//  · el dueño escribió hace menos de HUMANO_MIN → no
//  · el cliente ya tiene su cita CONFIRMADA (y ninguna esperando pago) → solo si dice algo de la lista (hola, confirmar, cancelar, cambiar…)
//  · le respondió hace menos de SILENCIO_MIN → solo si dice algo de la lista
//  · ya le dijo lo mismo 2 veces seguidas → no
function debeResponder({ texto, pausadoPorDueno, reciente, citas, repetido, abierta }) {
  if (pausadoPorDueno) return false;
  const patron = PREGUNTA.test(String(texto || '')) || !!abierta;   // 3.65: con la IA activa, una pregunta abierta («¿hay parqueadero?») también se responde
  const L = citas || [], todasConfirmadas = L.length > 0 && L.every((c) => c.status === 'confirmed');
  if (todasConfirmadas && !patron) return false;
  if (reciente && !patron) return false;
  if (reciente && repetido) return false;
  return true;
}

// 🧵 1.1: una fila por chat (dos mensajes seguidos no producen dos respuestas cruzadas) y nunca el mismo mensaje dos veces
const FILAS = new Map();
function enFila(k, fn) { const antes = FILAS.get(k) || Promise.resolve(); const p = antes.then(fn, fn); const fin = p.catch(() => {}); FILAS.set(k, fin); fin.then(() => { if (FILAS.get(k) === fin) FILAS.delete(k); }); return p; }
const VISTOS_ID = new Map();
function yaVisto(id) { if (!id) return false; if (VISTOS_ID.has(id)) return true; VISTOS_ID.set(id, Date.now()); if (VISTOS_ID.size > 2000) { const lim = Date.now() - 3600000; for (const [k, t] of VISTOS_ID) if (t < lim) VISTOS_ID.delete(k); } return false; }
// 🧺 3.6: si el cliente manda varios mensajes seguidos («Hola» «Papito» «Ya soy 11»), se espera a que termine y se responde UNA vez
const AGRUPA = new Map();
function alMensaje(b) {
  const c = leerMensaje(b);
  if (!/^messages\.upsert$/.test(c.evento) || !c.jid || c.grupo || c.estado || yaVisto(c.id)) return Promise.resolve();
  if (c.inst === SOP.SESION) return enFila(NEG_SOP.bid + ':' + (c.tel || c.jid), () => atenderSoporte(c));   // 🆘 3.58: la línea de soporte NO es una tienda
  const neg = negDe(c.inst); if (!neg) { if (!c.deMi) anotar({ que: '⚠️ mensaje de «' + c.inst + '», que no está en negocios.json: no respondo' }); return Promise.resolve(); }
  const k = neg.bid + ':' + (c.tel || c.jid);
  c.llegada = Date.now();
  const agrupar = CFG.agruparMs > 0 && !c.deMi && !c.media && !c.rowId && !c.audio && !!c.texto && !/^\s*\//.test(c.texto);   // los comandos (/sinbot) van al instante
  if (!agrupar) return enFila(k, () => atenderMensaje(c, neg));
  return new Promise((listo) => {
    const g = AGRUPA.get(k) || { lista: [], avisar: [] };
    g.lista.push(c); g.avisar.push(listo); clearTimeout(g.timer);
    g.timer = setTimeout(() => {
      AGRUPA.delete(k);
      const textos = [...new Set(g.lista.map((x) => x.texto.trim()).filter(Boolean))];
      const junto = Object.assign({}, g.lista[g.lista.length - 1], { texto: textos.join('\n'), llegada: g.lista[0].llegada, varios: g.lista.length });
      if (g.lista.length > 1) anotar({ bid: neg.bid, chat: (junto.tel || '').slice(-4), que: '🧺 ' + g.lista.length + ' mensajes seguidos: una sola respuesta' });
      enFila(k, () => atenderMensaje(junto, neg)).catch((e) => { est.errores++; log('❌ mensaje', e.message); }).finally(() => g.avisar.forEach((f) => f()));
    }, CFG.agruparMs);
    AGRUPA.set(k, g);
  });
}
// 🤐 3.24 · LEY /sinbot: «/sinbot» escrito por el dueño en un chat → el asistente queda MUDO en ese chat (sin respuestas, recordatorios
//    ni preguntas), sin límite de tiempo. Otro «/sinbot» en ese chat (del dueño o del cliente) lo vuelve a activar. Nada lo salta.
const esSinbot = (t) => /^\/\s*sin\s*bot\s*$/i.test(String(t || '').trim());
const mudo = (k) => !!(MEM.sinbot && MEM.sinbot[k]) || mudoPanel(k);
// 🤐 3.59 · «Sin bot» desde el PANEL (Clientes › botón rojo): el dueño lo marca y el bot no atiende a ese cliente. El panel deja una marca de
//    hora en los ajustes (marySinBotT, sin datos de nadie); solo cuando esa marca cambia se le pide la lista a Google. Sin cambios, no gasta nada.
function mudoPanel(k) {
  const i = String(k).indexOf(':'), P = MEM.sinbotPanel && MEM.sinbotPanel[k.slice(0, i)];
  return !!(P && P.L && P.L[numeroWa(k.slice(i + 1))]);
}
const SINBOT_T = new Map();
async function sinBotAlDia(neg) {
  if (!neg || !neg.bid || Date.now() - (SINBOT_T.get(neg.bid) || 0) < 30000) return;
  SINBOT_T.set(neg.bid, Date.now());
  try {
    const r = await fetch(FS.url + '/v1/projects/' + FS.proyecto + '/databases/(default)/documents/businesses/' + encodeURIComponent(neg.bid) + '/settings/general?key=' + FS.llave + '&mask.fieldPaths=marySinBotT', { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return;
    const t = Number(deFs((((await r.json()) || {}).fields || {}).marySinBotT)) || 0;
    MEM.sinbotPanel = MEM.sinbotPanel || {};
    const P0 = MEM.sinbotPanel[neg.bid] || {};
    if (!t || (t === (P0.t || 0) && Date.now() - (P0.leida || 0) < 6 * 3600000)) return;   // sin cambios: nada (cada 6 h se repasa por si acaso)
    const g = await gas(neg, 'sinBot'); if (!g || !g.ok) return;
    const L = {}; (g.numeros || []).forEach((n) => { L[numeroWa(n)] = true; });
    MEM.sinbotPanel[neg.bid] = { t, L, leida: Date.now() }; memGuardar();
    anotar({ bid: neg.bid, que: '🤐 «Sin bot» del panel: ' + Object.keys(L).length + ' cliente(s) sin bot' });
  } catch (e) { /* queda lo último que se supo */ }
}
// 🧠 3.52 · GUARDADO INTELIGENTE: quien escribe queda en «Clientes» con su número y su nombre de WhatsApp (una vez por persona; si el dueño lo activó)
function guardarContacto(neg, c, cl) {
  if (!botDe(neg).guardado || !c.tel || cl.guardado) return;
  cl.guardado = true; memGuardar();   // se marca antes: no se repite aunque Google tarde
  gas(neg, 'guardarContacto', { phone: c.tel, nombre: c.nombre || '' })
    .then((r) => { if (r && r.nuevo) anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🧠 contacto nuevo guardado en Clientes' }); if (r && r.ok === false) { cl.guardado = false; } })
    .catch(() => { cl.guardado = false; });
}
// 🕵️ 3.49 · NÚMERO OCULTO (…@lid): WhatsApp a veces no manda el número del cliente, solo un código. Antes el bot se quedaba callado.
//    1) Se le pregunta a WAHA el número real de ese código (se guarda: la próxima vez ni se pregunta).
//    2) Si no lo consigue, igual responde EN ESE CHAT con el link de la agenda (una vez cada 12 h), para que el cliente no quede sin respuesta.
const LID_NO = new Map();   // código → cuándo se intentó sin suerte (no se insiste por 10 min)
async function telDeLid(neg, jid) {
  MEM.lids = MEM.lids || {};
  const ya = MEM.lids[neg.bid + ':' + jid]; if (ya) return ya;
  if (!esWaha(neg) || Date.now() - (LID_NO.get(jid) || 0) < 10 * 60000) return '';
  try {
    const r = await waha('get', '/api/' + encodeURIComponent(sesionDe(neg)) + '/lids/' + encodeURIComponent(jid), null, 8000);
    const pn = String((r && (r.pn || r.phone || r.jid)) || ''), tel = /@(c\.us|s\.whatsapp\.net)$/.test(pn) ? pn.split('@')[0].replace(/\D/g, '') : '';
    if (tel.length >= 10) { MEM.lids[neg.bid + ':' + jid] = tel; memGuardar(); return tel; }
  } catch (e) { /* WAHA no lo sabe o esa versión no lo trae: se responde con el link */ }
  LID_NO.set(jid, Date.now()); return '';
}
async function responderSinNumero(c, neg, k) {
  if (CFG.modo !== 'todos') { anotar({ bid: neg.bid, que: 'número oculto en modo ' + CFG.modo + ': no respondo (no sé si es un número de prueba)' }); return; }
  await botAlDia(neg);
  if (!botDe(neg).activo || mudo(k) || (MEM.humano[k] && Date.now() - MEM.humano[k] < botDe(neg).pausaMin * 60000)) { anotar({ bid: neg.bid, que: 'número oculto: el asistente está apagado o callado en ese chat' }); return; }
  MEM.lidAviso = MEM.lidAviso || {};
  if (Date.now() - (MEM.lidAviso[k] || 0) < 12 * 3600000) { anotar({ bid: neg.bid, que: 'número oculto: ya le mandé el link hace poco' }); return; }
  MEM.lidAviso[k] = Date.now(); memGuardar();
  const negocio = ((ASIS._cat.get(neg.bid) || {}).d || {}).negocio || '';
  const r = await waha('post', '/api/sendText', { session: sesionDe(neg), chatId: c.jid, text: T.sinNumero(negocio, 'https://tuagenda.vip/index.html?b=' + encodeURIComponent(neg.bid)), linkPreview: false });
  const id = r && (r.id && (r.id._serialized || r.id.id || r.id)); if (typeof id === 'string' && id) { MEM.enviados.push(id); memGuardar(); }   // para no confundirlo con el dueño escribiendo
  ULT_ENVIO.set(k, Date.now()); est.respondidos++;
  anotar({ bid: neg.bid, que: '🕵️ número oculto: le respondí con el link de la agenda' });
}
// 🆘 3.58 · LÍNEA DE SOPORTE (soporte.js): el WhatsApp personal de Alex, en la sesión «agendador-soporte» del WAHA del agendador.
//    LEY: solo se le responde a gente de las tiendas (entró por el botón «¿Necesitas ayuda?» de su panel). A nadie más, nunca.
//    De los demás chats de Alex no se anota NADA (ni número ni texto). No es una tienda: ningún reloj (estados, recordatorios…) la recorre.
const SOP = require('./soporte');
const NEG_SOP = { bid: '_soporte', instancia: SOP.SESION, sesion: SOP.SESION, motor: 'waha' };
const SOP_CFG = { activo: false, numero: '', t: 0 }, SOP_TIENDAS = new Map();
async function soporteCfg() {   // el súper panel manda: platform/public.soporte = { activo, numero }
  if (Date.now() - SOP_CFG.t < 60000) return SOP_CFG;
  SOP_CFG.t = Date.now();
  try {
    const r = await fetch(FS.url + '/v1/projects/' + FS.proyecto + '/databases/(default)/documents/platform/public?key=' + FS.llave + '&mask.fieldPaths=soporte', { signal: AbortSignal.timeout(5000) });
    if (r.ok) { const x = deFs((((await r.json()) || {}).fields || {}).soporte) || {}; SOP_CFG.activo = x.activo === true; SOP_CFG.numero = String(x.numero || '').replace(/\D/g, ''); }
  } catch (e) { /* queda lo último leído */ }
  return SOP_CFG;
}
// ¿esa tienda existe? Devuelve su nombre, o null si no existe (así un texto inventado no abre la puerta)
async function soporteTienda(bid) {
  const ya = SOP_TIENDAS.get(bid); if (ya && Date.now() - ya.t < 6 * 3600000) return ya.nombre;
  let nombre = null;
  try {
    const r = await fetch(FS.url + '/v1/projects/' + FS.proyecto + '/databases/(default)/documents/businesses/' + encodeURIComponent(bid) + '?key=' + FS.llave + '&mask.fieldPaths=name', { signal: AbortSignal.timeout(5000) });
    if (r.ok) nombre = String(deFs((((await r.json()) || {}).fields || {}).name) || bid);
    else if (r.status !== 404) return null;   // falla pasajera: no se recuerda
  } catch (e) { return null; }
  SOP_TIENDAS.set(bid, { nombre, t: Date.now() });
  return nombre;
}
// 🆘 3.59 · los números REGISTRADOS de cada tienda (dueño, WhatsApp del negocio, avisos): quien escribe desde uno de esos es dueño,
//    aunque no haya tocado el botón del panel. La lista la da el servidor de Google (una llamada cada 30 min, solo si la línea está prendida).
const SOP_GENTE = { L: {}, t: 0, tiendas: 0, nota: 'aún no la pedí' };
async function soporteGente() {
  if (Date.now() - SOP_GENTE.t < 30 * 60000) return SOP_GENTE.L;
  SOP_GENTE.t = Date.now();
  let ultimo = 'no hay ninguna tienda con bot para preguntar';
  for (const neg of negocios().slice(0, 3)) {
    try {
      const r = await gas(neg, 'soporteGente');
      if (r && r.ok && r.numeros) { SOP_GENTE.L = r.numeros; SOP_GENTE.tiendas = r.tiendas || 0; SOP_GENTE.nota = r.sinId ? r.sinId + ' tienda(s) sin identificar' : 'ok'; return SOP_GENTE.L; }
      ultimo = (r && r.motivo) || 'el servidor no la dio';
    } catch (e) { ultimo = String(e.message).slice(0, 100); }
  }
  SOP_GENTE.nota = '⚠️ ' + ultimo; SOP_GENTE.t = Date.now() - 25 * 60000;   // falló: se reintenta en 5 min (queda la lista anterior)
  return SOP_GENTE.L;
}
const memSoporte = () => (MEM.soporte = MEM.soporte || { gente: {}, callado: {} });
async function atenderSoporte(c) {
  const S = memSoporte();
  if (!c.tel && /@lid$/.test(c.jid)) c.tel = await telDeLid(NEG_SOP, c.jid);
  const tel = c.tel; if (!tel) return;                       // sin número no se sabe quién es: silencio
  const k = NEG_SOP.bid + ':' + tel;
  if (c.deMi) {   // Alex escribió a mano en el chat de alguien de una tienda → el bot se calla ahí 12 horas
    if (!S.gente[tel]) return;
    if (c.id && MEM.enviados.indexOf(c.id) === -1 && Date.now() - (ULT_ENVIO.get(k) || 0) < 20000) await new Promise((ok) => setTimeout(ok, 3000));
    if (c.id && MEM.enviados.indexOf(c.id) === -1) { S.callado[tel] = Date.now(); memGuardar(); anotar({ bid: 'soporte', chat: tel.slice(-4), que: '🙋 Alex escribió: el ayudante se calla 12 h en este chat' }); }
    return;
  }
  const cfg = await soporteCfg();
  if (!cfg.activo || !atiende(c)) return;                    // apagado en el súper panel (o Mary apagada / modo prueba): silencio
  let g = S.gente[tel];
  const bid = SOP.tiendaEnTexto(c.texto);
  if (bid) {                                                 // viene del botón «¿Necesitas ayuda?» del panel
    const nombre = await soporteTienda(bid);
    if (nombre !== null) {
      if (!g) anotar({ bid: 'soporte', chat: tel.slice(-4), que: '🆘 persona nueva de la tienda «' + bid + '»' });
      g = S.gente[tel] = Object.assign(g || { desde: Date.now() }, { bid, tienda: nombre }); delete S.callado[tel]; memGuardar();
    }
  }
  if (!g) {                                                  // 3.59: ¿escribe desde un número registrado en alguna tienda? Entonces es dueño
    const d = (await soporteGente())[numeroWa(tel)];
    if (d && d.bid) { g = S.gente[tel] = { desde: Date.now(), bid: String(d.bid), tienda: String(d.tienda || d.bid), dueno: true }; memGuardar(); anotar({ bid: 'soporte', chat: tel.slice(-4), que: '🆘 dueño reconocido por su número («' + g.bid + '»)' }); }
  }
  if (!g) return;                                            // 🔒 LEY: no es de ninguna tienda → no se responde ni se anota
  if (Date.now() - (S.callado[tel] || 0) < SOP.CALLADO_MS) return;
  const hoy = new Date().toISOString().slice(0, 10); if (g.dia !== hoy) { g.dia = hoy; g.n = 0; }
  if (g.n >= SOP.TOPE_DIA) return;
  const r = SOP.responder(g, c.media || c.audio ? '' : c.texto, g.tienda);
  g.n++; if (r.callar) S.callado[tel] = Date.now();
  if (MEM.dicho) delete MEM.dicho[k];                        // aquí sí se puede repetir (pidió el menú otra vez)
  memGuardar();
  try { await escribir(NEG_SOP, tel, r.texto); est.soporte = (est.soporte || 0) + 1; anotar({ bid: 'soporte', chat: tel.slice(-4), que: r.callar ? '🙋 pidió hablar con Alex: el ayudante se calla 12 h' : '🆘 respondí ayuda (' + g.bid + ')' }); }
  catch (e) { est.errores++; log('❌ soporte', e.message); }
}
// vincular / ver / desvincular la sesión de soporte (lo pide Alex por Telegram: /soporte …)
async function soporteSesion(accion, numero) {
  const ses = encodeURIComponent(SOP.SESION);
  const ver = async () => { try { const r = await waha('get', '/api/sessions/' + ses, null, 8000); return { estado: String(r.status || '').toUpperCase(), numero: String((r.me && r.me.id) || '').split('@')[0].replace(/\D/g, '') }; } catch (e) { return { estado: 'NO_EXISTE', numero: '' }; } };
  const borrar = async () => { await waha('post', '/api/sessions/' + ses + '/logout').catch(() => {}); await waha('delete', '/api/sessions/' + ses).catch(() => {}); };
  if (CFG.motor !== 'waha') return { ok: false, error: 'La línea de soporte necesita el WAHA del agendador.' };
  if (accion === 'desvincular') { clearTimeout(soporteSesion.t); await borrar(); anotar({ bid: 'soporte', que: '🆘 línea de soporte desvinculada' }); return { ok: true, estado: 'desvinculada' }; }
  if (accion === 'vincular') {
    const n = numeroWa(numero); if (n.length < 11) return { ok: false, error: 'Falta el número. Ejemplo: /soporte vincular 573001234567' };
    const e0 = await ver(); if (e0.estado === 'WORKING') return { ok: true, estado: 'ya estaba vinculada', numero: e0.numero };
    const webhooks = [{ url: CFG.publico + '/webhook', events: ['message.any', 'session.status'] }];
    // se le pide a WAHA que ni mire grupos, estados ni canales de ese WhatsApp (si esa versión no lo acepta, va sin eso: igual aquí se ignoran)
    const conf = [{ webhooks, ignore: { status: true, groups: true, channels: true } }, { webhooks }];
    let listo = false, falla = '';
    for (const config of conf) {
      try {
        if (e0.estado === 'NO_EXISTE' && !listo) await waha('post', '/api/sessions', { name: SOP.SESION, start: true, config });
        else { await waha('put', '/api/sessions/' + ses, { name: SOP.SESION, config }); await waha('post', '/api/sessions/' + ses + '/start').catch(() => {}); }
        listo = true; break;
      } catch (e) { falla = e.message; }
    }
    if (!listo) return { ok: false, error: 'No pude preparar la conexión: ' + falla.slice(0, 120) };
    for (let i = 0; i < 15; i++) { const e = await ver(); if (e.estado === 'WORKING' || e.estado === 'SCAN_QR_CODE') break; await new Promise((ok) => setTimeout(ok, CFG.esperaMs)); }
    let codigo = '';
    try { codigo = String((await waha('post', '/api/' + ses + '/auth/request-code', { phoneNumber: n })).code || ''); } catch (e) { await borrar(); return { ok: false, error: 'WhatsApp no dio el código: ' + e.message.slice(0, 120) }; }
    clearTimeout(soporteSesion.t);
    soporteSesion.t = setTimeout(async () => { if ((await ver()).estado !== 'WORKING') { await borrar(); anotar({ bid: 'soporte', que: '🧹 soporte: no se vinculó en 5 min, borré la conexión vacía' }); } }, 5 * 60000);
    soporteSesion.t.unref();
    anotar({ bid: 'soporte', que: '🆘 código para vincular la línea de soporte' });
    return { ok: true, estado: 'codigo', codigo, minutos: 5 };
  }
  const e = await ver(), cfg = await soporteCfg();
  return { ok: true, estado: e.estado, numero: e.numero, prendidaEnElSuperPanel: cfg.activo, numeroEnElSuperPanel: cfg.numero, personasDeTiendas: Object.keys(memSoporte().gente).length, numerosDeDuenos: Object.keys(cfg.activo ? await soporteGente() : SOP_GENTE.L).length, tiendasRevisadas: SOP_GENTE.tiendas, listaDeDuenos: SOP_GENTE.nota };
}
// 🎓 3.68 · CASOS DE ENTRENAMIENTO (orden de Alex: «usa esos datos para entrenar, sin nombres ni números, es solo entrenamiento»).
//    Cada vez que el bot le contesta a un cliente, se guarda el par «lo que escribió el cliente → lo que respondió el bot» en
//    datos/casos/AAAA-MM-DD.jsonl, ANONIMIZADO: sin nombres (del cliente, del negocio ni del equipo), sin números de teléfono, sin correos,
//    sin códigos de reserva ni links. Solo el tipo de negocio. El cartero los sube al repositorio PRIVADO y de ahí salen las pruebas del banco.
const CASOS_TOPE = parseInt(env('CASOS_TOPE', '3000'), 10), CASOS = { fecha: '', n: 0 };
// 3.69 · los apodos se colaban («Hola Margui», «Hola maryi»): la palabra que va después de un saludo se quita si no es una palabra común
const COMUNES = new Set('a al como cm cómo con de del el ella en es esta está este hay la las lo los me mi muy nada necesito no para pero por puedo que qué quiero se señor señora seño si sí soy su te tengo ti tienen tienes todo todos tu tú un una uno usted vos y ya buen buena buenas bueno buenos dia día dias días tarde tardes noche noches amiga amigo mami mamita linda lindo reina corazon corazón amor cariño gracias otra vez nuevo nueva'.split(' '));
function quitarApodos(x) {
  return x.replace(/((?:^|[^\p{L}])(?:hola+|holi|ola|buenas|buenos d[ií]as|buenas tardes|buenas noches|gracias|hey|que m[aá]s|qu[eé] tal)[\s,!.]+)([\p{L}]{3,})/giu, (m, pre, w) => (COMUNES.has(w.toLowerCase()) ? m : pre + '«Nombre»'));
}
// 3.77 · caso real (2-dic): se colaron «¡Perfecto, Geraldine!» (nombre de la cita) y «Estetica MC» (el negocio, escrito sin tilde).
//    Ahora: los nombres se buscan sin importar tildes, el nombre de la cita también cuenta, y se tapan «¡Perfecto, Fulana!» y «tu cita en X quedó».
const SIN_T = { a: '[aáàä]', e: '[eéèë]', i: '[iíìï]', o: '[oóòö]', u: '[uúùü]', n: '[nñ]' };
const patronNombre = (p) => A.sinTilde(p).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[aeioun]/g, (c) => SIN_T[c]);
// 3.80 · caso real (7-dic): se colaron «Jordan» e «Ivana» (personas que la clienta nombró). Lista de nombres comunes: se tapan donde estén,
//    con o sin mayúscula. Solo nombres que no son palabras normales (por eso no van Luz, Rosa, Paz, Sol, Flor, Ángel, Cruz…).
const NOMBRES_COMUNES = new Set('alejandra alejandro alexander alexandra alicia ana andrea andres andrés angela ángela angie antonio camila camilo carlos carolina catalina cesar césar claudia cristian daniel daniela david diana diego edwin eliana emily esteban fabian fabián felipe fernanda fernando gabriel gabriela geraldine gloria guillermo gustavo hector héctor ingrid isabel isabella ivan iván ivana jaime janeth javier jeferson jefferson jenny jessica jhon jhonatan johana john jonathan jordan jorge jose josé juan juana julian julián juliana karen karina katherine kelly laura leidy leonardo liliana lina lorena luis luisa manuel manuela marcela margarita maria maría mariana mario marta martha mateo mauricio milena miguel monica mónica natalia nicolas nicolás nicole nubia oscar óscar pablo paola patricia paula ricardo roberto rodrigo sandra santiago sara sebastian sebastián sergio sofia sofía stefany tatiana valentina valeria vanessa veronica verónica viviana wilson yeraldin yesenia yuliana yurany zulma'.split(' '));
function anonimizar(t, nombres) {
  let x = quitarApodos(String(t || ''));
  x = x.replace(/((?:^|[^\p{L}])(?:perfecto|perfecta|listo|lista|claro|genial|bien|vale|dale|ok|tranquil[ao]|con gusto|hola|gracias|ay)\s*,\s*)(\p{L}{3,}(?:\s+\p{L}{3,})?)/giu, (m, pre, w) => (/^\p{Lu}/u.test(w) && !COMUNES.has(w.split(' ')[0].toLowerCase()) ? pre + '«Nombre»' : m));
  x = x.replace(/((?:^|[^\p{L}])(?:cita|reserva|turno)\s+(?:en|con|de)\s+)(\p{Lu}[^\n.:!?•|]{1,40}?)(\s+(?:qued[oó]|fue|est[aá])(?!\p{L}))/gu, '$1«Negocio»$3');
  (nombres || []).filter((n) => n && String(n).trim().length >= 3).sort((a, b) => String(b).length - String(a).length).forEach((n) => {
    String(n).trim().split(/\s+/).concat([String(n).trim()]).filter((p) => p.length >= 3).forEach((p) => { x = x.replace(new RegExp('(^|[^\\p{L}])' + patronNombre(p) + '(?![\\p{L}])', 'giu'), '$1«Nombre»'); });
  });
  x = x.replace(/\p{L}{3,}/gu, (w) => (NOMBRES_COMUNES.has(w.toLowerCase()) ? '«Nombre»' : w));   // 3.80
  x = x.replace(/«Nombre»(?:\s+«Nombre»)+/g, '«Nombre»');
  x = x.replace(/«Nombre»(?:\s+\p{Lu}\p{Ll}{2,})+/gu, '«Nombre»');
  // 3.79 · caso real (5 y 6-dic): «Yera me dijo…», «no le habla a jikly», «donde mi mamá villa mundi»: apodos y barrios
  x = x.replace(/(^|[^\p{L}])(\p{L}{3,})(\s+(?:me|le|nos|te)\s+(?:dijo|conto|contó|mando|mandó|escribio|escribió))/giu, (m, a, w, b) => (COMUNES.has(w.toLowerCase()) ? m : a + '«Nombre»' + b));
  x = x.replace(/(\b(?:le habla a|no le habla a|habla con|hablé con|hable con|donde|de parte de)\s+)(\p{L}{3,})/giu, (m, a, w) => (COMUNES.has(w.toLowerCase()) || /^(mi|tu|su|la|el|los|las)$/i.test(w) ? m : a + '«Nombre»'));
  x = x.replace(/\b(?:[Vv]illa|[Bb]arrio|[Cc]onjunto|[Uu]rbanizaci[oó]n|[Vv]ereda|[Ss]ector)\s+\p{L}{3,}(?:\s+\p{Lu}\p{L}{2,})?/gu, '«lugar»');
  // 3.78 · caso real (3-dic): «[número] | luz granados | 33 | Veci» → un mensaje con un teléfono suele traer nombre y datos: se tapan las palabras de esa línea
  x = x.split('\n').map((ln) => (/\[número\]|«número»|\+?\d[\d\s.-]{6,}\d/.test(ln) ? ln.replace(/\p{L}{3,}/gu, (w) => (COMUNES.has(w.toLowerCase()) || /^(número|correo|nombre|link|código)$/i.test(w) ? w : '«dato»')) : ln)).join('\n');   // 3.77: el apellido o segundo nombre que sigue
  return x.replace(/https?:\/\/\S+/gi, '«link»').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '«correo»').replace(/\bR-?[A-Z0-9]{6}\b/g, '«código»')
    .replace(/(\+?\d[\d\s.-]{6,}\d)/g, '«número»').replace(/\b\d{7,}\b/g, '«número»').slice(0, 800);
}
const CASO_NEG = new Map();   // bid → { nombres del negocio y del equipo, tipo } (6 h)
async function casoNegocio(bid) {
  const ya = CASO_NEG.get(bid); if (ya && Date.now() - ya.t < 6 * 3600000) return ya;
  CL = CL || crearCL();
  const d = await CL.contexto(bid);
  const x = { t: Date.now(), tipo: String((d.st || {}).businessType || ''), nombres: [(d.st || {}).businessName, (d.biz || {}).name].concat((d.staff || []).map((s) => s.name || s.nombre)) };
  CASO_NEG.set(bid, x); return x;
}
function casoAnotar(neg, n, textoBot) {
  const k = neg.bid + ':' + n, L = ((MEM.hilo || {})[k] || []);
  const cli = L.length >= 2 ? L[L.length - 2] : null;   // el último es lo que acaba de decir el bot
  if (!cli || cli.yo || Date.now() - cli.ts > 5 * 60000) return;   // solo si es respuesta a un cliente (no avisos ni estados)
  const via = CASO_VIA.get(k) || 'regla'; CASO_VIA.delete(k);
  casoNegocio(neg.bid).catch(() => null).then((ng) => {
    if (!ng) return;   // sin los nombres del negocio no se guarda (no se arriesga a guardar un nombre)
    const hoy = ahoraLocal().fecha; if (CASOS.fecha !== hoy) Object.assign(CASOS, { fecha: hoy, n: 0 }); if (CASOS.n >= CASOS_TOPE) return;
    const cl = ASIS.cliente(k) || {}, cc = CITAS_CL.get(k);
    const nombres = [cl.nombre, cl.nombreWa].concat(ng.nombres, ((cc && cc.citas) || []).map((x) => x.nombre || x.cliente));   // 3.77: también el nombre de la cita
    const fila = { t: new Date().toISOString().slice(0, 16), tipo: ng.tipo, cliente: anonimizar(cli.t, nombres), bot: anonimizar(textoBot, nombres), via };
    const dir = path.join(CFG.datos, 'casos'); fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, hoy + '.jsonl'), JSON.stringify(fila) + '\n'); CASOS.n++;
  }).catch((e) => log('caso', e.message));
}
const CASO_VIA = new Map();   // chat → 'ia' cuando la respuesta la redactó la IA
// 🤖 3.65 · RESPUESTAS INTELIGENTES (Claude, de Anthropic). Idea copiada de Mary de Epic: las reglas van primero; la IA entiende y redacta
//    lo que las reglas no entienden, y el código decide (agendar, cancelar, cobrar siguen siendo del flujo de siempre).
//    IA_MODO: «sombra» (por defecto: piensa y lo anota en el registro, pero NO le escribe al cliente) · «activo» · «apagado».
const IA = require('./ia');
let IA_CLI = null;
const iaCli = () => IA_CLI || (IA_CLI = IA.crear({ clave: CFG.ia.clave, modelo: CFG.ia.modelo || undefined }));
const IA_USO = { fecha: '', neg: {}, chat: {}, llamadas: 0, entrada: 0, cache: 0, salida: 0 };
// una pregunta abierta: con «?» o que empieza como pregunta (solo cuenta si la IA está activa)
const ABIERTA = /\?|^(que|qué|como|cómo|cuanto|cuánto|cuanta|cuánta|donde|dónde|cuando|cuándo|hay|tienen|tiene|aceptan|reciben|puedo|se puede|hacen|manejan|incluye|atienden|venden)\b/i;
const iaAbierta = (t) => !!CFG.ia.clave && CFG.ia.modo === 'activo' && ABIERTA.test(String(t || '').trim());
const QUIETO = /^(ok|oki|okey|okay|vale|listo|dale|gracias|muchas gracias|mil gracias|bueno|perfecto|de una|si|sí|no|👍|🙏|❤️|🙌|😊)[\s.!]*$/i;
// lo último que se habló en cada chat (máximo 10 mensajes y 12 horas; sin correos ni números)
function hilo(k, yo, texto) {
  const t = String(texto || '').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[correo]').replace(/\+?\d[\d\s-]{8,}\d/g, '[número]').slice(0, 600); if (!t.trim()) return;
  MEM.hilo = MEM.hilo || {}; const L = (MEM.hilo[k] = (MEM.hilo[k] || []).filter((x) => Date.now() - x.ts < 12 * 3600000));
  L.push({ yo: !!yo, t, ts: Date.now() }); if (L.length > 10) L.splice(0, L.length - 10); memGuardar();
}
function iaPuede(neg, k) {
  if (!CFG.ia.clave || CFG.ia.modo === 'apagado') return false;
  const b = botDe(neg); if (!b.activo || !(b.ia || { activo: true }).activo) return false;
  const hoy = ahoraLocal().fecha; if (IA_USO.fecha !== hoy) Object.assign(IA_USO, { fecha: hoy, neg: {}, chat: {}, llamadas: 0, entrada: 0, cache: 0, salida: 0, comp: null, cerebro: null, fotos: null });   // 3.70: «hoy» es de verdad hoy
  if ((IA_USO.neg[neg.bid] || 0) >= CFG.ia.topeDia || (IA_USO.chat[k] || 0) >= CFG.ia.topeChat) return false;   // tope diario: el gasto no se dispara
  return true;
}
// 🧪 3.66 · copiado del informe de Mary (Epic, ESTADO 1446): en «sombra» la IA lee TODOS los mensajes, también los que resolvieron
//    las reglas, y el registro dice lo que hizo la regla y lo que habría hecho la IA. Así se mide cuánto no entiende el bot ANTES de prenderla.
//    No bloquea ni cambia nada: corre aparte, después de responder.
const REGLA_A = { agendar: 'agendar', flujo: 'agendar', cupos: 'cupos', cancelar: 'cancelar', cambiar: 'cambiar' };
function sombraTodo(neg, c, k, regla, flujo) {
  const texto = String(c.texto || '').trim();
  if (CFG.ia.modo !== 'sombra' || !texto || texto.length < 3 || c.rowId || c.audio || QUIETO.test(texto)) return;
  if (A.SALUDO.test(A.sinTilde(texto).toLowerCase()) && texto.split(/\s+/).length <= 3) return;
  if (!iaPuede(neg, k)) return;
  IA_USO.neg[neg.bid] = (IA_USO.neg[neg.bid] || 0) + 1; IA_USO.chat[k] = (IA_USO.chat[k] || 0) + 1; IA_USO.llamadas++;
  (async () => {
    CL = CL || crearCL();
    const ctx = Object.assign({ link: 'https://tuagenda.vip/index.html?b=' + encodeURIComponent(neg.bid) }, await CL.contexto(neg.bid));
    const H = ((MEM.hilo || {})[k] || []), i = H.map((x) => !x.yo && x.t === texto.slice(0, 600)).lastIndexOf(true);   // la conversación HASTA este mensaje (las reglas ya respondieron)
    const r = await iaCli().pensar({ negocio: ctx, clienteInfo: await libretaCliente(neg, c, k), historial: i > 0 ? H.slice(0, i) : [], mensaje: texto, flujo, hoy: ahoraLocal().fecha });   // 3.71: lo mismo que vería el cerebro
    if (r.gasto) { IA_USO.entrada += r.gasto.entrada; IA_USO.cache += r.gasto.cache; IA_USO.salida += r.gasto.salida; }
    if (!r.ok) return;
    const iguales = (REGLA_A[regla] || regla) === r.accion || r.accion === 'reglas' || (regla === 'flujo' && r.accion === 'elegir');
    IA_USO.comp = IA_USO.comp || { iguales: 0, distintas: 0 }; IA_USO.comp[iguales ? 'iguales' : 'distintas']++;
    const op = r.accion === 'elegir' ? ' «' + (((flujo || {}).opciones || []).find((x) => x.id === r.opcion) || { titulo: r.opcion }).titulo + '»' : '';
    const par = [r.servicio, r.fecha, r.hora].filter(Boolean).join(' ');
    anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🧪 sombra · regla: ' + regla + ' · cerebro: ' + r.accion + op + (par ? ' (' + par + ')' : '') + (iguales ? ' ✓' : ' ≠') + (r.texto ? ' «' + r.texto.slice(0, 160) + '»' : '') });
  })().catch((e) => log('sombra IA', String(e.message).slice(0, 120)));
}
async function respuestaIA(neg, c, k, info) {
  const texto = String(c.texto || '').trim();
  if (!texto || texto.length < 3 || QUIETO.test(texto) || c.media || c.audio || c.cerebro) return false;
  if (A.SALUDO.test(A.sinTilde(texto).toLowerCase()) && texto.split(/\s+/).length <= 3) return false;   // un «hola» solo: el saludo de siempre (no gasta)
  if (!iaPuede(neg, k)) return false;
  IA_USO.neg[neg.bid] = (IA_USO.neg[neg.bid] || 0) + 1; IA_USO.chat[k] = (IA_USO.chat[k] || 0) + 1; IA_USO.llamadas++;
  let r;
  try {
    CL = CL || crearCL();
    const ctx = Object.assign({ link: 'https://tuagenda.vip/index.html?b=' + encodeURIComponent(neg.bid) }, await CL.contexto(neg.bid));
    const historial = ((MEM.hilo || {})[k] || []).slice(0, -1);   // el último es este mismo mensaje
    r = await iaCli().pensar({ negocio: ctx, clienteInfo: { nombre: ASIS.cliente(k).nombre || info.cliente || '', citas: info.citas || [] }, historial, mensaje: texto });
  } catch (e) { est.errores++; log('❌ IA', neg.bid, String(e.message).slice(0, 160)); anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🤖 IA no respondió (' + String(e.status || e.name || 'error') + '): sigo con lo de siempre' }); return false; }
  if (r.gasto) { IA_USO.entrada += r.gasto.entrada; IA_USO.cache += r.gasto.cache; IA_USO.salida += r.gasto.salida; }
  if (!r.ok) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🤖 IA: ' + r.motivo + ' → lo de siempre' }); return false; }
  if (CFG.ia.modo !== 'activo') { IA_USO.comp = IA_USO.comp || { iguales: 0, distintas: 0 }; IA_USO.comp.noEntendio = (IA_USO.comp.noEntendio || 0) + 1; anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🤖 IA (prueba, no se envió · las reglas no lo entendieron) → ' + r.accion + (r.texto ? ': «' + r.texto.slice(0, 220) + '»' : '') + (r.preguntaDueno ? ' · al dueño: «' + r.preguntaDueno.slice(0, 120) + '»' : '') }); return false; }
  const de = (t) => anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🤖 IA ' + t });
  if (r.accion === 'nada') { de('no hacía falta responder'); return true; }
  if (r.accion === 'responder') { CASO_VIA.set(k, 'ia'); await escribir(neg, c.tel, r.texto); de('respondió'); return true; }
  if (r.accion === 'dueno') {
    await escribir(neg, c.tel, r.texto || 'Déjame confirmarlo con el negocio y te aviso por aquí 🙏');
    const ok = await avisarDueno(neg, c, k, r.preguntaDueno || texto, ASIS.cliente(k).nombre || info.cliente);
    de('lo pasó al dueño' + (ok ? '' : ' (sin número de avisos: queda en el registro)') + ': «' + (r.preguntaDueno || texto).slice(0, 120) + '»'); return true;
  }
  // agendar · cupos · cancelar · cambiar → el flujo de siempre, con sus listas y revisiones
  const frase = { agendar: 'quiero agendar una cita', cupos: 'qué cupos hay hoy', cancelar: 'quiero cancelar mi cita', cambiar: 'quiero cambiar mi cita' }[r.accion];
  const res = await ASIS.manejar(neg, Object.assign({}, c, { k, texto: frase, rowId: '' }));
  if (!res) { if (r.texto) { await escribir(neg, c.tel, r.texto); de('respondió (el flujo no aplicaba)'); return true; } return false; }
  de('lo llevó a ' + r.accion); return true;
}
// 🧠 3.71 · EL CEREBRO (copiado de Mary de Epic: cerebro 521, encendido allá el 30-nov para preguntas y ventas).
//    Con la IA en «activo», cada mensaje ESCRITO lo lee primero el cerebro (no las reglas): ve la libreta del cliente, la conversación y
//    la lista que tiene abierta, y elige UNA acción de una lista cerrada. El código revisa la acción y la hace con el flujo de siempre.
//    Las reglas siguen igual para los toques de lista, los números, los saludos solos y cuando el cerebro dice «reglas» o falla.
//    Nunca aparta ni cancela solo: «elegir ✅ Sí, apártalo» exige que el mensaje no traiga un «no / mejor / pero» (A.NIEGA).
const COBRO = /\b(cuota|cuotas|me debe|me debes|le debes|deuda|prestamo|interes del|el capture de la cuota|la plata que|el pago de la cuota)\b/;
const FIRMES = /^(ap:(?!otra)|ok:si$|can:si$|dob:\d|dobq:|otra:cancelar$)/;   // opciones que apartan, confirman o cancelan
const PASOS_REGLA = ['nombre', 'nombreOtra', 'correo', 'motivoCancelar'];    // ahí el cliente escribe un dato: lo toman las reglas
const CITAS_CL = new Map();                                                    // chat → { t, citas } (2 min: no se le pregunta a Google cada mensaje)
function quiereCerebro(neg, c, k) {
  if (CFG.ia.modo !== 'activo' || !CFG.ia.clave || c.rowId || c.audio || c.media) return false;
  const texto = String(c.texto || '').trim(), t = A.sinTilde(texto).toLowerCase(), conv = (MEM.conv || {})[k];
  if (texto.length < 2 || /^\d{1,2}$/.test(t)) return false;
  if (conv && PASOS_REGLA.includes(conv.paso)) return false;
  const ops = (conv && conv.opciones) || [];
  const lim = (x) => A.sinTilde(String(x)).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
  if (ops.some((o) => lim(o.titulo) === lim(texto) || lim(texto).startsWith(lim(o.titulo) + ' '))) return false;   // tocó/copió una opción tal cual
  if (!ops.length && (QUIETO.test(texto) || (A.SALUDO.test(t) && texto.split(/\s+/).length <= 3))) return false;   // «hola» u «ok» sin lista: lo de siempre (no gasta)
  return iaPuede(neg, k);
}
async function libretaCliente(neg, c, k) {
  const cl = ASIS.cliente(k), x = CITAS_CL.get(k);
  let citas = x && Date.now() - x.t < 2 * 60000 ? x.citas : null;
  if (!citas) { try { citas = ((await gas(neg, 'chat', { phone: c.tel })) || {}).citas || []; } catch (e) { citas = []; } CITAS_CL.set(k, { t: Date.now(), citas }); }
  const fav = Object.values(cl.combos || {}).sort((a, b) => b.n - a.n)[0];
  return { nombre: cl.nombre || cl.nombreWa || '', visitas: cl.visitas || 0, habitual: fav ? fav.servicio + (fav.con ? ' con ' + fav.con : '') + ' (' + fav.n + ' vez/veces)' : '', citas };
}
// 🔔 3.78 · caso real (3-dic): un vecino que vendía almuerzos escribió 7 veces y al dueño le llegaron varios avisos seguidos del mismo chat.
//    Ahora: máximo UN aviso al dueño por chat cada 2 horas. Lo que llegue en medio se guarda y va junto en un solo aviso al cumplirse las 2 h.
const AVISO_CADA = 2 * 3600000;
async function avisoAlDueno(neg, c, k, texto) {
  const av = (await botFresco(neg, 10 * 60000)).avisos || {};
  if (!(av.activo && av.numero)) return false;
  MEM.avisoDueno = MEM.avisoDueno || {}; const x = MEM.avisoDueno[k] = MEM.avisoDueno[k] || { t: 0, pend: [] };
  if (Date.now() - x.t < AVISO_CADA) { x.pend.push(String(texto).slice(0, 300)); if (x.pend.length > 8) x.pend.shift(); x.bid = neg.bid; x.tel = c.tel; memGuardar(); anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🔔 aviso al dueño guardado (ya se le avisó de este chat hace menos de 2 h; va junto después)' }); return true; }
  x.t = Date.now(); x.pend = []; memGuardar();
  await escribir(neg, av.numero, texto).catch((e) => log('aviso dueño', e.message));
  return true;
}
async function tickAvisosDueno() {
  for (const [k, x] of Object.entries(MEM.avisoDueno || {})) {
    if (!x.pend || !x.pend.length || Date.now() - x.t < AVISO_CADA) continue;
    const neg = negocios().find((n) => n.bid === x.bid); if (!neg) { delete MEM.avisoDueno[k]; continue; }
    const av = (await botFresco(neg, 10 * 60000)).avisos || {}; const L = x.pend; x.pend = []; x.t = Date.now(); memGuardar();
    if (av.activo && av.numero) await escribir(neg, av.numero, '📝 *Más mensajes del mismo chat* (…' + String(x.tel || '').slice(-4) + ', en las últimas 2 horas):\n\n' + L.map((t, i) => { const p = t.split('\n').filter(Boolean); return (i + 1) + '. ' + p[0].replace(/\*/g, '') + (p[1] ? '\n   ' + p[1] : ''); }).join('\n')).catch((e) => log('aviso dueño', e.message));
  }
}
async function avisarDueno(neg, c, k, pregunta, nombre) {
  return avisoAlDueno(neg, c, k, '🤔 *Un cliente pregunta algo que tu asistente no sabe*\n' + (nombre || 'Cliente') + ' (…' + c.tel.slice(-4) + '): «' + String(pregunta).slice(0, 300) + '»\n\nRespóndele tú por WhatsApp. Si es algo que se repite, agrégalo en tu panel › WhatsApp Bot › «Lo que tu asistente debe saber».');
}
// lo que sabe del negocio: lo del panel (Firestore); si la base no responde, el catálogo de Google (servicios y precios) para no quedar ciego
async function contextoCerebro(neg) {
  CL = CL || crearCL();
  try { return await CL.contexto(neg.bid); } catch (e) {
    const cat = await ASIS.catalogoDe(neg);
    return { st: { businessName: cat.negocio || '' }, staff: (cat.staff || []).map((x) => ({ name: x.nombre })),
      servicios: [].concat(...(cat.categorias || []).map((g) => g.servicios.map((x) => ({ name: x.nombre, priceCOP: x.precio, minutes: x.min, category: g.nombre })))) };
  }
}
const FOTO_PIDE = /(me (la|lo|las|los) (puedo|puedes|pueden|podes|podrias|podrian) hacer|(se|me) (puede|pueden|podria) hacer|(puedes|pueden|podrias|haces|hacen|manejas|manejan) (esta|este|estas|estos|eso|esto|asi|algo asi|igual|ese diseno|este diseno)|\b(esta|este|asi|igualita?|este diseno|ese diseno)\s*\?|cuanto (vale|cuesta|sale|cobras|cobran) (esta|este|eso|esto|asi|algo asi)|quiero (esta|este|asi|algo asi|unas asi|unos asi|igual))/;
const LINK_REF = /https?:\/\/(?:www\.|vm\.|m\.)?(?:instagram\.com|tiktok\.com|facebook\.com|fb\.watch|pinterest\.\w+|pin\.it|youtu\.be|youtube\.com)\S*/i;
const LINK_REF_G = new RegExp(LINK_REF.source, 'gi');
const NO_VOY = /(no (voy a|vamos a)? ?(poder )?(ir|llegar|asistir)\b|no (puedo|podre|podria|alcanzo a) (ir|llegar|asistir)|no (alcanzo|llego)\b|(me )?(enferme|enfermo|enferma)\b|amaneci (con|mal|enferm)|vomit|fiebre|me siento (muy )?mal|estoy (muy )?(mal|enferm)|tuve un (accidente|problema|inconveniente))/;
// 🤒 3.77 · avisarle al dueño (una vez por cita al día) que la clienta dice que no puede ir
async function avisoNoVa(neg, c, k) {
  let citas = (CITAS_CL.get(k) || {}).citas;
  if (!citas) { try { citas = ((await gas(neg, 'chat', { phone: c.tel })) || {}).citas || []; } catch (e) { citas = []; } CITAS_CL.set(k, { t: Date.now(), citas }); }
  const cita = citas[0]; if (!cita) return;
  MEM.noVa = MEM.noVa || {}; const marca = (cita.code || '') + '|' + ahoraLocal().fecha;
  if (MEM.noVa[k] === marca) return; MEM.noVa[k] = marca; memGuardar();
  const av = (await botFresco(neg, 10 * 60000)).avisos || {}, cl = ASIS.cliente(k);
  const quien = cl.nombre || cita.nombre || cl.nombreWa || 'Un cliente';
  if (av.activo && av.numero) await escribir(neg, av.numero, '🤒 *' + quien + ' dice que no puede ir a su cita*\n📅 ' + cita.dia + ' · ' + cita.hora + (cita.servicio ? ' · ' + cita.servicio : '') + '\n💬 «' + String(c.texto || '').slice(0, 200) + '»\n\nLa cita sigue activa: escríbele para cambiarla o cancelarla.');
  anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🤒 dice que no puede ir (' + cita.dia + ' ' + cita.hora + ') → aviso al dueño' + (av.activo && av.numero ? '' : ' (sin número de avisos: queda en el registro)') });
}
const FOTO_PAGO = /(pag|transfer|consign|comprobante|abono|nequi|bancolombia|davivienda|daviplata|bre-?b|llave|recibo)/;
// 📸 3.76 · ¿la foto es un pago? (Alex: «vi varios screenshots tomados como pago y no lo eran»). La IA SOLO mira si es un comprobante.
//    Si no lo es: no se registra como pago y se le pasa al dueño. Sin llave, apagada, sin tope, si falla o si es un PDF: como antes (se toma como pago).
async function fotoEsPago(neg, c, k, b64) {
  if (!CFG.ia.clave || CFG.ia.modo === 'apagado' || /pdf/.test(c.mime || '') || !iaPuede(neg, k) || typeof iaCli().clasificarFoto !== 'function') return true;
  IA_USO.neg[neg.bid] = (IA_USO.neg[neg.bid] || 0) + 1; IA_USO.chat[k] = (IA_USO.chat[k] || 0) + 1; IA_USO.llamadas++;
  let r; try { r = await iaCli().clasificarFoto({ base64: b64, mime: String(c.mime || '').split(';')[0], texto: c.texto || '' }); } catch (e) { log('foto IA', String(e.message).slice(0, 120)); return true; }
  if (r.gasto) { IA_USO.entrada += r.gasto.entrada; IA_USO.cache += r.gasto.cache; IA_USO.salida += r.gasto.salida; }
  IA_USO.fotos = IA_USO.fotos || {}; if (r.ok) IA_USO.fotos[r.tipo] = (IA_USO.fotos[r.tipo] || 0) + 1;
  if (!r.ok || r.tipo === 'pago') { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '📸 la IA vio la foto: ' + (r.ok ? 'es un pago' : 'no supo (se toma como pago)') + (r.que ? ' («' + r.que + '»)' : '') }); return true; }
  anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '📸 la IA vio la foto: NO es un pago (' + r.tipo + (r.que ? ': ' + r.que : '') + ') → no se registra como comprobante' });
  await fotoAlDueno(neg, c, k, c.texto || (r.tipo === 'diseno' ? '(mandó la foto de un diseño, sin texto)' : '(mandó una imagen, sin texto)'), r.tipo);
  return false;
}
async function fotoAlDueno(neg, c, k, texto, tipo) {
  const otra = tipo === 'otra';
  await escribir(neg, c.tel, tipo === 'link' ? '📎 Recibido. Déjame preguntarle al negocio y te aviso por aquí 🙏' : otra ? '📷 Recibido. Se lo paso al negocio y te responden por aquí 🙏' : '📷 Recibido. Déjame preguntarle al negocio si te lo pueden hacer y te aviso por aquí 🙏');
  const cl = ASIS.cliente(k);
  const av = { activo: await avisoAlDueno(neg, c, k, (tipo === 'link' ? '📎 *Un cliente mandó un link de referencia*\n' : otra ? '📷 *Un cliente mandó una imagen (no es un pago)*\n' : '📷 *Un cliente mandó una foto y pregunta si se la pueden hacer*\n') + (cl.nombre || cl.nombreWa || 'Cliente') + ' (…' + c.tel.slice(-4) + '): «' + String(texto || '').slice(0, 200) + '»\n\nMira la foto en el chat del negocio y respóndele tú.') }; av.numero = av.activo;
  anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: (tipo === 'link' ? '📎 link de referencia' : '📷 foto') + ' con pregunta («' + String(texto || '').slice(0, 60) + '») → al dueño' + (av.activo && av.numero ? '' : ' (sin número de avisos: queda en el registro)') });
  MEM.chats[k] = { t: Date.now(), firma: 'foto-dueno' }; memGuardar();
}
const ddmm = (f) => f.slice(8, 10) + '/' + f.slice(5, 7);
async function cerebro(neg, c, k, ca) {
  c.cerebro = true;   // ya pensó: la IA de respaldo (respuestaIA) no vuelve a gastar en este mensaje
  IA_USO.neg[neg.bid] = (IA_USO.neg[neg.bid] || 0) + 1; IA_USO.chat[k] = (IA_USO.chat[k] || 0) + 1; IA_USO.llamadas++;
  const texto = String(c.texto || '').trim(), conv = (MEM.conv || {})[k], hoy = ahoraLocal().fecha;
  const de = (q) => anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🧠 cerebro ' + q });
  let r, lib;
  try {
    const ctx = Object.assign({ link: 'https://tuagenda.vip/index.html?b=' + encodeURIComponent(neg.bid) }, await contextoCerebro(neg));
    lib = await libretaCliente(neg, c, k);
    const H = ((MEM.hilo || {})[k] || []).slice(0, -1), ultBot = H.filter((x) => x.yo).pop();
    const flujo = conv && (conv.opciones || []).length ? { pregunta: ultBot ? ultBot.t : '', opciones: conv.opciones } : null;
    r = await iaCli().pensar({ negocio: ctx, clienteInfo: lib, historial: H, mensaje: texto, flujo, hoy });
  } catch (e) { est.errores++; log('❌ cerebro', neg.bid, String(e.message).slice(0, 160)); de('no respondió (' + String(e.status || e.name || 'error') + '): siguen las reglas'); return null; }
  if (r.gasto) { IA_USO.entrada += r.gasto.entrada; IA_USO.cache += r.gasto.cache; IA_USO.salida += r.gasto.salida; }
  if (!r.ok) { de('falló (' + r.motivo + '): siguen las reglas'); return null; }
  IA_USO.cerebro = IA_USO.cerebro || {}; IA_USO.cerebro[r.accion] = (IA_USO.cerebro[r.accion] || 0) + 1;
  if (!r.noCliente && r.accion === 'dueno' && COBRO.test(A.sinTilde(texto).toLowerCase())) r.noCliente = true;   // 3.79: cobros y cuotas nunca son de citas
  if (r.noCliente) { MEM.noCliente = MEM.noCliente || {}; MEM.noCliente[k] = Date.now(); memGuardar(); de('dice que NO es cliente: después de esta respuesta se queda callado 12 h en este chat'); }
  const t = A.sinTilde(texto).toLowerCase();
  const via = 'cerebro:' + r.accion + (r.opcion ? ' ' + r.opcion : '') + (r.fecha ? ' ' + r.fecha : '') + (r.hora ? ' ' + r.hora : '');   // 3.73: el caso guardado dice qué decidió (para el seguimiento diario)
  const correr = async (extra) => ASIS.manejar(neg, Object.assign({}, ca, { rowId: '' }, extra));
  const puente = async () => { if (r.texto) { CASO_VIA.set(k, via); await escribir(neg, c.tel, r.texto); } };
  if (r.accion === 'reglas') { de('→ reglas'); return null; }
  if (r.accion === 'nada') { de('no hacía falta responder'); return 'cerebro: nada'; }
  if (r.accion === 'responder') { if (!r.texto) return null; CASO_VIA.set(k, via); await escribir(neg, c.tel, r.texto); de('respondió'); return 'cerebro: respondió'; }
  if (r.accion === 'dueno') {
    CASO_VIA.set(k, via); await escribir(neg, c.tel, r.texto || 'Déjame confirmarlo con el negocio y te aviso por aquí 🙏');
    const ok = await avisarDueno(neg, c, k, r.preguntaDueno || texto, lib && lib.nombre);
    de('lo pasó al dueño' + (ok ? '' : ' (sin número de avisos: queda en el registro)') + ': «' + (r.preguntaDueno || texto).slice(0, 120) + '»'); return 'cerebro: al dueño';
  }
  if (r.accion === 'cancelar' && conv && conv.paso === 'cancelarSeguro') { r.accion = 'elegir'; r.opcion = 'can:si'; }
  if (r.accion === 'elegir') {
    const o = ((conv && conv.opciones) || []).find((x) => x.id === r.opcion);
    if (!o) { de('eligió una opción que no está en la lista («' + r.opcion + '»): siguen las reglas'); return null; }
    if (FIRMES.test(o.id) && A.NIEGA.test(t)) { de('quería «' + o.titulo + '» pero el mensaje dice no/mejor/pero: no lo hago'); return null; }   // el código verifica
    CASO_VIA.set(k, via); await puente();
    const res = await correr({ rowId: o.id, texto: o.titulo });
    de('eligió «' + o.titulo + '»'); return res ? 'cerebro: eligió' : null;
  }
  if (['agendar', 'cupos', 'cancelar', 'cambiar'].includes(r.accion)) {
    const fechaOk = r.fecha && r.fecha >= hoy && r.fecha <= sumarDiasF(hoy, 60);
    const cat = await ASIS.catalogoDe(neg).catch(() => null);
    const servs = cat ? [].concat(...(cat.categorias || []).map((x) => x.servicios)) : [];
    const sv = r.servicio && servs.find((s) => A.sinTilde(s.nombre).toLowerCase() === A.sinTilde(r.servicio).toLowerCase());
    let frase;
    if (r.accion === 'cancelar') { if (MEM.conv) delete MEM.conv[k]; frase = 'quiero cancelar mi cita'; }   // sale el «¿Deseas cancelarla o reagendarla?» (nunca cancela de una)
    else if (r.accion === 'cambiar') { if (MEM.conv) delete MEM.conv[k]; frase = 'quiero cambiar mi cita'; }
    else if (r.accion === 'agendar' && fechaOk && r.hora) frase = 'quiero agendar ' + (sv ? sv.nombre + ' ' : '') + 'el ' + ddmm(r.fecha) + ' a las ' + r.hora;
    else if (fechaOk) frase = 'que cupos hay el ' + ddmm(r.fecha);
    else if (r.accion === 'agendar') frase = 'quiero agendar' + (sv ? ' ' + sv.nombre : '');
    else frase = 'que cupos hay hoy';
    CASO_VIA.set(k, via); if (['cancelar', 'cambiar'].includes(r.accion)) await puente();   // 3.78: con agendar/cupos sin frase de puente: la lista dice el día de verdad (caso 3-dic: «para hoy jueves» y salió el viernes)
    const res = await correr({ texto: frase });
    if (!res) { if (!r.texto) return null; de(r.accion + ': el flujo no aplicaba (solo la frase)'); return 'cerebro: respondió'; }
    de('→ ' + r.accion + ' («' + frase + '»)'); return 'cerebro: ' + r.accion;
  }
  return null;
}
function sumarDiasF(f, n) { const [y, m, d] = f.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); }
// ⏳ 3.79 · caso real (6-dic, 11 p. m.): Google no respondió y dos mensajes recibieron «😅 Tuve un problema para revisar tu cita» con el link
//    (uno era un chisme que no era para el bot). Orden de Alex: «que esto no pase nunca más». Ahora:
//    · si el mensaje es de citas (estaba agendando, pide cita, cupos, cancelar, cambiar o una hora) → «⏳ Dame un momento, ya te reviso 🙏»
//      (una vez cada 30 min) y el bot lo vuelve a intentar solo cada 2 minutos (hasta 5 veces). Si Google sigue caído, recién ahí el link.
//    · si no es de citas → no responde nada (queda en el registro).
const ES_CITA = /agend|reserv|apart|cupo|cita|turno|hora|cancel|cambi|reagend|disponib|mañana|manana|hoy|lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo/;
async function googleFallo(neg, c, k, agendando) {
  const t = A.sinTilde(String(c.texto || '')).toLowerCase(), deCitas = agendando || !!c.rowId || ES_CITA.test(t) || (A.SALUDO.test(t) && t.split(' ').length <= 4);
  MEM.reintentos = MEM.reintentos || {};
  const viejo = MEM.reintentos[k], n = c.reintento ? (viejo ? viejo.n : 1) : 0;
  if (!deCitas) { anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '⏳ Google no respondió; el mensaje no es de citas: no respondo' }); MEM.chats[k] = { t: Date.now(), firma: 'error' }; memGuardar(); return; }
  if (n >= 5) {   // ~10 min sin Google: ahí sí el link (sin preguntarle a Google)
    delete MEM.reintentos[k];
    const link = 'https://tuagenda.vip/index.html?b=' + encodeURIComponent(neg.bid);
    try { await escribir(neg, c.tel, T.demora(link)); } catch (e2) { /* nada */ }
    if (MEM.conv) delete MEM.conv[k]; MEM.chats[k] = { t: Date.now(), firma: 'error' }; memGuardar(); return;
  }
  MEM.momento = MEM.momento || {};
  if (!c.reintento && Date.now() - (MEM.momento[k] || 0) > 30 * 60000) { MEM.momento[k] = Date.now(); try { await escribir(neg, c.tel, '⏳ Dame un momento, ya te reviso 🙏'); } catch (e2) { /* nada */ } }
  MEM.reintentos[k] = { bid: neg.bid, n: n + 1, t: Date.now(), c: { tel: c.tel, jid: c.jid, texto: c.texto, rowId: c.rowId || '', nombre: c.nombre || '', interactivo: c.interactivo || false } };
  anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '⏳ Google no respondió: lo intento otra vez en 2 min (' + (n + 1) + '/5)' });
  memGuardar();
}
async function tickReintentos() {
  for (const [k, x] of Object.entries(MEM.reintentos || {})) {
    if (Date.now() - x.t < 110000) continue;
    const neg = negocios().find((n) => n.bid === x.bid); if (!neg) { delete MEM.reintentos[k]; continue; }
    x.t = Date.now(); memGuardar();
    const c = Object.assign({}, x.c, { reintento: true, llegada: Date.now() });
    await atenderMensaje(c, neg).catch((e) => log('reintento', e.message));
    if (MEM.reintentos[k] && MEM.reintentos[k].t === x.t && MEM.reintentos[k].n === x.n) delete MEM.reintentos[k];   // salió bien (no volvió a fallar)
  }
}
async function atenderMensaje(c, neg) {
  if (!c.tel && !c.deMi && /@lid$/.test(c.jid)) c.tel = await telDeLid(neg, c.jid);
  const k = neg.bid + ':' + (c.tel || c.jid);
  await sinBotAlDia(neg);   // 3.59
  if (!c.deMi && c.texto && !c.reintento) hilo(k, false, c.texto);
  if (!c.reintento && !c.deMi && MEM.reintentos && MEM.reintentos[k]) { delete MEM.reintentos[k]; memGuardar(); }   // 3.79: escribió algo nuevo: manda lo nuevo (no se repite lo viejo)   // 3.65 (3.79: un reintento no se vuelve a anotar)
  if (await respuestaDelDueno(c, neg)) return;   // 🔔 3.47: el dueño aprobó o rechazó un pago respondiendo 1 o 2
  if (esSinbot(c.texto)) {
    MEM.sinbot = MEM.sinbot || {};
    if (mudo(k)) { delete MEM.sinbot[k]; memGuardar(); anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '🔊 /sinbot: el asistente vuelve a atender este chat (' + (c.deMi ? 'el negocio' : 'el cliente') + ')' }); return; }
    if (!c.deMi) { anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '/sinbot del cliente sin estar mudo: no hace nada' }); return; }
    MEM.sinbot[k] = { desde: Date.now() }; if (MEM.conv) delete MEM.conv[k]; memGuardar();
    anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '🤐 /sinbot: el asistente queda mudo en este chat hasta otro /sinbot' }); return;
  }
  if (mudo(k)) { if (!c.deMi) anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '🤐 mudo por /sinbot' }); return; }
  // 👆 3.8: el dueño tocó una opción de la lista DESDE el celular del negocio → el asistente la hace para ese cliente
  //        (p. ej. «Ver cupos» en el chat de Marianna → a Marianna le llegan los cupos). No cuenta como «el dueño escribió».
  // 3.9: WAHA a veces avisa el toque del negocio SIN la opción (solo el texto «🕐 Ver cupos…»): se reconoce por el título,
  //      comparándolo con la última lista que el asistente le mandó a ese cliente
  if (c.deMi && !c.rowId && c.texto) {
    const cv = MEM.conv && MEM.conv[k], l0 = normal(String(c.texto).split('\n')[0]);
    const op = cv && (cv.opciones || []).find((o) => normal(o.titulo) === l0);
    if (op) c.rowId = op.id;
  }
  if (c.deMi && c.rowId) {
    await botAlDia(neg);
    if (!botDe(neg).activo || !c.tel) return;
    if (MEM.humano) delete MEM.humano[k];
    contar(neg.bid, 'listas', c.tel);
    anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '👆 el negocio tocó «' + (c.texto || c.rowId).split('\n')[0] + '»: lo hago para el cliente' });
    try { await ASIS.manejar(neg, { k, tel: c.tel, texto: '', rowId: c.rowId, nombre: '' }); }
    catch (e) { est.errores++; log('❌ asistente (opción del negocio)', e.message); }
    return;
  }
  if (c.deMi) {   // 🙋 el dueño escribió a mano en este chat (no fue Mary): Mary se hace a un lado
    // 1.1: ¿es el eco de lo que Mary acaba de mandar? Si Mary escribió hace poco, se espera 3 s a que Evolution le confirme el id del envío
    if (c.id && MEM.enviados.indexOf(c.id) === -1 && Date.now() - (ULT_ENVIO.get(k) || 0) < 20000) await new Promise((ok) => setTimeout(ok, 3000));
    if (c.id && MEM.enviados.indexOf(c.id) === -1) { MEM.humano[k] = Date.now(); memGuardar(); anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'dueño escribió: se calla ' + botDe(neg).pausaMin + ' min' }); }
    return;
  }
  est.recibidos++;
  if (!c.tel) {
    if (/@lid$/.test(c.jid) && esWaha(neg)) { try { await responderSinNumero(c, neg, k); } catch (e) { est.errores++; anotar({ bid: neg.bid, que: 'número oculto: no pude responder (' + String(e.message).slice(0, 80) + ')' }); } }
    else anotar({ bid: neg.bid, que: 'mensaje sin número (' + (c.jid.split('@')[1] || '?') + '): no respondo' });
    return;
  }
  if (!atiende(c)) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: CFG.modo === 'apagado' ? 'Mary está apagada' : 'modo prueba: no es un número de prueba' }); return; }
  await botAlDia(neg);
  if (!botDe(neg).activo) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'asistente apagado en el panel' }); return; }
  const pausadoPorDueno = !!(MEM.humano[k] && Date.now() - MEM.humano[k] < botDe(neg).pausaMin * 60000);
  if (pausadoPorDueno) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'callada: el dueño escribió hace poco' }); return; }
  const prev = MEM.chats[k] || {};
  contar(neg.bid, 'mensajes', c.tel); if (c.rowId) contar(neg.bid, 'listas', c.tel);   // 📊 3.37: reporte del bot
  // 📷 3.74 · caso real (29-nov): «¿Esta me la puedo hacer??» con la foto de un diseño → el bot no ve fotos: se lo pasa al dueño
  //    (antes: la foto se tomaba como comprobante de pago y la pregunta recibía el menú; la IA en el examen decía «¡Claro que sí!»).
  if (c.media) { MEM.foto = MEM.foto || {}; MEM.foto[k] = Date.now(); hilo(k, false, '📷 [el cliente mandó una foto]'); }
  const tf = A.sinTilde(String(c.texto || '')).toLowerCase();
  if (FOTO_PIDE.test(tf) && !FOTO_PAGO.test(tf) && (c.media || (MEM.foto && Date.now() - (MEM.foto[k] || 0) < 15 * 60000))) { await fotoAlDueno(neg, c, k, c.texto); return; }
  // 📎 3.77 · un link de Instagram/TikTok/video como referencia → igual que una foto: al dueño (antes: «no puedo abrir enlaces»)
  if (!c.media && LINK_REF.test(String(c.texto || '')) && String(c.texto || '').replace(LINK_REF_G, '').trim().split(/\s+/).filter(Boolean).length <= 8) { await fotoAlDueno(neg, c, k, c.texto, 'link'); return; }
  // 🤒 3.77 · caso real (2-dic): «no voy a poder ir hoy, amanecí con vómito» → la cita seguía activa y el dueño no se enteraba. Ahora le llega un aviso
  //    (la cita NO se cancela sola; el bot le sigue respondiendo a la clienta como siempre).
  if (!c.media && NO_VOY.test(tf)) avisoNoVa(neg, c, k).catch((e) => log('aviso no va', e.message));
  // 🤫 3.78 · caso real (3-dic): un vecino que vendía almuerzos recibió 7 respuestas. Si el cerebro dijo que NO es cliente, el bot se calla 12 h
  //    en ese chat (si escribe para pedir una cita o tocar una lista, vuelve a atender).
  if (!c.rowId && MEM.noCliente && Date.now() - (MEM.noCliente[k] || 0) < 12 * 3600000 && !A.QUIERE_AGENDAR.test(tf) && !A.QUIERE_CUPOS.test(tf)) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🤫 no es cliente (lo dijo el cerebro): no respondo' }); return; }
  // 📸 foto del pago
  if (c.media) {
    est.fotos++;
    let b64 = c.base64;
    if (!b64 && c.mediaUrl) { try { b64 = await bajarMediaWaha(c.mediaUrl); } catch (e) { log('foto WAHA:', e.message); } }
    if (!b64 && !esWaha(neg)) { try { const r = await evo('post', '/chat/getBase64FromMediaMessage/' + encodeURIComponent(neg.instancia), { message: { key: { id: c.id } }, convertToMp4: false }, 45000); b64 = String(r.base64 || ''); } catch (e) { log('foto:', e.message); } }
    if (!b64) return;
    if (!(await fotoEsPago(neg, c, k, b64))) return;   // 📸 3.76: un pantallazo que no es un pago ya no se toma como comprobante
    const r = await gas(neg, 'proof', { phone: c.tel, image: 'data:' + c.mime.split(';')[0] + ';base64,' + b64.replace(/^data:[^,]+,/, '') }).catch((e) => ({ ok: false, error: e.message }));
    if (r.ok && r.ya) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'otra foto del mismo pago (ya estaba en revisión)' }); }
    else if (r.ok) { MEM.revPend = MEM.revPend || {}; MEM.revPend[neg.bid] = Date.now() + 48 * 3600000; memGuardar();   // 2.5: hay una captura esperando al dueño
      await escribir(neg, c.tel, T.fotoRecibida(r.cita)); anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'foto del pago → ' + r.cita.code + ' ' + r.cita.status }); }
    else if (r.motivo === 'sin_cita_pendiente') { if (!prev.t || Date.now() - prev.t > CFG.silencioMin * 60000) { const info = await gas(neg, 'info'); await escribir(neg, c.tel, T.fotoSinCita(info)); } }
    else { est.errores++; anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'foto: ' + (r.error || r.motivo) }); }
    MEM.chats[k] = { t: Date.now(), firma: 'foto' }; memGuardar();
    return;
  }
  // 👂 3.13: nota de voz → texto (el oído del agendador) → se atiende como si la hubiera escrito
  if (c.audio && botDe(neg).audios !== false) {
    const oido = await escuchar(neg, c);
    if (oido) { c.texto = oido; c.audio = false; anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🎤 escuché: «' + oido.slice(0, 80) + '»' }); }
  }
  // 🛑 3.5: freno anti-bots / publicidad / mensajes repetidos
  if ((c.texto || c.interactivo) && !c.reintento) {   // 3.79: el reintento no pasa por el freno (sería «el mismo mensaje»)
    MEM.robot = MEM.robot || {};
    const h = MEM.robot[k] = MEM.robot[k] || { textos: [], pausa: false };
    h.textos = (h.textos || []).filter((x) => Array.isArray(x) && Date.now() - x[1] < 12 * 3600000);
    if (!h.textos.length) h.pausa = false;
    const enFlujo = !!(MEM.conv && MEM.conv[k] && MEM.conv[k].paso !== 'menu');
    const f = frenoRobot({ texto: c.texto, rowId: c.rowId, interactivo: c.interactivo, enFlujo, ultimoEnvio: ULT_ENVIO.get(k), ahora: c.llegada || Date.now(), hist: h });   // 3.6: la hora en que LLEGÓ (no después de esperar)
    const tn = normal(c.texto);
    if (tn) { const ya = h.textos.find((x) => x[0] === tn); if (ya) ya[1] = Date.now(); else { h.textos.push([tn, Date.now()]); if (h.textos.length > 15) h.textos.shift(); } }   // 3.28: guarda la ÚLTIMA vez que lo dijo
    h.t = Date.now(); h.pausa = f.pausa; memGuardar();
    if (!f.responder) { if (MEM.conv) delete MEM.conv[k]; anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '🛑 pausado: ' + f.motivo }); return; }
    if (f.motivo) anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '▶️ ' + f.motivo });
  }
  // 🤖 3.0: agendamiento en curso, «¿hay cupos?», «quiero una cita», opción de lista o audio → lo atiende el asistente
  if (c.texto || c.rowId || c.audio) {
    if (c.nombre && /^[\p{L}][\p{L} .'-]{1,40}$/u.test(String(c.nombre).trim())) { const cl = ASIS.cliente(k); if (cl.nombreWa !== c.nombre) { cl.nombreWa = String(c.nombre).trim(); memGuardar(); } }   // 3.33: el nombre de WhatsApp queda guardado (para el «¿Seguimos?» y el recordatorio)
    guardarContacto(neg, c, ASIS.cliente(k));   // 3.52: guardado inteligente (si el dueño lo activó)
    const ca = { k, tel: c.tel, texto: c.texto, rowId: c.rowId, audio: c.audio, nombre: c.nombre };
    let r = null;
    if (quiereCerebro(neg, c, k)) {   // 🧠 3.71: el cerebro lee primero
      let rc = null; try { rc = await cerebro(neg, c, k, ca); } catch (e) { log('❌ cerebro', e.message); }
      if (rc) { MEM.chats[k] = { t: Date.now(), firma: rc, n: 1 }; memGuardar(); return; }
    }
    const vAntes = (MEM.conv || {})[k], hAntes = ((MEM.hilo || {})[k] || []).filter((x) => x.yo).pop();
    const flujoAntes = vAntes && (vAntes.opciones || []).length && !PASOS_REGLA.includes(vAntes.paso) ? { pregunta: hAntes ? hAntes.t : '', opciones: vAntes.opciones.slice() } : null;
    try { r = await ASIS.manejar(neg, ca); if (r && r !== 'suspendida') sombraTodo(neg, c, k, r, flujoAntes); }   // 🧪 3.66: en prueba, la IA también lee lo que resolvieron las reglas (para comparar)
    catch (e) {
      est.errores++; log('❌ asistente', neg.bid, e.message); anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '❌ falló el asistente: ' + String(e.message).slice(0, 120) });
      // 3.28: si estaba agendando, SIEMPRE se le avisa (antes se quedaba mudo porque «ya le había respondido hace poco»)
      const agendando = !!(MEM.conv && MEM.conv[k] && MEM.conv[k].paso && MEM.conv[k].paso !== 'menu');
      await googleFallo(neg, c, k, agendando); return; }
    if (r === 'suspendida') { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'agenda suspendida: no respondo' }); return; }
    if (r) { MEM.chats[k] = { t: Date.now(), firma: r, n: 1 }; memGuardar(); anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: { flujo: 'agendando por WhatsApp', cupos: 'le mostré los cupos', agendar: 'empezó a agendar', audio: 'audio: le pedí que escriba' }[r] || r }); return; }
  }
  if (!c.texto) return;
  // 3.69 · «a listo ok» (caso real 27-nov) recibía el saludo completo con los cupos: un acuse suelto, si ya se habló hoy, no se responde
  if (A.esAcuse(c.texto) && prev.t && Date.now() - prev.t < 12 * 3600000) { anotar({ bid: neg.bid, chat: (c.tel || '').slice(-4), que: '👍 «' + String(c.texto).slice(0, 20) + '» suelto: no hace falta responder' }); return; }
  const reciente = prev.t && Date.now() - prev.t < CFG.silencioMin * 60000;
  if (reciente && !PREGUNTA.test(c.texto) && !iaAbierta(c.texto)) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'callada (ya le respondí hace poco)' }); return; }   // atajo: ni se consulta a Google (no va a responder)
  let info;
  // 3.52: si no sabemos quién es, se busca en los Clientes del negocio CADA VEZ que escribe (con 10 min de respiro). Antes era una vez al día:
  //       si el dueño corregía el número en el panel, el bot no se enteraba hasta el otro día.
  const cl0 = ASIS.cliente(k), buscarNombre = !cl0.nombre && Date.now() - (cl0.nombreBuscadoT || 0) > 10 * 60000;
  if (buscarNombre) { cl0.nombreBuscadoT = Date.now(); memGuardar(); }
  guardarContacto(neg, c, cl0);
  try { info = await gas(neg, 'chat', Object.assign({ phone: c.tel }, buscarNombre ? { conNombre: 1 } : {})); }   // 3.30: si no sabemos su nombre, Google lo busca en los clientes del negocio
  catch (e) { est.errores++; log('❌ chat', neg.bid, e.message); await googleFallo(neg, c, k, false); return; }
  if (!info.activo) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'agenda suspendida: no respondo' }); return; }   // agenda suspendida: el dueño atiende
  const firma = (info.citas || []).map((x) => x.code + x.status).join(',') || 'sin';
  if (!debeResponder({ texto: c.texto, pausadoPorDueno, reciente, citas: info.citas, repetido: prev.firma === firma && prev.n >= 2, abierta: iaAbierta(c.texto) })) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: 'callada (' + (info.citas.length ? 'ya tiene su cita' : 'ya le respondí') + ')' }); return; }
  if (info.cliente && !ASIS.cliente(k).nombre && /^[\p{L}][\p{L} .'-]{1,40}$/u.test(info.cliente)) { ASIS.cliente(k).nombre = info.cliente; memGuardar(); }   // 3.30: el nombre que ya tiene en el negocio
  // 🤖 3.65 · lo que las reglas no entendieron: Claude lo lee con el contexto del negocio y del cliente
  const ia = await respuestaIA(neg, c, k, info);
  if (ia) { MEM.chats[k] = { t: Date.now(), firma: 'ia' }; memGuardar(); return; }
  // 💬 3.77 · caso real (2-dic): la clienta seguía contando que estaba enferma y le llegó el saludo frío con su cita. Si el cerebro venía
  //    conversando con ella (últimos 30 min) y esto no es pedir cita ni cupos, las reglas NO interrumpen con el menú.
  const tq = A.sinTilde(String(c.texto || '')).toLowerCase();
  if (String(prev.firma || '').startsWith('cerebro') && Date.now() - (prev.t || 0) < 30 * 60000 && !A.QUIERE_AGENDAR.test(tq) && !A.QUIERE_CUPOS.test(tq)) { anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: '💬 conversación personal con el cerebro: no la interrumpo con el menú' }); return; }
  const sal = ASIS.saludo(k, info.negocio, c.nombre, !botDe(neg).saludoDiario);   // «Hola 👋 Soy el asistente de…» solo la primera vez del día (o siempre, si el dueño lo apaga)
  if (info.citas && info.citas.length) await escribir(neg, c.tel, T.conCita(info, sal));
  else if (botDe(neg).agendar || botDe(neg).cupos) await ASIS.menu(neg, { k, tel: c.tel, texto: c.texto }, T.sinCita(info, sal), info.negocio);
  else await escribir(neg, c.tel, T.sinCita(info, sal, true));
  MEM.chats[k] = { t: Date.now(), firma, n: prev.firma === firma ? (prev.n || 1) + 1 : 1 }; memGuardar();
  anotar({ bid: neg.bid, chat: c.tel.slice(-4), que: info.citas.length ? 'tiene ' + info.citas.length + ' cita(s)' : 'link para agendar' });
}

// ---------- pagos del correo ----------
const vistos = C.Vistos(CFG.datos);
async function revisarCorreos() {
  if (CFG.modo === 'apagado') return;
  for (const neg of negocios()) {
    if (!neg.correo || !neg.correo.host) continue;
    try {
      await C.revisarBuzon(neg, vistos, async (p) => {
        est.pagosLeidos++;
        const r = await gas(neg, 'pago', Object.assign({ prueba: CFG.modo === 'prueba' ? CFG.prueba : null }, p));   // 1.1: en prueba solo citas de tus números
        anotar({ bid: neg.bid, que: 'pago ' + T.cop(p.amount) + (p.payer ? ' de ' + p.payer : '') + ' → ' + (r.ok ? r.code : (r.repetido ? 'ya visto' : r.motivo)) });
        if (r.ok && r.cita && r.antes !== 'confirmed') { est.pagosConfirmados++; if (r.cita.whatsapp && atiende({ tel: numeroWa(r.cita.whatsapp) })) await escribir(neg, r.cita.whatsapp, T.pagoConfirmado(r.cita)).catch((e) => log('aviso pago:', e.message)); }
      }, log);
    } catch (e) { est.errores++; log('❌ correo', neg.bid, e.message); }
  }
}

// ---------- estados con los cupos ----------
const IMG = new Map();   // id → { png, t } (Evolution las baja por dentro; se borran a los 30 min)
function guardarImg(png) { const id = Math.random().toString(36).slice(2) + Date.now().toString(36); IMG.set(id, { png, t: Date.now() }); for (const [k, v] of IMG) if (Date.now() - v.t > 30 * 60000) IMG.delete(k); return CFG.publico + '/img/' + id + '.png'; }
async function armarEstado(neg, tipo) {
  const d = await gas(neg, 'cupos', { dias: tipo === 'semana' ? 7 : 2 });
  if (tipo === 'semana') return { d, png: E.png(E.svgSemana(d, d.dias)), caption: E.textoSemana(d) };
  // 3.1: si hoy ya no hay cupos, el estado es el de mañana (si el dueño lo deja así); si tampoco hay, no se publica
  let dia = d.dias[0];
  if (tipo === 'hoy' && !(dia && dia.libres && dia.libres.length)) dia = botDe(neg).estados.manana && d.dias[1] && d.dias[1].libres.length ? d.dias[1] : null;
  if (!dia) return { d, png: null, caption: '', dia: null };
  return { d, dia, png: E.png(E.svgHoy(d, dia)), caption: E.textoHoy(d, dia) };
}
function quienVeEstados(modo, prueba) {
  if (modo === 'apagado') return null;
  if (modo === 'prueba') return { allContacts: false, statusJidList: prueba.map((n) => numeroWa(n) + '@s.whatsapp.net') };
  return { allContacts: true };
}
async function publicarEstado(neg, tipo) {
  const quien = quienVeEstados(CFG.modo, CFG.prueba);
  if (!quien) return { ok: false, motivo: 'Mary está apagada' };
  if (!E.letras()) return { ok: false, motivo: '⚠️ el servidor no puede dibujar letras: NO publiqué (saldría en blanco)' };   // 3.57
  const { d, png, caption: cap0, dia } = await armarEstado(neg, tipo);
  if (!d.activo) return { ok: false, motivo: 'la agenda del negocio no está activa' };
  MEM.piePrueba = MEM.piePrueba || {};
  const conPie = !!d.prueba && MEM.piePrueba[neg.bid] !== ahoraLocal().fecha;   // 🚀 3.38: prueba gratis → la invitación en UN estado al día
  const caption = cap0 + (conPie ? E.PIE_PRUEBA : '');
  if (tipo === 'hoy' && !png) return { ok: false, motivo: 'no hay cupos hoy ni mañana: no publiqué' };
  await enviarEstado(neg, quien, png, caption);
  // 3.51: el mismo estado queda en la página de la tienda (hasta la medianoche si es de cupos de hoy; la semana, 24 h)
  const a0 = ahoraLocal(), [h0, m0] = a0.hm.split(':').map(Number);
  await aLaPagina(neg, tipo === 'semana' ? 'semana' : 'hoy', png, tipo === 'semana' ? 'Cupos de la semana' : 'Cupos de hoy', tipo === 'semana' ? 24 : Math.max(1, 24 - h0 - m0 / 60));
  if (conPie) { MEM.piePrueba[neg.bid] = ahoraLocal().fecha; memGuardar(); }
  est.estados++; anotar({ bid: neg.bid, que: 'estado ' + tipo + ' publicado' + (dia && dia !== d.dias[0] ? ' (cupos de mañana)' : '') + aQuienes() });
  return { ok: true };
}
async function enviarEstado(neg, quien, png, caption) {
  const url = guardarImg(png);
  try {
    // 3.1: WAHA solo conoce a quien escribió hace poco → el estado va a TODOS los clientes del negocio (sus números)
    let para = quien.allContacts ? null : quien.statusJidList.map((j) => j.replace('@s.whatsapp.net', '@c.us'));
    if (!para && esWaha(neg)) { const A = await audienciaDe(neg); if (A.L.length) para = A.L.map((n) => n + '@c.us'); ENVIO_ESTADO.de = A.de; }   // 3.51: clientes + quienes le han escrito + su libreta
    ENVIO_ESTADO.n = para ? para.length : 0; ENVIO_ESTADO.fallo = '';
    if (esWaha(neg)) await waha('post', '/api/' + encodeURIComponent(sesionDe(neg)) + '/status/image', Object.assign({ file: { mimetype: 'image/png', url }, caption }, para ? { contacts: para } : {}), 120000);
    else await evo('post', '/message/sendStatus/' + encodeURIComponent(neg.instancia), Object.assign({ type: 'image', content: url, caption }, quien), 120000);
  }
  catch (e) { if (!/timeout|aborted|524|504/i.test(e.message)) throw e; ENVIO_ESTADO.fallo = 'WhatsApp tardó en confirmar'; }   // ⏳ publicar a muchos contactos tarda: Evolution lo sigue haciendo solo
}
// 🖼️ 3.51 · el estado del bot también va a los estados de la página (una llamada a Google por imagen; si falla, el de WhatsApp ya salió igual)
async function aLaPagina(neg, id, png, label, horas) {
  if (CFG.modo !== 'todos' || botDe(neg).estados.pagina === false) return;
  try { const r = await gas(neg, 'historia', { id, label, horas, img: 'data:image/png;base64,' + Buffer.from(png).toString('base64') }); if (r && r.ok === false) anotar({ bid: neg.bid, que: 'estado en la página: ' + r.motivo }); }
  catch (e) { anotar({ bid: neg.bid, que: 'estado en la página falló: ' + String(e.message).slice(0, 80) }); }
}
// 3.50 · para el registro: a cuántos contactos se mandó el último estado y si WhatsApp confirmó (antes solo decía «publicado»)
const ENVIO_ESTADO = { n: 0, fallo: '', de: '' };
const aQuienes = () => (ENVIO_ESTADO.n ? ' · a ' + ENVIO_ESTADO.n + ' contacto' + (ENVIO_ESTADO.n === 1 ? '' : 's') + (ENVIO_ESTADO.de ? ' (' + ENVIO_ESTADO.de + ')' : '') : ' · a todos los contactos') + (ENVIO_ESTADO.fallo ? ' · ⚠️ ' + ENVIO_ESTADO.fallo : '');
// 📲 3.43 · ESTADO «CÓMO AGENDAR»: 2 imágenes seguidas (pasos 1-2 y 3-4) con el nombre, servicios, equipo y horas reales.
//    Los datos salen de la base (cuposLocal.guia): no gasta llamadas de Google. Sale en todos los planes (prueba incluida).
const GUIA = require('./guia');
async function publicarGuia(neg) {
  const quien = quienVeEstados(CFG.modo, CFG.prueba);
  if (!quien) return { ok: false, motivo: 'Mary está apagada' };
  if (!E.letras()) return { ok: false, motivo: '⚠️ el servidor no puede dibujar letras: NO publiqué (saldría en blanco)' };   // 3.57
  CL = CL || crearCL();
  const D = await CL.guia(neg.bid);
  if (D.biz && D.biz.status && D.biz.status !== 'active') return { ok: false, motivo: 'la agenda del negocio no está activa' };
  const info = GUIA.datosGuia(Object.assign({}, D, { link: 'https://tuagenda.vip/index.html?b=' + encodeURIComponent(neg.bid) }));
  for (let p = 1; p <= GUIA.PARTES; p++) {   // en orden: primero los pasos 1-2, después 3-4
    const pngG = E.png(GUIA.svgGuia(info, p, E.marcaAgua));
    await enviarEstado(neg, quien, pngG, GUIA.textoGuia(info, p));
    await aLaPagina(neg, 'guia' + p, pngG, 'Cómo agendar ' + p + '/' + GUIA.PARTES, 24);
    if (p < GUIA.PARTES) await esperar(CFG.guiaEspacioMs);
  }
  est.estados++; anotar({ bid: neg.bid, que: 'estado «cómo agendar» publicado (' + GUIA.PARTES + ' imágenes)' + aQuienes() });
  return { ok: true };
}
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
const CONTACTOS = new Map();   // bid → { L, t } (6 h)
async function contactosDe(neg) {
  const x = CONTACTOS.get(neg.bid); if (x && Date.now() - x.t < 6 * 3600000) return x.L;
  let L = [], B = []; try { const r = (await gas(neg, 'contactos')) || {}; L = r.numeros || []; B = r.bloqueados || []; } catch (e) { L = (x && x.L) || []; B = (x && x.B) || []; }
  CONTACTOS.set(neg.bid, { L, B, t: Date.now() }); return L;
}
// 📣 3.51 · A QUIÉN LE LLEGAN LOS ESTADOS DEL BOT. Antes solo a los Clientes del panel (un público pequeño). Ahora se juntan TRES fuentes,
//    para llegar casi al mismo público que cuando el dueño sube un estado a mano:
//      1) los clientes del panel   2) quienes le han escrito al negocio (memoria del bot + chats de WhatsApp)   3) la libreta de contactos del WhatsApp
//    Sin bloqueados, sin el propio número y con tope (ESTADOS_TOPE, 1500). Si el dueño apaga «a todos mis contactos», vuelve a ser solo la fuente 1.
//    Los números de prueba de Alex van siempre (para poder revisar cualquier tienda). Se guarda 6 h.
const AUDIENCIA = new Map();
const telDe = (id) => { const m = String(id || '').match(/^(\d{10,15})(?::\d+)?@(c\.us|s\.whatsapp\.net)$/); return m ? m[1] : ''; };
async function audienciaDe(neg) {
  const amplio = botDe(neg).estados.todos !== false;
  const x = AUDIENCIA.get(neg.bid); if (x && x.amplio === amplio && Date.now() - x.t < 6 * 3600000) return x.v;
  const clientes = (await contactosDe(neg)).map(numeroWa), bloq = new Set(((CONTACTOS.get(neg.bid) || {}).B || []).map(numeroWa));
  let chats = [], libreta = [], mio = '';
  if (amplio) {
    chats = Object.keys(MEM.clientes || {}).filter((k) => k.startsWith(neg.bid + ':')).map((k) => numeroWa(k.slice(neg.bid.length + 1)));
    const s = encodeURIComponent(sesionDe(neg));
    try { const me = await waha('get', '/api/sessions/' + s, null, 8000); mio = telDe((me && me.me && me.me.id) || ''); } catch (e) { /* no importa */ }
    try { const r = await waha('get', '/api/' + s + '/chats?limit=1500&sortBy=conversationTimestamp&sortOrder=desc', null, 20000); chats = chats.concat((Array.isArray(r) ? r : []).map((c) => telDe(c && (c.id && c.id._serialized || c.id)))); } catch (e) { /* esa versión no lo trae: quedan los de la memoria */ }
    try { const r = await waha('get', '/api/contacts/all?session=' + s + '&limit=5000', null, 20000); libreta = (Array.isArray(r) ? r : []).filter((c) => c && c.isMyContact !== false && !c.isGroup).map((c) => telDe(c.id && c.id._serialized || c.id)); } catch (e) { /* sin libreta: quedan las otras dos fuentes */ }
  }
  const vistos = new Set(), L = [], cuenta = { clientes: 0, chats: 0, libreta: 0 };
  const meter = (lista, de) => lista.forEach((n) => { if (n && n.length >= 11 && n !== mio && !bloq.has(n) && !vistos.has(n) && L.length < CFG.estadosTope) { vistos.add(n); L.push(n); cuenta[de]++; } });
  meter(clientes, 'clientes'); meter(chats, 'chats'); meter(libreta, 'libreta');
  CFG.prueba.map(numeroWa).forEach((n) => { if (n.length >= 11 && !vistos.has(n)) { vistos.add(n); L.push(n); } });
  const de = amplio ? cuenta.clientes + ' clientes, ' + cuenta.chats + ' que le han escrito, ' + cuenta.libreta + ' de su libreta' : 'solo clientes del panel';
  const v = { L, de, cuenta }; AUDIENCIA.set(neg.bid, { v, amplio, t: Date.now() }); return v;
}
// 3.1 · qué estados tocan ahora (función pura, con pruebas): máximo 2 al día a las horas del panel, cada uno una sola vez
function estadosQueTocan(cfg, a, hechos, bid) {
  const e = cfg || {}, out = [];
  if (e.activo === false) return out;
  const horas = (e.horas || ['11:00']).filter((h) => /^\d{2}:\d{2}$/.test(h)).slice(0, 2);
  const fin = (h) => { const [H, M] = h.split(':').map(Number); const t = Math.min(H * 60 + M + 180, 21 * 60); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  horas.forEach((h) => { const k = bid + ':hoy@' + h; if (a.hm >= h && a.hm < fin(h) && hechos[k] !== a.fecha) out.push({ tipo: 'hoy', k }); });
  if (e.semanal && a.dow === 1 && a.hm >= '07:00' && a.hm < '12:00' && hechos[bid + ':semana'] !== a.fecha) out.push({ tipo: 'semana', k: bid + ':semana' });
  return out;
}
function ahoraLocal() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: CFG.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { fecha: p.year + '-' + p.month + '-' + p.day, hm: (p.hour === '24' ? '00' : p.hour) + ':' + p.minute, dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
}
async function tickEstados() {
  if (CFG.modo === 'apagado') return;
  const a = ahoraLocal();
  if (a.hm < '06:30' || a.hm > '21:00') return;
  for (const neg of negocios()) {
    if (neg.estados && neg.estados.activo === false) continue;   // apagado a mano en negocios.json
    const bot = await botAlDia(neg);   // 3.23: lo que el dueño eligió en su panel (de la base, cada minuto como mucho)
    if (!bot.activo) continue;
    const tareas = estadosQueTocan(bot.estados, a, MEM.estados, neg.bid);
    for (const [n, t] of tareas.entries()) {
      MEM.estados[t.k] = a.fecha; memGuardar();   // una sola vez al día aunque falle (no reintenta en bucle sobre WhatsApp)
      try { const r = await publicarEstado(neg, t.tipo); if (!r.ok) anotar({ bid: neg.bid, que: 'estado ' + t.tipo + ': ' + r.motivo }); }
      catch (e) { est.errores++; log('❌ estado', neg.bid, t.tipo, e.message); anotar({ bid: neg.bid, que: 'estado ' + t.tipo + ' falló: ' + e.message.slice(0, 120) }); }
      if (n < tareas.length - 1) await new Promise((ok) => setTimeout(ok, 60000));
    }
    // 📲 3.43 · «Cómo agendar»: a la hora elegida, cada N días; si ya salió el de cupos en este minuto, va después
    MEM.guia = MEM.guia || {};
    if (GUIA.guiaToca(bot.guia, a, MEM.guia[neg.bid])) {
      MEM.guia[neg.bid] = a.fecha; memGuardar();   // una vez aunque falle (no reintenta en bucle)
      if (tareas.length) await esperar(60000);
      try { const r = await publicarGuia(neg); if (!r.ok) anotar({ bid: neg.bid, que: 'estado «cómo agendar»: ' + r.motivo }); }
      catch (e) { est.errores++; log('❌ estado guía', neg.bid, e.message); anotar({ bid: neg.bid, que: 'estado «cómo agendar» falló: ' + e.message.slice(0, 120) }); }
    }
  }
}

// ---------- recordatorios por WhatsApp ----------
// 🔁 3.32 · RECORDATORIO DE SERVICIO: a los clientes cuya última visita fue hace N días (lo elige el dueño) se les escribe
//    «Ya van 3 semanas desde tu último Corte con Gabriel. ¿Te agendo de nuevo?». Una vez al día desde las 10:00,
//    máximo 20 y con unos minutos entre uno y otro (si WhatsApp ve muchos mensajes de golpe, puede bloquear el número).
async function tickVolver(aCualquierHora) {
  if (CFG.modo === 'apagado') return;
  const a = ahoraLocal(); if (!aCualquierHora && (a.hm < '10:00' || a.hm > '18:00')) return;
  MEM.volver = MEM.volver || {};
  for (const neg of negocios()) {
    if (MEM.volver[neg.bid] === a.fecha) continue;
    const bot = await botAlDia(neg);
    await sinBotAlDia(neg);   // 3.63: «Sin bot» del panel al día antes de escribirle a nadie
    if (!bot.activo || !bot.volver || !bot.volver.activo || !bot.volver.dias) continue;
    MEM.volver[neg.bid] = a.fecha; memGuardar();   // una sola vez al día aunque falle
    try {
      const r = await gas(neg, 'volver', { max: 20 });
      const L = (r.clientes || []).filter((x) => atiende({ tel: numeroWa(x.whatsapp) }) && !mudo(neg.bid + ':' + numeroWa(x.whatsapp)) && !(MEM.conv && MEM.conv[neg.bid + ':' + numeroWa(x.whatsapp)]));
      if (!L.length) continue;
      await gas(neg, 'volverAvisado', { codes: L.map((x) => x.code) });   // marcado antes de mandar: nunca se le escribe dos veces por la misma visita
      L.forEach((x, i) => setTimeout(() => {
        ASIS.ofrecerVolver(neg, numeroWa(x.whatsapp), x, r.negocio).then(() => { contar(neg.bid, 'volverEnv'); }).then(() => anotar({ bid: neg.bid, chat: numeroWa(x.whatsapp).slice(-4), que: '🔁 recordatorio de servicio (' + x.diasDesde + ' días)' }))
          .catch((e) => log('volver', x.code, e.message));
      }, i * CFG.volverEspacioMs));
      anotar({ bid: neg.bid, que: '🔁 recordatorio de servicio: ' + L.length + ' cliente(s) hoy' });
    } catch (e) { est.errores++; log('❌ volver', neg.bid, e.message); }
  }
}
// ⏰ 3.33 · RETOMAR: el cliente empezó a agendar y lleva 30 min sin elegir nada → «¿Seguimos con tu cita?» (una sola vez).
//    De noche (9:00 p. m. a 7:00 a. m.) no: se le escribe a las 7:00 si sigue pendiente. Nunca si el dueño habla en ese chat o hay /sinbot.
async function tickRetomar(aCualquierHora) {
  if (CFG.modo === 'apagado' || !MEM.conv) return;
  const a = ahoraLocal(); if (!aCualquierHora && (a.hm < '07:00' || a.hm >= '21:00')) return;
  const ahora = Date.now();
  for (const [k, conv] of Object.entries(MEM.conv)) {
    if (!ASIS.porRetomar(conv, ahora)) continue;
    const i = k.indexOf(':'), bid = k.slice(0, i), tel = k.slice(i + 1), neg = negocios().find((x) => x.bid === bid);
    if (!neg || !atiende({ tel }) || mudo(k) || (MEM.humano && MEM.humano[k] && ahora - MEM.humano[k] < botDe(neg).pausaMin * 60000)) continue;
    if (!(await botAlDia(neg)).activo) continue;
    conv.retomado = true; memGuardar();   // una sola vez aunque falle
    try { await ASIS.retomar(neg, tel, conv); contar(bid, 'retomarEnv'); anotar({ bid, chat: tel.slice(-4), que: '⏰ lo retomé: «¿Seguimos con tu cita?» (llevaba 30 min sin elegir)' }); }
    catch (e) { log('retomar', k, e.message); }
  }
}
async function tickRecordatorios(aCualquierHora) {
  const hm = ahoraLocal().hm; if (!aCualquierHora && (hm < '05:00' || hm > '21:30')) return;   // 2.5: de noche no hay citas próximas: no se gasta cupo
  for (const neg of negocios()) {
    const min = Number(neg.recordatorioMin == null ? 120 : neg.recordatorioMin); if (!min) continue;
    if (!(await botAlDia(neg)).activo) continue;   // 3.23: asistente apagado en el panel → sin recordatorios
    await sinBotAlDia(neg);   // 3.63: la lista «Sin bot» del panel al día ANTES de recordar (no solo cuando el cliente escribe)
    try {
      const r = await gas(neg, 'proximas', { minutos: min });
      if (!r.info || !r.info.activo) continue;
      for (const c of r.citas || []) {   // 1.1: cada cita por su lado; una que falla no frena las demás ni se repite cada 5 min
        if (!atiende({ tel: numeroWa(c.whatsapp) })) continue;
        // 3.63 · el panel muestra cómo terminó cada recordatorio: enviado · fallo (con motivo) · sinbot
        if (mudo(neg.bid + ':' + numeroWa(c.whatsapp))) { await gas(neg, 'recordada', { code: c.code, estado: 'sinbot' }).catch((e) => log('recordada', c.code, e.message)); continue; }   // 3.24: /sinbot
        let estado = 'enviado', motivo = '';
        try {
          const bot = botDe(neg);
          await escribir(neg, c.whatsapp, T.recordatorio(c, r.info, bot)); est.recordatorios++; anotar({ bid: neg.bid, que: 'recordatorio ' + c.code });
          if (bot.recordatorioConfirmar || bot.cambios) ASIS.trasRecordatorio(neg, numeroWa(c.whatsapp), c);
        }
        catch (e) {
          if (!e.permanente) { log('recordatorio', c.code, e.message); continue; }
          estado = 'fallo'; motivo = /inv[aá]lido/.test(e.message) ? 'el número está incompleto o mal escrito' : 'ese número no tiene WhatsApp o está mal escrito';
          anotar({ bid: neg.bid, que: 'recordatorio ' + c.code + ' no se pudo: ' + e.message });
        }
        await gas(neg, 'recordada', { code: c.code, estado, motivo }).catch((e) => log('recordada', c.code, e.message));
      }
      // 3.14 · el mismo cliente con 2 citas que se cruzan → «Tienes 2 citas… ¿deseas cancelar una de las dos?» (una sola vez)
      for (const d of r.dobles || []) {
        const tel = numeroWa(d.whatsapp);
        if (!atiende({ tel }) || !botDe(neg).cambios || mudo(neg.bid + ':' + tel)) continue;
        try { await ASIS.preguntarDobles(neg, tel, d, r.info.negocio); anotar({ bid: neg.bid, chat: tel.slice(-4), que: '👀 tiene ' + d.citas.length + ' citas que se cruzan: le pregunté cuál cancelar' }); }
        catch (e) { log('dobles', e.message); continue; }
        await gas(neg, 'dobleAvisado', { codes: d.citas.map((x) => x.code) }).catch((e) => log('dobleAvisado', e.message));
      }
    } catch (e) { est.errores++; log('❌ recordatorios', neg.bid, e.message); }
  }
}

// ---------- decisiones del dueño sobre las capturas (aprobó o rechazó en Telegram) ----------
// 2.5 · CUPO DE GOOGLE: solo se pregunta por las decisiones del dueño cuando de verdad hay capturas esperando
//        (antes se preguntaba cada 45 s por cada negocio, todo el día: miles de llamadas a Google).
async function tickRevisadas() {
  const P = MEM.revPend || {};
  for (const neg of negocios()) {
    if (!P[neg.bid] || P[neg.bid] < Date.now()) { if (P[neg.bid]) { delete P[neg.bid]; memGuardar(); } continue; }
    try {
      const r = await gas(neg, 'revisadas');
      if (!(r.citas || []).length && Number(r.pendientes || 0) === 0) { delete P[neg.bid]; memGuardar(); continue; }
      for (const c of r.citas || []) {
        c.linkAgenda = r.info.link;
        if (c.whatsapp && atiende({ tel: numeroWa(c.whatsapp) })) {
          try { await escribir(neg, c.whatsapp, T.decision(c)); }
          catch (e) { if (!e.permanente) { log('decisión', c.code, e.message); continue; } }
        }
        await gas(neg, 'avisada', { code: c.code }).catch((e) => log('avisada', c.code, e.message));
        anotar({ bid: neg.bid, que: 'captura ' + (c.decision === 'approved' ? 'aprobada' : 'rechazada') + ' por el dueño → avisé ' + c.code });
      }
    } catch (e) { est.errores++; log('❌ revisadas', neg.bid, e.message); }
  }
}

// ---------- 📲 CONECTAR WHATSAPP DESDE EL PANEL (sin abrir el VPS a internet) ----------
// El panel deja un pedido en Google y una marca pública en platform/public.maryWaPend (solo el id del negocio y la hora).
// Aquí se lee esa marca cada 5 s; si hay algo nuevo se pide el detalle a Google (con la clave de Mary) y se atiende en NUESTRO Evolution.
const FS = { url: env('FS_URL', 'https://firestore.googleapis.com'), proyecto: env('FS_PROYECTO', 'agendador-alex'), llave: env('FS_LLAVE', 'AIzaSyC8J-JbGWo-eTx4p5M8PS8PRQIhH8HK0-A') };
const EVENTOS = ['MESSAGES_UPSERT', 'CONNECTION_UPDATE', 'QRCODE_UPDATED'];
const atendidos = new Map();   // bid → hora del último pedido atendido
// 🔔 3.47 · AVISOS AL DUEÑO POR WHATSAPP: el servidor deja una cola y una bandera pública; aquí se recoge (una llamada a Google SOLO cuando hay avisos)
//    y se le escribe a su número personal desde el WhatsApp del negocio. Un comprobante por revisar se aprueba respondiendo 1 (o 2 para rechazar).
const avisados = new Map();
async function entregarAvisos(bid, t) {
  if (!/^[a-z0-9][a-z0-9-]{1,29}$/.test(bid) || !t || Date.now() - t > 6 * 3600000 || avisados.get(bid) === t) return;
  avisados.set(bid, t);
  const conBot = negocios().find((n) => n.bid === bid), neg = conBot || { bid };   // las notificaciones de la app van aunque la tienda no tenga bot de WhatsApp
  const r = await gas(neg, 'avisos');
  if (!(r.avisos || []).length) return;
  const num = String(r.numero || '').replace(/\D/g, ''), subs = r.subs || [];
  let nWa = 0, nPush = 0; const bajas = [];
  for (const a of r.avisos) {
    if (conBot && num && a.wa !== false && CFG.modo !== 'apagado') {
      const cola = a.code ? '\n\n👉 Responde *1* para APROBAR el pago o *2* para rechazarlo.\n(La captura la ves en tu panel, en Agenda.)' : '';
      try { await escribir(neg, num, '🔔 ' + a.texto + cola); nWa++; if (a.code) { MEM.avisoPago = MEM.avisoPago || {}; MEM.avisoPago[bid] = { code: a.code, numero: num, t: Date.now() }; memGuardar(); } }
      catch (e) { log('aviso wa', bid, e.message); }
    }
    // 🔔 3.55 · notificación de la app en cada celular que la activó
    if (subs.length) {
      const L = String(a.texto || '').split('\n').map((x) => x.trim()).filter(Boolean);
      const datos = { title: (L[0] || 'Tu Agenda').slice(0, 60), body: (L.slice(1, 4).join(' · ') || r.negocio || '').slice(0, 160), url: 'https://tuagenda.vip/admin.html?b=' + encodeURIComponent(bid), tag: 'ta-' + bid + '-' + a.t, negocio: r.negocio || '' };
      for (const sub of subs) { if (bajas.includes(sub.id)) continue; const x = await PUSH.enviar(sub, datos, llavesPush()); if (x.ok) nPush++; else if (x.baja) bajas.push(sub.id); else log('push', bid, x.motivo); }
    }
  }
  if (bajas.length) gas(neg, 'pushBaja', { ids: bajas }).catch(() => {});
  est.avisosWa = (est.avisosWa || 0) + nWa; est.push = (est.push || 0) + nPush;
  anotar({ bid, que: '🔔 ' + r.avisos.length + ' aviso(s): ' + nWa + ' al WhatsApp del dueño, ' + nPush + ' notificación(es) de la app' + (bajas.length ? ' (' + bajas.length + ' celular(es) ya no las reciben)' : '') });
}
// 🔔 3.55 · llaves de las notificaciones (se crean solas en la carpeta de datos) y su parte pública, que la página necesita para pedir el permiso
const PUSH = require('./push');
let _llavesPush = null;
function llavesPush() { return _llavesPush || (_llavesPush = PUSH.llaves(CFG.datos)); }
async function publicarLlavePush() {
  const K = llavesPush(); if (MEM.pushPublicada === K.publica) return;
  const neg = negocios()[0]; if (!neg || !CFG.gas || !CFG.maryKey) return;
  const r = await gas(neg, 'pushLlave', { publica: K.publica });
  if (r && r.ok) { MEM.pushPublicada = K.publica; memGuardar(); log('🔔 llave de notificaciones publicada'); }
}
// el dueño responde 1 o 2 al último comprobante que se le avisó (vale 24 horas)
async function respuestaDelDueno(c, neg) {
  const p = (MEM.avisoPago || {})[neg.bid], t = String(c.texto || '').trim();
  if (!p || c.deMi || String(c.tel || '') !== p.numero || !/^[12]$/.test(t) || Date.now() - p.t > 24 * 3600000) return false;
  delete MEM.avisoPago[neg.bid]; memGuardar();
  const r = await gas(neg, 'revisarPago', { code: p.code, aprobar: t === '1', de: p.numero }).catch((e) => ({ ok: false, motivo: e.message }));
  await escribir(neg, p.numero, r.ok ? (t === '1' ? '✅ Pago aprobado. La cita ' + p.code + ' quedó confirmada.' : '❌ Pago rechazado. El cupo de la cita ' + p.code + ' quedó libre.') : '⚠️ No pude hacerlo: ' + (r.motivo || 'intenta desde tu panel') + '.');
  anotar({ bid: neg.bid, que: '🔔 el dueño ' + (t === '1' ? 'aprobó' : 'rechazó') + ' ' + p.code + ' por WhatsApp' + (r.ok ? '' : ' (falló: ' + r.motivo + ')') });
  return true;
}
const vinculando = new Map();  // bid → hasta cuándo se reenvían los QR nuevos al panel
const VENCE_MIN = Math.max(2, parseInt(env('VINCULAR_MIN', '3'), 10));   // 3.27: si no vincula en 3 min, se borra la conexión vacía (el panel muestra la cuenta regresiva)
function guardarNegocio(bid, extra) {
  let L = []; try { L = JSON.parse(fs.readFileSync(CFG.negocios, 'utf8')); } catch (e) { L = []; }
  const i = L.findIndex((x) => x.bid === bid);
  if (i === -1) L.push(Object.assign({ bid, instancia: bid, motor: CFG.motor, sesion: bid, activo: true, recordatorioMin: 120, estados: { activo: true, hoy: '07:30', semana: '07:00', semanaDia: 1 } }, extra || {}));
  else Object.assign(L[i], extra || {});
  fs.writeFileSync(CFG.negocios, JSON.stringify(L, null, 2));   // se escribe en el MISMO archivo (está montado desde el VPS)
  negT = 0; negocios();
}
function negocioRegistrado(bid) { try { return JSON.parse(fs.readFileSync(CFG.negocios, 'utf8')).some((x) => x && x.bid === bid); } catch (e) { return false; } }
// 3.1: la sesión de WAHA de un negocio (la de su registro en negocios.json, aunque esté inactivo; si no hay, su propio nombre)
function registroDe(bid) { try { return JSON.parse(fs.readFileSync(CFG.negocios, 'utf8')).find((x) => x && x.bid === bid) || null; } catch (e) { return null; } }
const sesionBid = (bid) => { const n = registroDe(bid); return String((n && (n.sesion || n.instancia)) || bid); };
const motorBid = (bid) => { const n = registroDe(bid); return esWaha(n || null) ? 'waha' : 'evolution'; };
async function asegurarInstancia(bid) {
  if (motorBid(bid) === 'waha') {
    const ses = sesionBid(bid), config = { webhooks: [{ url: CFG.publico + '/webhook', events: ['message.any', 'session.status'] }] };
    let existe = false; try { await waha('get', '/api/sessions/' + encodeURIComponent(ses)); existe = true; } catch (e) { existe = false; }
    if (!existe) await waha('post', '/api/sessions', { name: ses, start: true, config });
    else { await waha('put', '/api/sessions/' + encodeURIComponent(ses), { name: ses, config }).catch(() => {}); await waha('post', '/api/sessions/' + encodeURIComponent(ses) + '/start').catch(() => {}); }
    // 3.1: el código solo se puede pedir cuando la sesión ya está esperando vincular
    for (let i = 0; i < 15; i++) { const e = await estadoInstancia(bid); if (e === 'open' || e === 'scan_qr_code') break; await new Promise((ok) => setTimeout(ok, CFG.esperaMs)); }
    return;
  }
  let existe = false;
  try { const r = await evo('get', '/instance/fetchInstances?instanceName=' + encodeURIComponent(bid)); existe = JSON.stringify(r).indexOf('"' + bid + '"') !== -1; } catch (e) { existe = false; }
  const webhook = { url: CFG.publico + '/webhook', byEvents: false, base64: true, events: EVENTOS };
  if (!existe) await evo('post', '/instance/create', { instanceName: bid, integration: 'WHATSAPP-BAILEYS', qrcode: true, rejectCall: false, groupsIgnore: true, alwaysOnline: false, readMessages: false, syncFullHistory: false, webhook });
  else await evo('post', '/webhook/set/' + encodeURIComponent(bid), { webhook: Object.assign({ enabled: true }, webhook) }).catch(() => {});
}
async function estadoInstancia(bid) {
  if (motorBid(bid) === 'waha') { try { const r = await waha('get', '/api/sessions/' + encodeURIComponent(sesionBid(bid))); return String(r.status || '').toUpperCase() === 'WORKING' ? 'open' : String(r.status || '').toLowerCase(); } catch (e) { return ''; } }
  try { const r = await evo('get', '/instance/connectionState/' + encodeURIComponent(bid)); return String((r.instance && r.instance.state) || r.state || ''); } catch (e) { return ''; }
}
async function numeroInstancia(bid) {
  if (motorBid(bid) === 'waha') { try { const r = await waha('get', '/api/sessions/' + encodeURIComponent(sesionBid(bid))); return String((r.me && r.me.id) || '').split('@')[0].replace(/\D/g, ''); } catch (e) { return ''; } }
  try { const r = await evo('get', '/instance/fetchInstances?instanceName=' + encodeURIComponent(bid)); const x = (Array.isArray(r) ? r[0] : r) || {}; const i = x.instance || x; return String(i.ownerJid || i.owner || i.number || '').split('@')[0].replace(/\D/g, ''); } catch (e) { return ''; }
}
async function atenderPedidoWa(bid) {
  if (bid === SOP.SESION) return;   // 3.58: ese nombre es de la línea de soporte, nunca de una tienda
  const neg = { bid, instancia: bid };
  const { pedido } = await gas(neg, 'waPedido');
  if (!pedido) return;
  try {
    if (pedido.accion === 'conectar') {
      // 3.1: un WhatsApp por negocio, en SU sesión de WAHA (nueva, con el nombre del negocio) · se registra inactivo hasta que vincule
      const reg = registroDe(bid);
      if (!reg || (reg.activo === false && reg.sesion !== bid)) guardarNegocio(bid, Object.assign({ activo: false, instancia: bid, motor: CFG.motor }, CFG.motor === 'waha' ? { sesion: bid } : {}));
      await asegurarInstancia(bid);   // 1.7: el negocio NO se activa para Mary hasta que vincule de verdad
      if (await estadoInstancia(bid) === 'open') { await gas(neg, 'waResultado', { estado: 'conectado', numero: await numeroInstancia(bid) }); anotar({ bid, que: 'WhatsApp ya estaba conectado' }); return; }
      const c = motorBid(bid) === 'waha'
        ? await (async () => { const ses = encodeURIComponent(sesionBid(bid)); const r = await waha('post', '/api/' + ses + '/auth/request-code', { phoneNumber: pedido.numero }); return { pairingCode: r.code || '', base64: await qrWaha(bid) }; })()
        : await evo('get', '/instance/connect/' + encodeURIComponent(bid) + '?number=' + encodeURIComponent(pedido.numero));
      const vence = Date.now() + VENCE_MIN * 60000;
      vinculando.set(bid, vence);
      MEM.pendientesWa = MEM.pendientesWa || {}; MEM.pendientesWa[bid] = vence;   // se recuerda aunque el VPS se reinicie
      MEM.codigos = MEM.codigos || {}; MEM.codigos[bid] = { codigo: String(c.pairingCode || ''), t: Date.now() }; memGuardar();
      await gas(neg, 'waResultado', { estado: 'codigo', codigo: String(c.pairingCode || ''), qr: String(c.base64 || ''), vence });
      anotar({ bid, que: 'código para vincular enviado al panel' + (c.pairingCode ? '' : ' (solo QR)') });
    } else if (pedido.accion === 'desconectar') {
      // 3.1: desvincular = cerrar la sesión y BORRAR la conexión (no queda nada abierto). La próxima vinculación crea una nueva.
      if (motorBid(bid) === 'waha') { const ses = encodeURIComponent(sesionBid(bid)); await waha('post', '/api/sessions/' + ses + '/logout').catch(() => {}); await waha('delete', '/api/sessions/' + ses).catch(() => {}); }
      else { await evo('delete', '/instance/logout/' + encodeURIComponent(bid)).catch(() => {}); await evo('delete', '/instance/delete/' + encodeURIComponent(bid)).catch(() => {}); }
      guardarNegocio(bid, Object.assign({ activo: false }, motorBid(bid) === 'waha' ? { sesion: bid, instancia: bid } : {}));
      if (MEM.conectados) { delete MEM.conectados[bid]; memGuardar(); }
      if (MEM.pendientesWa) { delete MEM.pendientesWa[bid]; memGuardar(); }   // 3.27: «Cancelar» mientras vinculaba: ya no queda nada por vencer
      vinculando.delete(bid);
      await gas(neg, 'waResultado', { estado: 'desconectado' });
      anotar({ bid, que: 'WhatsApp desconectado desde el panel' });
    }
  } catch (e) {
    est.errores++; log('❌ pedido WhatsApp', bid, e.message);
    await gas(neg, 'waResultado', { estado: 'error', error: 'No pude preparar la conexión: ' + e.message.slice(0, 120) }).catch(() => {});
  }
}
// 🧹 1.7: conexiones que nunca se vincularon → se borran de Evolution a los VINCULAR_MIN minutos y el panel avisa «venció»
async function limpiarSinVincular() {
  const P = MEM.pendientesWa || {};
  for (const [bid, hasta] of Object.entries(P)) {
    if (Date.now() < hasta) continue;
    delete P[bid]; memGuardar(); vinculando.delete(bid);
    if (await estadoInstancia(bid) === 'open') continue;   // sí vinculó (el aviso pudo perderse)
    if (motorBid(bid) === 'waha') { const ses = encodeURIComponent(sesionBid(bid)); await waha('post', '/api/sessions/' + ses + '/logout').catch(() => {}); await waha('delete', '/api/sessions/' + ses).catch(() => {}); }
    else { await evo('delete', '/instance/logout/' + encodeURIComponent(bid)).catch(() => {}); await evo('delete', '/instance/delete/' + encodeURIComponent(bid)).catch(() => {}); }
    const L = negocios().find((n) => n.bid === bid); if (L) guardarNegocio(bid, { activo: false });
    await gas({ bid, instancia: bid }, 'waResultado', { estado: 'vencido' }).catch(() => {});
    anotar({ bid, que: '🧹 no vinculó en ' + VENCE_MIN + ' min: borré la conexión vacía' });
  }
}
async function qrWaha(bid) {
  try { const q = await waha('get', '/api/' + encodeURIComponent(sesionBid(bid)) + '/auth/qr?format=image'); if (q && q.data) return 'data:' + (q.mimetype || 'image/png') + ';base64,' + q.data; } catch (e) { /* solo código */ }
  return '';
}
// 3.1: el QR de WhatsApp cambia cada ~20 s: mientras el dueño vincula, se le manda el nuevo al panel (el código sigue igual)
const QR_T = new Map(), SINC = { t: Date.now() - 29 * 60000 };   // la primera sincronización, al minuto de encender
async function renovarQr() {
  for (const [bid, hasta] of vinculando) {
    if (Date.now() > hasta || motorBid(bid) !== 'waha' || Date.now() - (QR_T.get(bid) || 0) < 15000) continue;
    QR_T.set(bid, Date.now());
    if (await estadoInstancia(bid) === 'open') continue;
    const qr = await qrWaha(bid); if (!qr) continue;
    await gas({ bid, instancia: bid }, 'waResultado', { estado: 'codigo', codigo: ((MEM.codigos || {})[bid] || {}).codigo || '', qr, vence: hasta }).catch(() => {});
  }
}
// 3.1: negocios que ya tienen WhatsApp funcionando (p. ej. vinculados por el VPS) → el panel lo muestra «✅ Vinculado»
async function sincronizarConectados() {
  for (const neg of negocios()) {
    if (MEM.conectados && MEM.conectados[neg.bid]) continue;
    if (await estadoInstancia(neg.bid) !== 'open') continue;
    MEM.conectados = MEM.conectados || {}; MEM.conectados[neg.bid] = Date.now(); memGuardar();
    await gas(neg, 'waResultado', { estado: 'conectado', numero: await numeroInstancia(neg.bid) }).catch((e) => log('sincronizar', e.message));
    anotar({ bid: neg.bid, que: '✅ el panel ya muestra el WhatsApp vinculado' });
  }
}
async function tickPedidosWa() {
  if (!CFG.gas || !CFG.maryKey) return;
  await limpiarSinVincular().catch((e) => log('limpiar', e.message));
  if (Date.now() - (publicarLlavePush.t || 0) > 10 * 60000) { publicarLlavePush.t = Date.now(); await publicarLlavePush().catch((e) => log('push llave', e.message)); }   // 3.55
  await renovarQr().catch((e) => log('qr', e.message));
  if (Date.now() - SINC.t > 30 * 60000) { SINC.t = Date.now(); await sincronizarConectados().catch((e) => log('sincronizar', e.message)); }
  let pend = {};
  try {
    const r = await fetch(FS.url + '/v1/projects/' + FS.proyecto + '/databases/(default)/documents/platform/public?key=' + FS.llave + '&mask.fieldPaths=maryWaPend&mask.fieldPaths=maryAvisoPend', { signal: AbortSignal.timeout(15000) });
    const j = await r.json(); const f = (((j.fields || {}).maryWaPend || {}).mapValue || {}).fields || {};
    for (const k of Object.keys(f)) pend[k] = Number(f[k].integerValue || f[k].doubleValue || 0);
    const fa = (((j.fields || {}).maryAvisoPend || {}).mapValue || {}).fields || {};   // 🔔 3.47: hay avisos para el dueño (en la misma lectura: no gasta nada extra)
    for (const k of Object.keys(fa)) await entregarAvisos(k, Number(fa[k].integerValue || fa[k].doubleValue || 0)).catch((e) => log('avisos', k, e.message));
  } catch (e) { return; }
  for (const [bid, t] of Object.entries(pend)) {
    if (!/^[a-z0-9][a-z0-9-]{1,29}$/.test(bid) || Date.now() - t > 15 * 60000 || atendidos.get(bid) === t) continue;
    atendidos.set(bid, t);
    await atenderPedidoWa(bid).catch((e) => log('pedido', bid, e.message));
  }
}
// eventos de conexión de Evolution: al vincular se le avisa al panel; los QR nuevos se reenvían mientras se está vinculando
async function alEventoConexion(b) {
  const ev = String(b.event || '').toLowerCase().replace(/_/g, '.'), bid = String(b.instance || ''), d = b.data || {};
  if (!/^[a-z0-9][a-z0-9-]{1,29}$/.test(bid)) return;
  if (bid === SOP.SESION) { if (ev === 'connection.update') anotar({ bid: 'soporte', que: String(d.state || '') === 'open' ? '🆘 línea de soporte vinculada' : '🆘 línea de soporte: sin conexión' }); return; }   // 3.58: no es una tienda
  if (ev === 'connection.update' && String(d.state || '') === 'open') {
    // 2.9: solo cuenta si ese negocio existe o lo pidió desde su panel (antes, la sesión «default» de WAHA se volvía un negocio falso)
    const pedido = !!(MEM.pendientesWa && MEM.pendientesWa[bid]) || vinculando.has(bid);
    if (!pedido && !negocioRegistrado(bid)) { anotar({ que: '⚠️ conexión de «' + bid + '», que no es ningún negocio: la ignoro' }); return; }
    vinculando.delete(bid); if (MEM.pendientesWa) { delete MEM.pendientesWa[bid]; memGuardar(); }
    if (MEM.conectados && MEM.conectados[bid]) return;
    MEM.conectados = MEM.conectados || {}; MEM.conectados[bid] = Date.now(); memGuardar();
    guardarNegocio(bid, { activo: true });
    await gas({ bid }, 'waResultado', { estado: 'conectado', numero: String(d.wuid || '').split('@')[0].replace(/\D/g, '') || await numeroInstancia(bid) }).catch((e) => log('conectado', e.message));
    anotar({ bid, que: '✅ WhatsApp vinculado' });
  } else if (ev === 'connection.update' && String(d.state || '') === 'close') {
    if (MEM.conectados) { delete MEM.conectados[bid]; memGuardar(); }
  } else if (ev === 'qrcode.updated' && (vinculando.get(bid) || 0) > Date.now()) {
    const q = d.qrcode || d; await gas({ bid }, 'waResultado', { estado: 'codigo', codigo: String(q.pairingCode || ''), qr: String(q.base64 || '') }).catch(() => {});
  }
}

// ---------- relojes ----------
let ocupado = { correo: false, estados: false, record: false, revis: false, wa: false };
const cada = (ms, k, fn) => setInterval(async () => { if (ocupado[k]) return; ocupado[k] = true; try { await fn(); } catch (e) { log(k, e.message); } finally { ocupado[k] = false; } }, ms);
function arrancarRelojes() {
  cada(60000, 'correo', revisarCorreos);
  cada(30000, 'estados', tickEstados);
  cada(15 * 60000, 'record', tickRecordatorios);
  cada(5 * 60000, 'volver', tickVolver);
  cada(60000, 'retomar', tickRetomar);
  cada(60 * 60000, 'estadisticas', tickEstadisticas);   // 📊 3.37: el reporte se guarda en Google una vez por hora   // 3.33: «¿Seguimos con tu cita?» a los 30 min sin elegir nada   // 3.32: recordatorio de servicio (una vez al día, desde las 10:00)   // 2.5: cada 15 min (antes 5): el recordatorio sale igual con tiempo de sobra
  cada(60000, 'revis', tickRevisadas);
  cada(5000, 'wa', tickPedidosWa);
  cada(10 * 60000, 'avisosDueno', tickAvisosDueno);
  cada(60000, 'reintentos', tickReintentos);   // 3.79: lo que no se pudo atender porque Google no respondió   // 3.78: lo que quedó guardado para el dueño
}

// ---------- HTTP ----------
function leerCuerpo(req, max) { return new Promise((ok, mal) => { const P = []; let n = 0; req.on('data', (c) => { n += c.length; if (n > max) { mal(new Error('muy grande')); req.destroy(); } else P.push(c); }); req.on('end', () => ok(Buffer.concat(P).toString('utf8'))); req.on('error', mal); }); }
const json = (res, code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(o)); };
const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'POST' && /^\/webhook(\/.*)?$/.test(url.pathname)) {
      const raw = await leerCuerpo(req, 40 * 1024 * 1024); json(res, 200, { ok: true });   // responde ya: Evolution no espera
      let b; try { b = JSON.parse(raw); } catch (e) { return; }
      if (b && b.session && b.payload && !b.instance) { b = deWaha(b); if (!b) return; }   // 2.2: viene de WAHA
      if (/^(connection|qrcode)[._]update/i.test(String(b.event || ''))) alEventoConexion(b).catch((e) => log('❌ conexión', e.message));
      else alMensaje(b).catch((e) => { est.errores++; log('❌ mensaje', e.message); });
      return;
    }
    const mImg = url.pathname.match(/^\/img\/([a-z0-9]+)\.png$/);
    if (req.method === 'GET' && mImg) { const x = IMG.get(mImg[1]); if (!x) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' }); return res.end(x.png); }
    if (req.method === 'GET' && url.pathname === '/salud') { let oido = 'no instalado'; try { const r = await fetch(CFG.oido + '/salud', { signal: AbortSignal.timeout(2000) }); const j = await r.json(); oido = j.ok ? 'listo (' + j.modelo + ')' : 'cargando' + (j.error ? ': ' + j.error.slice(0, 60) : ''); } catch (e) { /* no está */ }
      return json(res, 200, { ok: true, version: VERSION, ia: !CFG.ia.clave ? 'sin llave (apagada)' : CFG.ia.modo + ' · ' + (CFG.ia.modelo || IA.MODELO) + ' · hoy ' + IA_USO.llamadas + ' consulta(s)' + (IA_USO.comp ? ' · reglas e IA de acuerdo ' + (IA_USO.comp.iguales || 0) + ', distintas ' + (IA_USO.comp.distintas || 0) + ', las reglas no entendieron ' + (IA_USO.comp.noEntendio || 0) : '') + (IA_USO.fotos ? ' · 📸 fotos: ' + Object.entries(IA_USO.fotos).map(([a, n]) => a + ' ' + n).join(', ') : '') + (IA_USO.cerebro ? ' · 🧠 cerebro: ' + Object.entries(IA_USO.cerebro).map(([a, n]) => a + ' ' + n).join(', ') : '') + ' · entrada ' + IA_USO.entrada + ' (caché ' + IA_USO.cache + ') · salida ' + IA_USO.salida + ' tokens · gasto de hoy ≈ US$' + ((IA_USO.entrada * CFG.ia.precioEntrada + IA_USO.salida * CFG.ia.precioSalida) / 1e6).toFixed(4), letras: E.letras() ? 'ok (' + E.FUENTES.length + ' propias)' : '⚠️ NO HAY LETRA: los estados no se publican', oido, modo: CFG.modo, prueba: CFG.prueba.length, negocios: negocios().map((n) => n.bid), gas: !!(CFG.gas && CFG.maryKey), evo: !!CFG.evoKey, est }); }
    if (req.method === 'GET' && url.pathname === '/registro') return json(res, 200, ultimos.slice(-Math.min(100, parseInt(url.searchParams.get('n') || '20', 10))));
    // 🧪 vista previa del estado (no publica): curl -s "127.0.0.1:3060/vista?bid=mi-negocio&tipo=hoy" -o hoy.png
    if (req.method === 'GET' && url.pathname === '/vista') { const neg = negocios().find((n) => n.bid === url.searchParams.get('bid')); if (!neg) return json(res, 404, { ok: false, error: 'negocio no está en negocios.json' }); const { png } = await armarEstado(neg, url.searchParams.get('tipo') === 'semana' ? 'semana' : 'hoy'); res.writeHead(200, { 'Content-Type': 'image/png' }); return res.end(png); }
    if (req.method === 'POST' && url.pathname === '/publicar') { const neg = negocios().find((n) => n.bid === url.searchParams.get('bid')); if (!neg) return json(res, 404, { ok: false, error: 'negocio no está en negocios.json' }); const tp = url.searchParams.get('tipo'); return json(res, 200, tp === 'guia' ? await publicarGuia(neg) : await publicarEstado(neg, tp === 'semana' ? 'semana' : 'hoy')); }
    if (req.method === 'POST' && url.pathname === '/soporte') return json(res, 200, await soporteSesion(String(url.searchParams.get('accion') || 'estado'), url.searchParams.get('numero') || ''));   // 3.58
    if (req.method === 'POST' && url.pathname === '/correo-ya') { await revisarCorreos(); return json(res, 200, { ok: true, est }); }
    json(res, 404, { ok: false });
  } catch (e) { est.errores++; json(res, 500, { ok: false, error: e.message }); }
});

if (require.main === module) {
  fs.mkdirSync(CFG.datos, { recursive: true });
  servidor.listen(CFG.puerto, () => { log('👩‍💼 ' + VERSION + ' escuchando en ' + CFG.puerto + ' · modo ' + CFG.modo); negocios(); arrancarRelojes(); });
}
// 🧪 solo para el banco de escenarios (banco/escenarios.js): deja a Mary como recién encendida
const _banco = { tickReintentos, memReintentos: () => (MEM.reintentos = MEM.reintentos || {}), memAvisoDueno: () => (MEM.avisoDueno = MEM.avisoDueno || {}), tickAvisosDueno, avisoAlDueno, cerebro, quiereCerebro, CITAS_CL, anonimizar, casoAnotar, CASO_NEG, CASOS, IA_USO, respuestaIA, hilo, ponerIA: (x) => { IA_CLI = x; }, olvidarSinBotT: () => SINBOT_T.clear(), sinBotAlDia, negocios, atenderSoporte, soporteSesion, SOP_CFG, SOP_TIENDAS, memSoporte, ASIS, BOT, yaLoDije, memDicho: () => (MEM.dicho = MEM.dicho || {}), memHumano: () => MEM.humano, memRobot: () => (MEM.robot = MEM.robot || {}), memConv: () => (MEM.conv = MEM.conv || {}), tickRecordatorios, tickVolver, tickRetomar, tickEstadisticas, tickEstados, publicarGuia, publicarLlavePush, llavesPush, audienciaDe, AUDIENCIA, memLids: () => (MEM.lids = MEM.lids || {}), entregarAvisos, tickPedidosWa, memAvisoPago: () => (MEM.avisoPago = MEM.avisoPago || {}), avisados, botOff: BOT_OFF, apagarGlobal, botAlDia, botDe, memGuia: () => (MEM.guia = MEM.guia || {}), memStats: () => (MEM.stats = MEM.stats || {}), publicarEstado, alMensaje, alEventoConexion, ultimos, reiniciar() { CL = null; MEM.reintentos = {}; MEM.momento = {}; MEM.noVa = {}; MEM.avisoDueno = {}; MEM.noCliente = {}; CITAS_CL.clear(); MEM.soporte = { gente: {}, callado: {} }; SOP_CFG.t = 0; SOP_CFG.activo = false; SOP_TIENDAS.clear(); SOP_GENTE.L = {}; SOP_GENTE.t = 0; MEM.sinbotPanel = {}; SINBOT_T.clear(); MEM.volver = {}; MEM.stats = {}; MEM.piePrueba = {}; delete MEM.pushPublicada; MEM.lids = {}; MEM.lidAviso = {}; LID_NO.clear(); MEM.guia = {}; MEM.avisoPago = {}; avisados.clear(); leer.avisado = false; BOT_LEIDO.clear(); MEM.sinbot = {}; MEM.chats = {}; MEM.estados = {}; MEM.humano = {}; MEM.enviados = []; MEM.conv = {}; MEM.clientes = {}; MEM.conectados = {}; MEM.pendientesWa = {}; MEM.codigos = {}; MEM.robot = {}; MEM.dicho = {}; AGRUPA.clear(); ASIS._cat.clear(); BOT.clear(); CONTACTOS.clear(); AUDIENCIA.clear(); vinculando.clear(); delete MEM.revPend; ULT_ENVIO.clear(); VISTOS_ID.clear(); FILAS.clear(); ultimos.length = 0; negT = 0; } };
module.exports = { _banco, botNormal, frenoRobot, estadosQueTocan, atenderPedidoWa, sincronizarConectados, renovarQr, telEnAviso, deWaha, esWaha, debeResponder, alEventoConexion, tickPedidosWa, limpiarSinVincular, leerMensaje, atiende, PREGUNTA, numeroWa, ahoraLocal, enFila, yaVisto, quienVeEstados, CFG };
