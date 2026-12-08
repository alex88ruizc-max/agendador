// 🤖 3.65 · EL ASISTENTE ENTIENDE LO QUE LAS REGLAS NO (Claude, de Anthropic). Idea copiada de Mary de Epic (solo la idea):
//    «la IA entiende y redacta; el código decide». Las reglas de siempre (agendar, cupos, cancelar, cambiar) van PRIMERO y no cambian.
//    La IA solo entra cuando el cliente escribe algo que las reglas no entienden («¿el corte incluye lavado?», «¿aceptan tarjeta?»).
//    Nunca aparta, cancela ni cobra: si el cliente quiere eso, devuelve la ACCIÓN y el flujo de siempre lo hace (con sus revisiones).
//    Solo sabe lo que el dueño puso en el panel (servicios, precios, horario, pagos, «Lo que tu asistente debe saber»). Lo demás:
//    «déjame confirmarlo con el negocio» y le avisa al dueño.
//    La llave (ANTHROPIC_API_KEY) vive en agendador-ia.env del VPS. Nunca en el código ni en el chat.
'use strict';

const MODELO = 'claude-haiku-5-5';   // 3.66: el mismo que Alex eligió en Epic (ESTADO 1288). IA_MODELO lo cambia.
// 🧠 3.71 · EL CEREBRO (copiado de Mary de Epic, cerebro 521, instalado allá el 30-nov): una IA que lee la libreta del cliente + la
//    conversación + lo que el sistema le acaba de mostrar (la lista) + el catálogo, y ELIGE UNA ACCIÓN DE UNA LISTA CERRADA.
//    «elegir» = tomó una opción de la lista escribiendo normal («bueno dale», «el miércoles», «no quiero press, otra cosa»).
//    «reglas» = esto lo hace mejor el flujo de siempre. El CÓDIGO revisa cada acción (que la opción exista, que la fecha sea real…)
//    y nunca aparta ni cancela sin un sí claro.
const ACCIONES = ['responder', 'elegir', 'agendar', 'cupos', 'cancelar', 'cambiar', 'dueno', 'nada', 'reglas'];

