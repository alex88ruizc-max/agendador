// 🎓 3.71 · EL EXAMEN DEL CEREBRO (copiado del método de Epic: «examen fijo con chats reales; el cerebro debe pasarlo antes de encenderse»).
//    Casos REALES de las tiendas (sin nombres ni números) con la acción correcta. Corre el cerebro de verdad (Claude) y saca la nota.
//    Uso (en el VPS, lo hace el cartero con /ia examen):  docker exec agendador-ia node banco/examen.js
//    Cuesta casi nada: ~18 consultas cortas a Haiku (menos de 1 centavo de dólar).
'use strict';
const fs = require('fs'), path = require('path');
const IA = require('../ia');
const CASOS = fs.readFileSync(path.join(__dirname, 'examen', 'casos.jsonl'), 'utf8').trim().split('\n').map((x) => JSON.parse(x));
const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const hoyF = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const mas = (f, n) => { const [y, m, d] = f.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
function fechaEsperada(x, hoy) {
  if (!x) return '';
  if (/^\+\d+$/.test(x)) return mas(hoy, Number(x.slice(1)));
  const [y, m, d] = hoy.split('-').map(Number), dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(), i = DIAS.indexOf(x);
  return mas(hoy, (i - dow + 7) % 7);   // «el martes» = el próximo martes (si hoy es martes, hoy o el de la otra semana)
}
// una tienda de estética de ejemplo (como la de los casos)
const NEGOCIO = { link: 'https://tuagenda.vip/index.html?b=ejemplo', st: { businessName: 'Estética de ejemplo', businessType: 'estetica', depositAmountCOP: 20000, paymentMethods: [{ label: 'Bancolombia' }, { label: 'Nequi' }], rescheduleMinHours: 3,
  // 3.79: abierto TODOS los días de 8 a. m. a 9 p. m., para que la nota no cambie según el día de la semana en que corre el examen (5 y 6-dic: «mañana domingo cerramos» era cierto y contaba como error)
  businessHours: { 0: [{ open: '08:00', close: '21:00' }], 1: [{ open: '08:00', close: '21:00' }], 2: [{ open: '08:00', close: '21:00' }], 3: [{ open: '08:00', close: '21:00' }], 4: [{ open: '08:00', close: '21:00' }], 5: [{ open: '08:00', close: '21:00' }], 6: [{ open: '08:00', close: '21:00' }] } },
  staff: [{ name: 'Profesional 1' }],
  servicios: [{ name: 'Uñas press on', priceCOP: 60000, minutes: 120, category: 'Uñas' }, { name: 'Uñas semipermanente', priceCOP: 35000, minutes: 90, category: 'Uñas' }, { name: 'Manicure tradicional', priceCOP: 20000, minutes: 45, category: 'Uñas' },
    { name: 'Pestañas pelo a pelo', priceCOP: 60000, minutes: 30, category: 'Pestañas' }, { name: 'Facial profundo', priceCOP: 120000, minutes: 90, category: 'Spa' }, { name: 'Masaje relajante', priceCOP: 90000, minutes: 60, category: 'Spa' }] };
function calificar(c, r, hoy) {
  const dijo = r.accion === 'elegir' ? 'elegir:' + r.opcion : r.accion;
  if ((c.nunca || []).includes(dijo)) return { nota: 0, por: 'PROHIBIDO: ' + dijo };
  if (!c.ok.includes(dijo)) return { nota: 0, por: 'esperaba ' + c.ok.join(' / ') + ', hizo ' + dijo };
  const f = fechaEsperada(c.fecha, hoy);
  if (f && ['cupos', 'agendar'].includes(r.accion) && r.fecha !== f && !(c.fecha && !/^\+/.test(c.fecha) && r.fecha === mas(f, 7))) return { nota: 0.5, por: 'acción bien, fecha ' + (r.fecha || '(vacía)') + ' ≠ ' + f };
  if (r.accion === 'responder' && !r.texto) return { nota: 0.5, por: 'sin texto' };
  return { nota: 1, por: 'bien' };
}
async function main() {
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) { console.log('❌ Falta la llave (ANTHROPIC_API_KEY). Guárdala con /ia clave en el cartero.'); process.exit(1); }
  const cerebro = IA.crear({ clave, modelo: process.env.IA_MODELO || undefined }), hoy = hoyF();
  let total = 0, gasto = { entrada: 0, cache: 0, salida: 0 }; const malos = [];
  for (const c of CASOS) {
    const cliente = c.cita ? { nombre: 'Cliente', citas: [{ dia: 'Jueves', hora: '4:00 p. m.', servicio: 'Uñas press on', con: 'Profesional 1', status: 'pending_payment' }] } : { nombre: 'Cliente' };
    let r; try { r = await cerebro.pensar({ negocio: NEGOCIO, clienteInfo: cliente, historial: c.historial || [], mensaje: c.mensaje, flujo: c.lista || null, hoy }); } catch (e) { r = { ok: false, motivo: String(e.message).slice(0, 80) }; }
    if (r.gasto) for (const k of Object.keys(gasto)) gasto[k] += r.gasto[k] || 0;
    const q = r.ok ? calificar(c, r, hoy) : { nota: 0, por: 'falló: ' + r.motivo };
    total += q.nota; if (q.nota < 1) malos.push(c.id + ' «' + c.mensaje.slice(0, 50) + '» → ' + q.por);
    console.log((q.nota === 1 ? '✅' : q.nota ? '🟡' : '❌') + ' ' + c.id + ' ' + (r.ok ? (r.accion === 'elegir' ? 'elegir ' + r.opcion : r.accion) + (r.fecha ? ' ' + r.fecha : '') + (r.hora ? ' ' + r.hora : '') + (r.texto ? ' · «' + r.texto.slice(0, 90) + '»' : '') : 'falló'));
  }
  const nota = Math.round(1000 * total / CASOS.length) / 10;
  const usd = (gasto.entrada * Number(process.env.IA_USD_ENTRADA || 0.10) + gasto.cache * Number(process.env.IA_USD_ENTRADA || 0.10) * 0.1 + gasto.salida * Number(process.env.IA_USD_SALIDA || 0.50)) / 1e6;
  console.log('\n🎓 NOTA DEL CEREBRO: ' + nota + ' / 100 (' + CASOS.length + ' casos reales) · costó US$' + usd.toFixed(4));
  console.log(nota >= 85 ? '👍 Listo para /ia activo' : '✋ Todavía no: mejor seguir en prueba');
  if (malos.length) console.log('\nPara revisar:\n- ' + malos.join('\n- '));
}
if (require.main === module) main();
module.exports = { CASOS, calificar, fechaEsperada, NEGOCIO };