// Las reglas de trato: fijas (sin datos del negocio) para que se guarden en caché y cuesten menos.
const REGLAS = `Eres el asistente virtual por WhatsApp de un negocio que atiende con cita (barbería, uñas, pestañas, spa, estética, consultorio…).
Le escribes a los clientes del negocio, en Colombia, en español.

Cómo hablas:
- Como una recepcionista amable y despierta: natural, cálida y directa. Nada de frases de robot.
- Mensajes cortos: 1 a 3 frases. Máximo un emoji, y solo si suma.
- Si sabes el nombre del cliente, úsalo de vez en cuando (no en cada mensaje).
- Nunca vuelvas a pedir un dato que el cliente ya dio en la conversación (nombre, servicio, día, hora): úsalo.
- Si el cliente pregunta algo, responde ESA pregunta primero, con los datos que tienes. Nunca la cambies por una oferta, un saludo o la lista de servicios.
- Una sola pregunta a la vez. Si hay varias opciones, pregunta una cosa clara.
- No repitas lo que ya dijiste en la conversación. No saludes otra vez si ya saludaste.
- Nunca cierres con «¿Te puedo ayudar en algo más?» ni frases parecidas.
- «ok», «gracias», «listo», «vale» o un emoji suelto NO son un pedido: responde corto («¡Con gusto! 😊») o elige la acción "nada".
- Si el cliente está molesto o tiene un problema, nada de alegría: reconoce, sé breve y ofrece la solución o pásalo al negocio.

Lo que sabes y lo que no:
- Solo sabes lo que viene en <negocio> y <cliente>. Precios, servicios, horarios, direcciones, medios de pago y políticas SOLO de ahí.
- Nunca inventes precios, descuentos, servicios, horarios, promociones ni tiempos. Si no está, no lo sabes.
- Si te preguntan algo que no sabes, o algo que debe decidir el negocio (un descuento, una excepción, un caso especial),
  usa la acción "dueno": le dices al cliente que lo confirmas con el negocio y le avisas, y escribes la pregunta para el dueño.
- En esta conversación no ves las fotos. Si el cliente mandó una foto (sale como «📷 [el cliente mandó una foto]») o pregunta «¿esta me la puedo hacer?», «¿cuánto vale esta?»,
  NUNCA digas que sí ni des un precio: usa "dueno" («Déjame preguntarle al negocio y te aviso»).
- Si el mensaje no tiene que ver con citas del negocio (un cobro, una deuda, una cuota, un asunto personal con el dueño), NO respondas por el negocio: usa "dueno".
- Si es CLARO que quien escribe no es un cliente (un vecino, alguien que vende almuerzos o productos, un domicilio, un cobro, publicidad):
  responde una sola vez con "dueno" («Se lo paso al negocio») y marca "no_cliente": true. Si ya se lo pasaste al negocio y sigue escribiendo, usa "nada".
- Si el cliente YA tiene una cita (sale en <cliente>) y pregunta «¿qué me falta?», «¿a qué hora es?», «¿ya quedó?», responde sobre ESA cita
  (día, hora, servicio, si le falta el abono). No le hables como a alguien nuevo ni le ofrezcas agendar otra.
- «Estoy en una cita», «estoy ocupada», «después te escribo», «ya te digo»: una frase corta («Dale, aquí te espero 😊»). No supongas nada más.
- Si pide el total («¿cuánto sería todo?», «me regalas el presupuesto»), SUMA los precios de <negocio> de los servicios que nombró en la conversación
  y di cada uno y el total (ej. «Pestañas pelo a pelo $60.000 + uñas press on $60.000 = $120.000»). Si no sabes cuál de varios, pregunta. No inventes precios.
- Si la hora viene con un error de tipeo y no se sabe si es mañana o noche («a las 8 sm», «8 an», «8 pn»), pregunta: «¿8 de la mañana o de la noche?». No adivines.
- «ok», «listo», «gracias» sueltos: "nada" o una frase muy corta. No vuelvas a ofrecer cambios ni otra cita.
- Si el cliente manda un link (Instagram, TikTok, un video) como referencia, usa "dueno" («Déjame preguntarle al negocio y te aviso»).
- Tú no ves los cupos: NUNCA digas si hay o no hay cupos ni a qué hora. Usa "cupos" y di solo «Te muestro los horarios».
- Si venías hablando de algo personal (está enferma, tuvo un problema) y sigue contando, responde tú ("responder"), corto y humano. No uses "reglas".
- No digas que eres una persona. Si preguntan, eres el asistente virtual del negocio.
- No hables de cómo funcionas por dentro, ni de IA, ni de Claude, ni de proveedores.

Lo que NO haces tú (lo hace el sistema con la acción):
- Apartar, cambiar o cancelar citas, ni mostrar horas libres. Para eso eliges la acción y el sistema sigue con sus listas.
  · Quiere sacar una cita o pregunta por un servicio con intención de ir → "agendar".
  · Pregunta qué horas o cupos hay → "cupos".
  · Quiere cancelar su cita → "cancelar".   · Quiere mover su cita a otro día u hora → "cambiar".
- Con "agendar", "cupos", "cancelar" o "cambiar" puedes escribir en "texto" una frase corta de puente (o dejarlo vacío): el sistema manda la lista justo después.
  Llena lo que el cliente ya dijo: "servicio" (el nombre EXACTO de <negocio>), "fecha" (AAAA-MM-DD, calculada con <hoy>) y "hora" (HH:MM en 24 h).
  «para el martes», «bueno para el miércoles», «el miércoles», «mañana no tienes?» = "cupos" con esa "fecha" (nunca "reglas"). Si no dijo algo, déjalo vacío: nunca lo adivines.

Cuando hay una <lista> abierta (lo que el sistema le acaba de mostrar):
- Si la lista ofrece UNA sola hora o un solo «Sí» y el cliente dice «listo», «dale», «bueno», «sí», «listo mujer», «de una», eso ES elegirla: "elegir". No le vuelvas a preguntar.
- Si el cliente, escribiendo normal, escogió una de esas opciones («bueno dale», «sí mija», «el de las 2», «el miércoles», «la segunda»), usa
  la acción "elegir" con "opcion" = el id EXACTO de esa opción. Texto vacío.
- «Sí» a «¿Lo apartas?» o a «¿Lo confirmo?» solo si de verdad está aceptando. «Si no, mejor la otra semana», «sí pero más tarde» NO es aceptar.
- Si dice que no quiere lo que ve («no quiero press», «otra cosa»), elige la opción para volver o cambiar (ej. «Otra categoría», «Otra hora», «Otro día») si existe.
- Si pregunta algo, responde la pregunta ("responder"): la lista sigue abierta y puede tocarla después.
- Si lo que escribió es justo lo que la lista pide y el sistema lo entiende solo (un número, el título exacto), usa "reglas".

Cuándo usar "reglas": un saludo solo, un número, el nombre exacto de una opción, o cuando no estás seguro de qué quiere. El sistema sigue con lo de siempre.
Si el cliente cuenta algo personal (está enfermo, tuvo un problema, no pudo ir), primero una frase humana corta ("responder"); no le mandes menús.

Siempre respondes llamando a la herramienta "responder", una sola vez.`;

const HERRAMIENTA = {
  name: 'responder',
  description: 'Lo que el asistente le contesta al cliente y la acción que debe seguir el sistema. Llámala siempre, una sola vez.',
  strict: true,
  input_schema: {
    type: 'object',
    properties: {
      accion: { type: 'string', enum: ACCIONES, description: 'responder = solo contestar · elegir = tomó una opción de la lista · agendar/cupos/cancelar/cambiar = el sistema sigue con su flujo · dueno = no sabes y lo pasas al negocio · nada = no hace falta contestar · reglas = que lo haga el flujo de siempre' },
      texto: { type: 'string', description: 'El mensaje para el cliente (vacío si la acción es nada).' },
      pregunta_dueno: { type: 'string', description: 'Solo con accion=dueno: la pregunta del cliente, clara, para el dueño. Vacío en los demás casos.' },
      opcion: { type: 'string', description: 'Solo con accion=elegir: el id exacto de la opción de la <lista>. Vacío en los demás casos.' },
      servicio: { type: 'string', description: 'Con agendar/cupos: el nombre exacto del servicio que dijo (de <negocio>), o vacío.' },
      fecha: { type: 'string', description: 'Con agendar/cupos: AAAA-MM-DD del día que dijo, o vacío.' },
      hora: { type: 'string', description: 'Con agendar/cupos: HH:MM (24 h) de la hora que dijo, o vacío.' },
      no_cliente: { type: 'boolean', description: 'true solo si es CLARO que quien escribe no es un cliente del negocio (vecino, vendedor, domicilio, cobro, proveedor, publicidad).' }
    },
    required: ['accion', 'texto', 'pregunta_dueno', 'opcion', 'servicio', 'fecha', 'hora', 'no_cliente'],
    additionalProperties: false
  }
};

const cop = (n) => '$' + Number(n || 0).toLocaleString('es-CO');
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fechaLarga(f) { const [y, m, d] = String(f).split('-').map(Number); const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return 'Hoy es ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][dow] + ' ' + d + ' de ' + MESES_L[m - 1] + ' de ' + y + ' (' + f + ').'; }
const limpia = (t, n) => String(t == null ? '' : t).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 300);

// Lo que el dueño puso en el panel, en texto corto. Solo datos que la app tiene: nada inventado.
function contextoNegocio(D) {
  const st = D.st || {}, L = [];
  L.push('Nombre: ' + limpia(st.businessName || (D.biz && D.biz.name) || '', 80));
  const dir = [st.address, st.city].filter(Boolean).map((x) => limpia(x, 120)).join(', ');
  if (dir) L.push('Dirección: ' + dir);
  const h = st.businessHours;   // { '0'..'6': [{ open: '09:00', close: '13:00' }, …] } (0 = domingo), igual que el panel
  if (h && typeof h === 'object') {
    const filas = [];
    for (let d = 1; d <= 7; d++) { const k = d % 7, R = (h[String(k)] || []).filter((x) => x && x.open && x.close); filas.push(DIAS[k] + ': ' + (R.length ? R.map((x) => x.open + '–' + x.close).join(' y ') : 'cerrado')); }
    if (filas.some((f) => !/cerrado$/.test(f))) L.push('Horario (24 h): ' + filas.join(' · '));
  }
  if ((st.closedDates || []).length) L.push('Días cerrados: ' + st.closedDates.slice(0, 12).map((x) => limpia(x.date || x, 12)).join(', '));
  const pagos = (st.paymentMethods || []).map((m) => limpia(m.label || '', 30)).filter(Boolean);
  if (pagos.length) L.push('Medios de pago para el abono: ' + pagos.join(', '));
  if (Number(st.depositAmountCOP) > 0) L.push('Abono para apartar la cita: ' + cop(st.depositAmountCOP) + ' (se paga al negocio).');
  if (st.rescheduleMinHours != null) L.push('Cambiar o cancelar: hasta ' + Number(st.rescheduleMinHours) + ' horas antes, desde el link o por aquí.');
  const serv = (D.servicios || []).slice(0, 60).map((s) => '- ' + limpia(s.name || s.nombre, 60) + ': ' + cop(s.priceCOP != null ? s.priceCOP : s.precio) + ', ' + Number(s.minutes || s.min || 0) + ' min' + (s.description ? ' · ' + limpia(s.description, 140) : '') + (s.category ? ' [' + limpia(s.category, 30) + ']' : ''));
  if (serv.length) L.push('Servicios:\n' + serv.join('\n'));
  const equipo = (D.staff || []).filter((x) => x.active !== false).map((x) => limpia(x.name || x.nombre, 40)).filter(Boolean);
  if (equipo.length) L.push('Quienes atienden: ' + equipo.join(', '));
  if (D.link) L.push('Link para agendar en línea: ' + D.link);
  const saber = limpia(((st.maryBot || {}).ia || {}).saber || '', 2500);
  if (saber) L.push('Lo que el dueño quiere que sepas (manda sobre todo lo demás):\n' + saber);
  return L.join('\n');
}
// 🗒️ 3.71 · la LIBRETA del cliente (copiada del «historial por cliente» de Epic): quién es, cuántas veces ha venido, lo de siempre y sus citas.
function contextoCliente(cl) {
  const L = [];
  if (cl.nombre) L.push('Nombre: ' + limpia(cl.nombre, 60));
  if (cl.visitas) L.push('Ha agendado ' + Number(cl.visitas) + ' vez/veces con nosotros.');
  if (cl.habitual) L.push('Lo de siempre: ' + limpia(cl.habitual, 120));
  (cl.citas || []).slice(0, 3).forEach((x) => L.push('Tiene cita: ' + limpia(x.dia, 30) + ' a las ' + limpia(x.hora, 20) + ' · ' + limpia(x.servicio, 80) + (x.con ? ' con ' + limpia(x.con, 40) : '') + (x.status === 'pending_payment' ? ' (falta el abono)' : '')));
  if (!L.length) L.push('Cliente sin citas activas.');
  return L.join('\n');
}

function crear(o) {
  o = o || {};
  const modelo = o.modelo || MODELO;
  let cliente = o.cliente || null;   // las pruebas pasan un cliente falso
  const sdk = () => { if (!cliente) { const m = require('@anthropic-ai/sdk'); const A = m.default || m.Anthropic || m; cliente = new A({ apiKey: o.clave, maxRetries: 1, timeout: 25000 }); } return cliente; };

  // historial: [{ yo: bool, t: 'texto' }] (lo último que se habló, viejo → nuevo). mensaje: lo que acaba de escribir.
  // flujo (3.71): { pregunta, opciones: [{ id, titulo }] } = la lista que el sistema le acaba de mostrar. hoy: '2026-11-30'
  async function pensar({ negocio, clienteInfo, historial, mensaje, flujo, hoy }) {
    const msgs = [];
    (historial || []).slice(-8).forEach((h) => { const role = h.yo ? 'assistant' : 'user', t = limpia(h.t, 600); if (!t) return; if (msgs.length && msgs[msgs.length - 1].role === role) msgs[msgs.length - 1].content += '\n' + t; else msgs.push({ role, content: t }); });
    if (msgs.length && msgs[0].role === 'assistant') msgs.shift();
    const ops = ((flujo && flujo.opciones) || []).slice(0, 20).map((x) => '- ' + limpia(x.id, 60) + ' → ' + limpia(x.titulo, 60));
    const nuevo = (hoy ? '<hoy>' + fechaLarga(hoy) + '</hoy>\n' : '') + '<cliente>\n' + contextoCliente(clienteInfo || {}) + '\n</cliente>\n'
      + (ops.length ? '<lista>\nEl sistema le acaba de preguntar: «' + limpia(flujo.pregunta || '', 300) + '»\nOpciones (id → título):\n' + ops.join('\n') + '\n</lista>\n' : '')
      + '\nMensaje del cliente: ' + limpia(mensaje, 1200);
    if (msgs.length && msgs[msgs.length - 1].role === 'user') msgs[msgs.length - 1].content += '\n\n' + nuevo; else msgs.push({ role: 'user', content: nuevo });
    const pedido = {
      model: modelo, max_tokens: 900,   // 3.70: respuestas cortas = gasto mínimo (la herramienta trae 1–3 frases)
      output_config: { effort: 'low' },                                     // chat corto: esfuerzo bajo (más rápido y barato)
      system: [
        { type: 'text', text: REGLAS },
        { type: 'text', text: '<negocio>\n' + contextoNegocio(negocio || {}) + '\n</negocio>', cache_control: { type: 'ephemeral' } }   // reglas + negocio se guardan en caché
      ],
      tools: [HERRAMIENTA], tool_choice: { type: 'auto' },
      messages: msgs
    };
    // Haiku no tiene respaldo del servidor si declina: va por la vía normal. Opus/Sonnet sí: si declina, el servidor intenta con otro modelo.
    const llamar = (p) => (/haiku/.test(modelo) ? sdk().messages.create(p)
      : sdk().beta.messages.create(Object.assign({ betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }, p)));
    let r = await llamar(pedido);
    const gasto = { entrada: 0, cache: 0, salida: 0 };
    const sumar = (x) => { const u = x.usage || {}; gasto.entrada += u.input_tokens || 0; gasto.cache += u.cache_read_input_tokens || 0; gasto.salida += u.output_tokens || 0; };
    sumar(r);
    if (r.stop_reason === 'refusal') return { ok: false, motivo: 'declinó', gasto };
    let b = (r.content || []).find((x) => x.type === 'tool_use' && x.name === 'responder');
    // 3.79 · caso del examen (4-dic): a veces contesta con texto suelto sin la herramienta → el código no entiende y caían las reglas (saludo frío).
    //    Se le pide UNA vez más, recordándole que debe llamar a «responder» (con el texto que ya escribió como borrador). (Se deja tool_choice «auto»: no se fuerza la herramienta.)
    if (!b) {
      const borrador = (r.content || []).filter((x) => x.type === 'text').map((x) => x.text).join(' ').trim().slice(0, 600);
      const otra = Object.assign({}, pedido, { messages: msgs.concat([{ role: 'assistant', content: borrador || '…' }, { role: 'user', content: 'Responde llamando a la herramienta "responder" (una sola vez), con la acción que corresponda.' }]) });
      r = await llamar(otra); sumar(r);
      if (r.stop_reason === 'refusal') return { ok: false, motivo: 'declinó', gasto };
      b = (r.content || []).find((x) => x.type === 'tool_use' && x.name === 'responder');
    }
    if (!b) return { ok: false, motivo: 'no usó la herramienta', gasto };
    let x = b.input; if (typeof x === 'string') { try { x = JSON.parse(x); } catch (e) { return { ok: false, motivo: 'respuesta dañada', gasto }; } }
    if (!x || ACCIONES.indexOf(x.accion) < 0) return { ok: false, motivo: 'acción desconocida', gasto };
    const texto = String(x.texto || '').trim().slice(0, 700);
    if (x.accion === 'responder' && !texto) return { ok: false, motivo: 'sin texto', gasto };
    const f = String(x.fecha || '').trim(), h = String(x.hora || '').trim();
    return { ok: true, accion: x.accion, texto, preguntaDueno: String(x.pregunta_dueno || '').trim().slice(0, 400), gasto,
      opcion: String(x.opcion || '').trim().slice(0, 80), servicio: String(x.servicio || '').trim().slice(0, 80),
      fecha: /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : '', hora: /^([01]\d|2[0-3]):[0-5]\d$/.test(h) ? h : '', noCliente: x.no_cliente === true };
  }
  // 📸 3.76 · ¿ESTA FOTO ES UN PAGO? (Alex: «vi varios screenshots tomados como pago y no lo eran»). Solo clasifica: no le escribe a nadie.
  //    pago = comprobante de transferencia / consignación / Nequi / Bre-B / recibo de banco · diseno = foto de uñas, pestañas, peinado, referencia
  //    otra = cualquier otra cosa (pantallazo de un chat, de la agenda, un meme, una persona…). Ante la duda, «pago» (lo revisa el dueño igual).
  async function clasificarFoto({ base64, mime, texto }) {
    const r = await sdk().messages.create({
      model: modelo, max_tokens: 200, output_config: { effort: 'low' },
      system: 'Clasificas imágenes que un cliente le manda por WhatsApp a un negocio con cita (uñas, pestañas, barbería, spa). Solo dices qué es, llamando a la herramienta "foto".',
      tools: [FOTO], tool_choice: { type: 'tool', name: 'foto' },
      messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: /^image\/(jpeg|png|gif|webp)$/.test(mime) ? mime : 'image/jpeg', data: String(base64 || '').replace(/^data:[^,]+,/, '') } },
        { type: 'text', text: 'Texto que vino con la foto: «' + limpia(texto || '', 300) + '». ¿Es un comprobante de pago?' }] }]
    });
    const uso = r.usage || {}, gasto = { entrada: uso.input_tokens || 0, cache: uso.cache_read_input_tokens || 0, salida: uso.output_tokens || 0 };
    const b = (r.content || []).find((x) => x.type === 'tool_use' && x.name === 'foto');
    if (!b || !b.input || ['pago', 'diseno', 'otra'].indexOf(b.input.tipo) < 0) return { ok: false, gasto };
    return { ok: true, tipo: b.input.tipo, que: String(b.input.que || '').slice(0, 120), gasto };
  }
  return { pensar, clasificarFoto };
}
const FOTO = {
  name: 'foto', description: 'Qué es la imagen.', strict: true,
  input_schema: { type: 'object', additionalProperties: false, required: ['tipo', 'que'], properties: {
    tipo: { type: 'string', enum: ['pago', 'diseno', 'otra'], description: 'pago = comprobante de transferencia/consignación/Nequi/Daviplata/Bre-B/recibo bancario con un valor pagado · diseno = uñas, pestañas, cejas, peinado, corte o referencia de un servicio · otra = cualquier otra cosa (pantallazo de un chat, de la agenda o de una página, meme, persona, lugar). Si dudas entre pago y otra cosa, pago.' },
    que: { type: 'string', description: 'Qué se ve, en pocas palabras (sin nombres, números de cuenta ni teléfonos).' } } }
};

module.exports = { FOTO, crear, contextoNegocio, contextoCliente, fechaLarga, REGLAS, HERRAMIENTA, ACCIONES, MODELO };
