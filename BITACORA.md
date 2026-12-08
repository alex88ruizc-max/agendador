# 📒 Bitácora de Tu Agenda (tuagenda.vip)

> **Regla:** cada cambio al proyecto se anota aquí, en «Historial», el mismo día. Esto se hace antes de entregar el zip.
> Aquí se guarda todo lo que hay que saber para retomar el proyecto sin perder nada.
> Última actualización: **2026-12-01** · Mary **agendador-ia-3.80** · Página **2026-11-28d** · Servidor de Google **2026-10-10n** (cuenta nueva)

---

## 🚫 REGLA UNIVERSAL N.º 1 — EPIC NO SE TOCA (manda sobre todo lo demás)
**Epic** (Mary de Epic, Luisa, la tienda, epic-waha, epic-tiendas, Epic Channels y todo lo que sea de Epic) y **cualquier otro proyecto**:
- ✅ **Solo se puede COPIAR**: leer su código o su versión y hacer una copia propia del agendador, aparte y con su propio nombre.
- ❌ **JAMÁS se modifica**: ni sus contenedores, ni sus redes, ni sus webhooks, ni sus sesiones de WhatsApp, ni sus archivos, ni su base de datos, ni sus repositorios. Ni reiniciarlo, ni detenerlo, ni conectarlo o desconectarlo de nada.
- ❌ **Ni siquiera para «deshacer», «arreglar» o «limpiar»**. (El 2026-11-12 sacar `epic-waha` de una red «para deshacer» le cortó la conexión a la tienda de Epic.)
- ❌ Ningún script del agendador ejecuta comandos sobre contenedores o archivos que no sean del agendador (`agendador-ia`, `evolution-agendador`, `postgres-agendador`, `waha-agendador`, `oido-agendador`, `~/agendador`).
- 🛑 Si algún paso pudiera afectar a Epic, **se para y se le pregunta a Alex**. Solo Alex, con palabras explícitas, puede autorizar algo sobre Epic.
Ver también `CLAUDE.md` y `vps/LEEME.txt`.

## 🖥️ REGLAS DEL SERVIDOR (VPS compartido con Epic Streaming) — obligatorias (orden de Alex, 2026-11-12)
1. **Contenedores con nombre, siempre.**
   - Nunca «docker run» sin --name. Se usa docker compose dentro de la carpeta del agendador (proyecto `agendador-ia`).
   - Tarea de una sola vez: `docker compose run --rm --name agendador-tarea-<algo> <servicio> …` (el --rm es obligatorio).
   - Al terminar cada trabajo: «docker ps -a» y confirmar que no quedó ningún contenedor del agendador sin nombre ni detenido. Si quedó uno, se borra y se dice.
2. **Solo lo del agendador.**
   - Nuestros: agendador-ia, evolution-agendador, waha-agendador, oido-agendador, postgres-agendador (y las tareas agendador-tarea-…).
   - No se toca, reinicia, detiene ni borra nada que empiece por epic-, ni evolution, evolution-estados, evo_postgres, evo_redis, luisa-fotos, mary-oido, n8n_db, epic-n8n ni tunel-pc.
   - Nunca «docker system prune», «docker volume prune», «docker image prune» ni «docker rm» sobre algo que no sea nuestro.
3. **WhatsApp.**
   - El agendador solo se vincula con su propio número, nunca con el de la tienda Epic Streaming.
   - Nunca se cierra, desvincula ni reinicia una sesión de WhatsApp que no sea del agendador.
   - Antes de vincular un número, se le pregunta a Alex cuál es y se espera su confirmación.
4. **Recursos.**
   - El servidor tiene 2 núcleos y lo comparte con Mary (Epic), que atiende clientes.
   - Construcciones pesadas, de una en una y con `nice -n 19`.
   - Si algo va a ocupar más de 5 GB de disco, se avisa antes.
5. **Antes de terminar**, decir en una línea: qué contenedores se crearon, cuáles se borraron y que «docker ps -a» quedó limpio.

---

## 🧭 Qué es
**Tu Agenda** es un agendador de citas por suscripción para cualquier tipo de negocio: uñas, pestañas, barbería, spa, consultorios…

- **Página del cliente:** categorías y cupos libres a la vista. Pide iniciar sesión con Google o con correo solo al momento de apartar. Cobra el abono.
- **Panel del dueño** (`admin.html`) y **panel de la plataforma** (`super.html`).
- **Mary** es la recepcionista de WhatsApp y vive en el VPS. **No tiene IA**: siempre responde con plantillas fijas.

---

## 🗺️ Dónde vive cada cosa
| Pieza | Dónde | Cómo se actualiza |
|---|---|---|
| Página tuagenda.vip | Este repo, en la raíz (GitHub Pages, rama `main`) | Zip `agendador-web-AAAA-MM-DDx.zip` → bot de Telegram «Agendador VPS» (el cartero) |
| Mary + cartero (VPS) | Código en `vps/` de este repo; en el VPS vive en `~/agendador` | Zip `agendador-ia-X.Y.zip` → mismo bot |
| Servidor de Google (Apps Script) | Cuenta **tuagenda.servidor@gmail.com**. Los complementos `vps/gs/mary.gs` y `correo.gs` los sube el VPS | Viajan en el zip de Mary (carpeta `gs/`) |
| Base de datos | Firebase / Firestore, proyecto `agendador-alex` | — |
| Mapa del código | `graphify-out/` (Graphify) | `graphify update .` después de cada cambio |

**VPS:** `ubuntu@168.138.128.157`. Desde PowerShell en el PC:
```powershell
$k = "C:\evolution\ssh-key-2026-10-29 (2).key"; $d = "ubuntu@168.138.128.157"
ssh -i $k $d
```

**Contenedores del agendador** (red `agendador-red`). Todos son propios; ninguno es de Epic.
- `agendador-ia`: Mary. Escucha en 127.0.0.1:3070, que adentro es el 3060.
- `evolution-agendador`: 127.0.0.1:8095.
- `postgres-agendador`.
- `waha-agendador`: 127.0.0.1:3080. Existe desde la 2.6 y lo enciende `configurar-waha.sh`.
- El cartero corre como servicio de systemd: `agendador-cartero`.

**Archivos clave en el VPS (`~/agendador`):**
- `agendador-ia.env`: modo de Mary, números de prueba, GAS_URL, claves.
- `negocios.json`: qué WhatsApp atiende Mary y con qué motor.
- `.env`: imágenes de Docker y claves internas.
- `cartero.env`: token de Telegram y de GitHub.
- `respaldo/`.

---

## 👩‍💼 Qué hace Mary (reglas actuales)
- **Cliente sin cita:** le manda el link para agendar y cuántos cupos quedan hoy.
- **Cliente con cita:** le muestra la cita con el link «Mi cita» para cambiarla o cancelarla, y el abono que falta si aplica.
- **Si el dueño escribe a mano** en un chat, Mary se calla **15 min** en ese chat.
- **Si el cliente tiene la cita confirmada**, solo responde a patrones: hola, buenas, confirmar, cancelar, cambiar, reagendar, pago, hora, código R-…
- **No repite** la misma respuesta en 15 min. Como máximo responde 2 veces seguidas lo mismo.
- **Captura del pago:** la cita pasa a «en revisión» y el dueño recibe la captura en Telegram con ✅ Aprobar / ❌ Rechazar. Después Mary le avisa al cliente.
- **Correo del banco (IMAP):** si un pago coincide con una cita, la confirma sola. Si tiene dudas, le avisa al dueño.
- **Estados de WhatsApp:** «Cupos de hoy» a las 7:30 y «Tu semana» los lunes.
- **Recordatorio** 2 h antes de cada cita.
- **Modos** (`MARY_MODO`):
  - `prueba`: solo atiende los números de `MARY_PRUEBA`.
  - `todos`: atiende a todos los clientes.
  - `apagado`: no hace nada.
- **Desde la 2.6, `/registro` dice por qué se calló.**

---

## 🧪 Bancos de pruebas (copia de la idea del banco de Epic; no usan nada de Epic)
- **`vps/banco/pruebas.js`:** prueba piezas sueltas (textos, correos, estados, reglas). 17 pruebas.
- **`vps/banco/escenarios.js`:** Mary completa con WhatsApp (WAHA y Evolution) y Google simulados. Manda avisos reales y revisa qué contestó. 18 escenarios.
- `actualizar.sh` corre los dos antes de instalar. **Si uno falla, no instala**, y si la versión nueva no arranca vuelve sola a la anterior.
- **`vps/banco/web.js`:** banco de la página, que el cartero corre antes de subir un zip de la página. Revisa:
  - errores de escritura en los `.js`;
  - que todos los `?v=` sean iguales a `APP_VERSION`;
  - que lo que importa o enlaza cada página exista;
  - que `API_URL` en `config.js` sea válida.

  **Si algo falla, no sube nada.**

**Antes de entregar cualquier zip:**
```bash
cd vps && node --test banco/pruebas.js banco/escenarios.js banco/reglas.js   # Mary + regla N.º 1
node vps/banco/web.js <carpeta con los archivos de la página>  # página
```

---

## ⏳ Pendientes
00. **🆘 Línea de soporte (HECHA en la 3.58, falta probarla en real):** Alex la vincula con `/soporte vincular 57…`, la prende en el súper panel y prueba el botón «¿Necesitas ayuda?» desde el panel de una tienda. Ideas para después: reconocer al dueño que escribe directo sin el botón; ayuda con IA.
    Un bot ahí responde SOLO a los dueños de tiendas (los reconoce por su número) con autoayuda de Tu Agenda, y Alex puede responder él mismo. A nadie más de su agenda le responde.
    Antes de hacerlo: confirmar con Alex el número, vincularlo (regla del servidor: preguntar y esperar su confirmación) y definir de dónde salen las respuestas.
0. Planes parte 2: con los interruptores del bot ya se puede apagar en general; falta por PLAN (Básico con candado «Desbloquéalo con Gold») y el panel de ingresos bloqueado en prueba y Básico. Segundo WhatsApp +$20.000 (Gold).
1. Instalar 3.1 + página 2026-11-12b y probar el agendamiento por listas con El Barba (tu 318) desde el número aparte. Luego `MARY_MODO=todos`.
   Verificar en un celular real: que la lista llegue por WAHA (si no, sale el texto con números) y que la invitación entre al calendario.
   El panel guarda `maryReminderMinutes` en settings: confirmar que las reglas de Firestore lo dejan guardar.
8. ✅ Oído probado con una nota de voz real (3.17/3.18).
2. Que el panel conecte por WAHA (hoy conecta por Evolution). WAHA gratis = 1 WhatsApp: para varios negocios, arreglar Evolution o WAHA Plus.
3. Generar la APK con `/apk` en el bot. Falta confirmar si ya se hizo.
4. **Rotar secretos** que quedaron expuestos en chats anteriores:
   - llave de la cuenta de servicio de Firebase (id 0dd1d316…);
   - token del bot de Telegram del agendador (8454986905:…);
   - secreto de la app de Meta.
5. Borrar el proyecto viejo de Apps Script en la cuenta alex88ruizc cuando lleve 2 o 3 semanas sin uso. Los activadores ya se borraron.
6. Opcional: agregar «Enviar correo como» `citas@tuagenda.vip` en el Gmail nuevo. Quedó con error de autenticación SMTP y se dejó para después.
7. Problema de estados de **Luisa (Epic)**: le llegan a solo 3 o 4 personas. Es del proyecto Epic, así que **no se toca** sin permiso explícito de Alex.

---

## 📜 Historial (lo más nuevo arriba)

### 2026-12-08 · agendador-ia-3.80 · «las 3D» no es una hora · «agéndame para el 12» · presupuesto · «8 sm» · nombres comunes
- **Informe 7-dic:** examen 98,3 (3.79, el primero sin días de la semana). Los fallos del día fueron en la mañana, todavía con la 3.78 (el menú frío repetido 4 veces era el tope de 8 por chat: ya arreglado en la 3.79). Alex: «Sí».
- **«Me voy a hacer las 3D»** (pestañas 3D) se leía como «a las 3» y ofrecía las 3 p. m.: `horaPedida` ignora «2D/3D/4D/5D».
- **«Agéndame para el 12»** mostraba los servicios y olvidaba el día: si pide agendar con un día (sin hora), salen los cupos de ESE día.
- **Cerebro:** «¿cuánto sería todo?» / «el presupuesto» → suma los precios del panel de lo que nombró y da el total; una hora con error de tipeo («8 sm», «8 an») → pregunta «¿de la mañana o de la noche?».
- **🔒 Privacidad:** lista de nombres comunes (Jordan, Ivana, Valentina…) que se tapan donde estén, con o sin mayúscula (no van nombres que son palabras normales: Luz, Rosa, Paz, Sol, Flor, julio…). Los dos nombres del 7-dic ya se borraron a mano de la copia privada.
- Examen: E30 (presupuesto) y E31 («8 sm»): 31 casos. Banco: 264 normal.

### 2026-12-07 · agendador-ia-3.79 · ⏳ si Google falla, nunca más «Tuve un problema» · 🧠 el cerebro siempre con su formulario · 🎓 examen sin días de la semana
- **Informes 4, 5 y 6-dic** (3.78): examen 88,5 → 76,9 → 82,7. La baja del fin de semana era del examen (el negocio de prueba cerraba domingo y el cerebro decía «mañana domingo cerramos», que era cierto). Alex: «Sí, que esto no pase nunca más».
- **⏳ Google sin responder** (caso real 6-dic 11 p. m.: dos mensajes, uno un chisme, recibieron «😅 Tuve un problema para revisar tu cita» con el link): `googleFallo` + `tickReintentos`. Si el mensaje es de citas (o un saludo): «⏳ Dame un momento, ya te reviso 🙏» (una vez cada 30 min) y el bot lo reintenta solo cada 2 min, hasta 5 veces; si Google sigue caído ~10 min, recién ahí «Se me demoró el sistema» con el link. Si no es de citas: no responde. Si el cliente escribe algo nuevo, se atiende lo nuevo (el reintento viejo se descarta). El reintento no pasa por el freno de mensajes repetidos.
- **🧠 Sin formulario** (examen 4-dic: «no usó la herramienta» → caían las reglas): si el cerebro contesta texto suelto, se le pide UNA vez más que use «responder» (el gasto de las dos se suma). `tool_choice` sigue en «auto».
- **Tope por chat 15** (antes 8): una clienta que escribió mucho el 5-dic terminó en el menú frío. El tope por tienda sigue en 40/día.
- **💸 Cobros y cuotas** («quedo atento a la cuota de hoy»): si el cerebro lo pasa al dueño, queda como «no es cliente» y el bot se calla 12 h en ese chat.
- **Cerebro:** si la clienta YA tiene cita, «¿qué me falta?» / «¿a qué hora es?» se responde sobre ESA cita; «estoy en una cita / ocupada / después te escribo» → frase corta.
- **🔒 Privacidad** (casos 5 y 6-dic): se tapan «X me dijo», «le habla a X», «donde X» y barrios («villa…», «barrio…»). Lo que se coló ya se borró a mano de la copia privada.
- **🎓 Examen:** el negocio de prueba abre todos los días de 8 a. m. a 9 p. m. (la nota ya no cambia según el día); E25/E26 aceptan lo razonable; casos nuevos E27–E29 (29 en total).
- Banco: 261 normal.

### 2026-12-04 · agendador-ia-3.78 · 🔔 avisos al dueño sin bombardear · 🤫 no clientes · 📅 día claro · 🔒 datos junto a un teléfono
- **Informe 3-dic** (3.77 instalada): examen 97,9 (por versión 91,7); 24 consultas, US$0,0067; fotos «otra» 3 → al dueño (la 3.76 funciona). Alex: «sí» a las 5 correcciones.
- **🔔 Avisos al dueño** (caso real: un vecino que vendía almuerzos escribió 7 veces): `avisoAlDueno` → máximo UN aviso por chat cada 2 horas (preguntas que no sabe, fotos, links). Lo que llega en medio se guarda y `tickAvisosDueno` (cada 10 min) lo manda junto en «📝 Más mensajes del mismo chat». El aviso «no puede ir» sigue aparte (una vez por cita al día).
- **🤫 No clientes:** el cerebro tiene `no_cliente` (vecino, vendedor, domicilio, cobro, publicidad): responde una vez («Se lo paso al negocio») y el bot se calla 12 h en ese chat; si escribe para pedir cita o cupos, vuelve a atender.
- **📅 Día claro** (caso real: «agendar cita hoy jueves» → el cerebro dijo «para hoy jueves» y la lista era del viernes): con agendar/cupos el cerebro ya no manda frase de puente; y si el día pedido no tiene cupos: «😕 Hoy ya no hay cupos. Te muestro mañana 👇» (antes no decía qué día mostraba). Falta el /registro para saber si hoy de verdad no había cupo.
- **🔒 Privacidad** (caso real: «[número] | luz granados | 33 | Veci»): en una línea con un teléfono se tapan las palabras («dato»). El nombre ya se quitó a mano de la copia privada.
- **Cerebro:** «ok / listo / gracias» sueltos → nada o una frase corta, sin ofrecer cambios.
- Examen: E25–E26 (vecino). Banco: 254 normal.

### 2026-12-03 · agendador-ia-3.77 · 🤒 aviso «no puede ir» · 📎 links al dueño · 🔒 casos sin nombres · 🧹 revisión de espacio
- **Alex** dijo «sí» a las correcciones de los informes del 1 y 2-dic, y «revisa el VPS en tu parte y dime qué puedes borrar, ojo sin tocar Epic».
- **Informes:** examen 100 (1-dic) y 88,9 (2-dic, misma versión: la IA no responde siempre igual). Cerebro activo: 7–11 consultas al día, ≈ US$0,002.
- **🤒 «No voy a poder ir»** (caso real 2-dic: «amanecí con vómito», la cita de las 6 p. m. seguía activa y el dueño no sabía): `NO_VOY` + `avisoNoVa` → al WhatsApp de avisos del dueño le llega «🤒 Fulana dice que no puede ir a su cita · Hoy 6:00 p. m. · «…» · La cita sigue activa». Una vez por cita al día. La cita NO se cancela sola.
- **💬 Conversación personal:** si el cerebro venía hablando con la clienta (30 min) y sigue contando algo que no es pedir cita, las reglas ya no la interrumpen con el saludo y la cita. Regla nueva del cerebro: en lo personal responde él («responder»), no «reglas».
- **📎 Links de referencia** (Instagram, TikTok, Facebook, Pinterest, YouTube): como una foto → «Déjame preguntarle al negocio» + aviso al dueño (antes: «no puedo abrir enlaces»).
- **Cerebro (reglas del prompt):** lo que no es de citas (cobros, deudas, cuotas, asuntos personales con el dueño) → «dueno» (caso 1-dic: le habló del abono); nunca dice si hay o no cupos (caso 1-dic: «hoy ya no tenemos cupos» sin verlos); «listo / dale / bueno» frente a una sola opción = elegirla; «bueno para el miércoles» = cupos de ese día.
- **🔒 Casos sin nombres** (caso 2-dic: se colaron el nombre de una clienta y el del negocio): `anonimizar` busca los nombres sin importar tildes, usa también el nombre de la cita, tapa «¡Perfecto, Fulana!» y «tu cita en X quedó». El cartero repasa lo mismo al subir (`limpiar_casos`). Los casos ya subidos se limpiaron a mano en la copia privada (30-nov y 2-dic).
- **Casos bien marcados:** la marca «cerebro:…» solo se pone cuando el cerebro de verdad actuó.
- **🧹 Revisión de espacio (cartero `revisar_espacio`, `/espacio`):** SOLO MIRA y SOLO lo del agendador: ~/agendador y datos, nuestras imágenes (en uso / sin uso), imágenes viejas sin nombre del agendador, volúmenes, registros de nuestros contenedores y sueltos. Del servidor solo el total del disco. No borra nada. Una vez al día (desde las 6 p. m.) la sube a la copia privada (`agendador/vps/espacio-AAAA-MM-DD.txt`) para que Claude proponga qué borrar. Borrar algo será otro paso, con el «sí» de Alex.
- **Examen:** 6 casos reales nuevos (E19–E24). Banco: 249 normal.
- Trae lo de la 3.76 (la IA mira si la foto es un pago).

### 2026-12-01 · agendador-ia-3.76 · 📸 la IA mira si la foto es un pago
- **Alex:** preguntó por qué decía que el cerebro «no puede ver fotos» (Claude sí puede; era Mary la que no le pasaba la foto). Eligió la opción B: «ve la foto solo para saber si es un pago; vi varios screenshots tomados como pago y no lo eran».
- **`ia.js` · `clasificarFoto`:** le manda la imagen a Claude (Haiku) con la herramienta `foto` y solo puede decir `pago`, `diseno` u `otra` (ante la duda, `pago`). No le escribe a nadie. Cuesta ≈ US$0,0002 por foto y cuenta en el tope diario.
- **`principal.js` · `fotoEsPago`:** antes de registrar una foto como comprobante, la IA la mira. Si NO es un pago, no se registra: a la clienta le llega «📷 Recibido. Se lo paso al negocio y te responden por aquí 🙏» (o «…si te lo pueden hacer» si es un diseño) y al WhatsApp de avisos del dueño «📷 Un cliente mandó una imagen (no es un pago)». Funciona con la IA en prueba o activa; apagada, sin llave, sin tope, si falla o si es un PDF: como antes (se toma como pago).
- `/salud` e `/ia` cuentan las fotos del día por tipo. La regla del chat dice ahora «en esta conversación no ves las fotos» (el chat del cerebro no las recibe).
- Banco: 4 pruebas nuevas (245 normal). El examen diario no trae fotos (no se guardan fotos de clientes).

### 2026-12-01 · agendador-ia-3.75 · 🔢 los números de versión nunca se repiten
- **Orden de Alex:** «estás repitiendo los números de las versiones, pon una orden que nunca se repita» (la 3.71 se mandó dos veces con distinto contenido).
- **Regla** en `CLAUDE.md` (las dos copias): cada zip entregado lleva un número nuevo; corregir un zip ya mandado = subir el número.
- **Banco (`reglas.js`):** falla si la versión no es la misma en `principal.js`, `gs/mary.gs` y `LEEME.txt`, o si esa versión tiene más de una entrada en esta bitácora.
- **Cartero (`version_repetida`):** guarda la huella (sha256) de cada zip instalado en `datos/versiones-instaladas.json`. Si llega un zip con un nombre ya instalado y distinto por dentro, NO lo instala y avisa «pídele a Claude el zip con un número nuevo». El mismo zip exacto sí se puede reenviar. Vale para Mary y para la página. Empieza a cuidar desde la instalación siguiente a la 3.75 (la 3.75 la instala el cartero viejo).
- Trae todo lo de la 3.74.

### 2026-12-01 · agendador-ia-3.74 · 📷 «¿Esta me la puedo hacer?» con una foto → al dueño
- **Alex:** «Cuando una clienta manda una foto y pregunta "¿esta me la puedo hacer?", que se lo pase al dueño».
- **Antes:** toda foto se tomaba como comprobante de pago; la pregunta recibía el menú de bienvenida, y en el examen la IA contestó «¡Claro que sí!» sin ver la foto.
- **Ahora (`principal.js` · `FOTO_PIDE`, `fotoAlDueno`):** si la foto trae esa pregunta (o la clienta la escribe hasta 15 min después de mandar una foto), el bot responde «📷 Recibido. Déjame preguntarle al negocio si te lo pueden hacer y te aviso por aquí 🙏» y al WhatsApp de avisos del dueño le llega «📷 Un cliente mandó una foto y pregunta si se la pueden hacer…». No pasa por la IA (no gasta) y funciona aunque la IA esté apagada. Una foto con «ya pagué», «comprobante», «Nequi»… sigue siendo el pago.
- **IA:** regla nueva en `ia.js`: no puede ver fotos; nunca dice que sí ni da precio de una foto: «dueno». El examen (E14) ahora solo acepta «dueno».
- Banco: 3 escenarios nuevos (240 normal).

### 2026-12-01 · agendador-ia-3.73 · 📆 seguimiento diario del cerebro (informe a las 8 p. m.)
- **Primer examen real (3.71, 30-nov):** **94,4 / 100** en 18 casos reales, costó US$0,0045. Falló E17 («Si mija yo miro en el link…» → «reglas», esperaba no responder). Ojo aunque el examen lo dio por bueno: a «¿Esta me la puedo hacer??» (con foto) contestó «¡Claro que sí!» sin ver la foto; debería pasárselo al dueño (corrección propuesta, sin hacer).
- **Orden de Alex:** «debe seguir en seguimiento y haciéndole examen todos los días; me das el update a las 8 p. m. todos los días con las correcciones propuestas».
- **Cartero · `examen_diario()`:** todos los días desde las **7:00 p. m.** (Bogotá) corre el examen en `agendador-ia` y sube a la copia privada `agendador/examen/AAAA-MM-DD-diario.txt` (nota + versión + lo que hizo la IA hoy), y los casos del día. No le escribe a Alex.
- **Casos:** ahora dicen lo que decidió el cerebro (`via: "cerebro:elegir ap:si"`, `"cerebro:cupos 2026-12-02"`…), para ver en los chats reales qué hizo.
- **Claude** tiene una tarea programada a las **7:40 p. m.** (Bogotá): lee el examen y los casos del día y le da a Alex el informe con las correcciones propuestas antes de las 8 p. m. Las correcciones se hacen solo con el «sí» de Alex.

### 2026-12-01 · agendador-ia-3.71 · 🧠 EL CEREBRO (copiado de Mary de Epic) + examen con casos reales
- **Alex:** «Cópiate de Epic hoy, instaló el cerebro». Leído en la copia de Epic (ESTADO 1796–1908, CLAUDE 106–135): cerebro 521, encendido allá el 30-nov 6:11 p. m. para preguntas y ventas. Idea: una IA con libreta del cliente + conversación + reglas + catálogo que **elige una acción de una lista cerrada**; **el código verifica**; corre callado primero y se enciende con su interruptor; antes de encender, un **examen fijo con chats reales**.
- **Lo que se copió (con código propio):**
  - `ia.js`: acciones cerradas `responder · elegir · agendar · cupos · cancelar · cambiar · dueno · nada · reglas`, con los datos `opcion`, `servicio`, `fecha` (AAAA-MM-DD) y `hora` (HH:MM). Recibe la fecha de hoy, la **libreta del cliente** (nombre, veces que ha venido, lo de siempre, sus citas) y la **lista que tiene abierta** (ids y títulos). Lo que devuelve se limpia (fecha u hora mal escritas no pasan).
  - `principal.js` · `cerebro()`: con `/ia activo`, cada mensaje ESCRITO lo lee primero el cerebro. No gasta en toques de lista, números, el título exacto de una opción, ni «hola» / «ok» sin lista abierta. Si falla, dice «reglas» o se acaba el tope del día, atienden las reglas como siempre.
  - **El código verifica:** la opción tiene que estar en la lista; la fecha tiene que ser de hoy a 60 días; el servicio tiene que existir. Apartar, confirmar o cancelar por «elegir» se frena si el mensaje trae «no / mejor / pero / otra semana». «Cancelar» nunca cancela de una: sale «¿Deseas cancelarla o reagendarla?». Agendar con día y hora sale como oferta con «¿Lo apartas?».
  - En **sombra** (como está hoy) la IA ve lo mismo que vería el cerebro (libreta, lista abierta, fecha) y `/registro` dice «regla: … · cerebro: …».
  - `/salud` e `/ia` cuentan lo que hizo el cerebro hoy.
- **Arreglos de reglas (casos reales del 28 al 30-nov, sin IA):**
  - «**Si no** mejor la otra semana» se tomaba como «sí, apártalo» y le apartó el sábado 8 a. m. → `esSi` ya no acepta un sí seguido de no / mejor / pero / sino ni que hable de otro día.
  - «Yeraldin Rangel **mi reina**» quedaba como nombre «… Mi» y la saludaba «Hola Mi» → `sinCarino` quita los cariños del nombre («mi reina», «mija», «mi amor», «gracias»…); la primera palabra se respeta («Bella Ruiz»).
- **🎓 Examen del cerebro** (`vps/banco/examen.js` + `banco/examen/casos.jsonl`): 18 casos reales anonimizados con la acción correcta (y las prohibidas: «Si no mejor la otra semana» NUNCA aparta). En el cartero: **`/ia examen`** corre el cerebro de verdad en `agendador-ia` y da la nota (meta: 85/100 para pasar a `/ia activo`). Cuesta menos de 1 centavo de dólar.
- **3.72 · Examen automático** (salió primero con el mismo nombre 3.71 y Alex no podía distinguirlo: «cambia el número»; ahora es la 3.72) (Alex: «¿por qué tengo que escribir examen? si te tengo a ti para eso»): el cartero corre el examen **solo**, una vez por versión, apenas Mary nueva responde en `/salud`. Le manda la nota a Alex por Telegram y sube el resultado (sin claves) a la copia privada `agendador-epic-copia/agendador/examen/`, para que Claude lo lea sin pedirle nada. `/ia examen` sigue para correrlo a mano.
- **Pendiente sin verificar:** a una clienta se le canceló una cita después de «Ok gracias» (30-nov). Falta mirar `/registro` del VPS: los casos guardados no alcanzan para saber la causa.
- Banco: 15 pruebas nuevas (escenarios del cerebro con IA falsa, `esSi`, `sinCarino`, herramienta, examen). Total 237 normal y también «como VPS» (sin fallas).

### 2026-11-28 · página 2026-11-28d · 🧾 «Crea tu agenda» con estilo de pantalla de pago (en blanco)
- **Alex** mandó una pantalla de pago de otra app como ejemplo; se le mostró la muestra en blanco y dijo «sí».
- **`app.js` · `renderTrialPlans`:** dibujo arriba, «Tu agenda llena, sin contestar chats», **3 beneficios que cambian según el plan tocado** (prueba / Básico / Gold, solo cosas que ya hace), tarjetas en orden prueba → recomendado → el otro (con «RECOMENDADO» y «🔥 Súper oferta de lanzamiento» del súper panel), la frase que quita el miedo («Sin tarjeta y sin cobros automáticos. Tu prueba termina el <fecha>… Nada se cobra solo» o «Pagas mes a mes… si no renuevas, no se cobra nada»), un solo botón («Crear mi agenda gratis» / «Seguir con Gold») y «Ver todo lo que incluye cada plan» (la tabla de antes, plegada). Términos y Privacidad abajo.
- **No se copió** del ejemplo: el precio semanal para inflar el ahorro, el fondo oscuro ni el cobro automático.
- Estilos en `premium.css` (`.pw-…`). Revisado a 400 px sin desbordes ni errores. Prueba nueva.

### 2026-11-28 · página 2026-11-28c · 👑 el plan a la vista en el panel
- **Pedido de Alex (captura del Inicio de una tienda):** «debe notarse el plan en el que está, que sea visible, y que al hacer clic te lleve a pagar o cambiar el plan».
- **Panel (`admin.html`, `admin.js` · `pintarPlanPill`):** debajo del nombre del negocio, una etiqueta: «👑 Plan Gold · hasta el sáb, 13/12 ›» · ámbar «Plan Gold · vence en 2 días · Renovar ›» (7 días o menos) · «🎁 Prueba gratis · quedan 9 días · Elegir plan ›» · roja «⚠️ Tu prueba gratis terminó / Plan Gold vencido · Renovar ›». Un toque abre «Mi plan». Se ve en todas las secciones del panel, solo para el dueño (y el súper viéndolo). Sin precios del súper panel no se muestra.
- Prueba nueva. `tailwind.css` rearmado.

### 2026-11-28 · agendador-ia-3.70 · 💸 gasto de la IA súper mínimo
- **Estado que mandó Alex (/ia):** llave ✅ guardada · modo prueba (sombra) · claude-haiku-5-5 · 0 consultas hoy (nadie había escrito desde el reinicio). Alex: «ojo, el gasto debe ser súper mínimo».
- **Cambios:** topes más bajos por defecto: **40 consultas al día por tienda** (`IA_TOPE_DIA`, antes 150) y **8 por chat** (`IA_TOPE_CHAT`, antes 20); respuesta máxima 900 tokens (antes 2.000); el contador de «hoy» se reinicia de verdad cada día; `/ia` muestra el **gasto de hoy en dólares** (precios de Haiku 5.5: US$0,10 por millón de tokens de entrada y US$0,50 de salida, cambiables con `IA_USD_ENTRADA` / `IA_USD_SALIDA`).
- **Cuenta:** una consulta ≈ 2.000–3.000 tokens de entrada y ~200 de salida ≈ US$0,0004. Con el tope, el peor caso de una tienda es ≈ US$0,02 al día.

### 2026-11-28 · agendador-ia-3.69 · 🎓 primeros casos reales → arreglos y pruebas
- **Llegaron los primeros 12 casos reales** (27-nov, una tienda de estética), anonimizados. Todos los resolvió la regla (la IA aún no respondió: falta la llave o está en prueba).
- **Arreglos (con reglas, sin IA):**
  - «Hola» en medio de las listas recibía «No te entendí 🙈» → ahora el saludo de siempre.
  - «a listo ok» (o «ok», «listo gracias», 👍) después de hablar disparaba el saludo completo con los cupos → ahora no se responde (`esAcuse`, regla de Mary de Epic: «ok suelto no es pedido»). En medio de las listas tampoco repite la lista.
  - Pregunta abierta en medio de las listas («Y q trae? El paquete ya q por el precio q tienes??»): con la IA **activa** la responde la IA y la lista sigue abierta; sin IA, como antes.
- **Privacidad:** se colaban apodos después de un saludo («Hola Margui», «Hola maryi») → `quitarApodos` quita la palabra que sigue a un saludo si no es una palabra común.
- **Pruebas nuevas con las frases reales** (5). 220 pasan.
- Pendiente (necesita IA activa): «masajes reductores sin quemadores, ¿tú los tienes?» y la felicitación por el grado del niño.

### 2026-11-28 · página 2026-11-28b · 💲 los precios salen SOLO del súper panel (sin precios de fábrica)
- **Orden de Alex:** «el precio debe salir de mi panel administrador solamente y ya, sin códigos ocultos ni nada».
- `common.js`: `DEFAULT_PLANS` ya no trae precios (`priceCOP: null`) ni «oferta» de fábrica. Nuevo `preciosListos(plat)`: Básico y Gold con precio > 0 del súper panel.
- «Crea tu agenda» (`app.js`): espera los precios; si no llegan, dice «No pudimos cargar los planes» con «Intentar de nuevo» (nunca un precio inventado). La sección de planes de la página de venta no sale sin precios.
- Panel del dueño (`admin.js`): «Mi plan» dice «Cargando tu plan…» hasta tener los precios; el candado de un plan no muestra precio si no hay.
- Súper panel (`super.js`): el editor muestra «sin precio» y no deja guardar sin precio de Básico y Gold.
- Prueba nueva: ningún precio de plan escrito en el código.
- **Sin verificar:** el servidor principal de Google (`Código.js`, fuera del repositorio) calcula el valor del pedido; si él tuviera precios propios no se ven desde aquí.

### 2026-11-28 · página 2026-11-28a · 💲 «Crea tu agenda» mostraba precios viejos ($40.000 en vez de $45.000)
- **Captura de Alex:** «Estos precios están mal». En el súper panel Gold está en **$45.000** (leído de `platform/public`), pero «Crea tu agenda» mostraba **$40.000** (el precio de fábrica de `common.js`).
- **Causa:** la ventana se pintaba antes de que llegaran los precios del súper panel (pasa con el link `?probar=1`, que la abre a los 0,4 s, o con un toque rápido) y no se volvía a pintar.
- **Arreglo (`app.js`):** si los precios no han llegado, dice «Cargando los planes…» y se pinta apenas llegan; si ya estaba abierta, se vuelve a pintar; si no hay conexión, usa los de fábrica (nunca se queda cargando).
- **Pendiente relacionado:** Margarita pagó $45.000 por Bre-B y no se activó solo (ver respuesta a Alex): falta saber si generó el pedido y si el correo llegó al Gmail del servidor; propuesta «pago sin identificar» (copiada de Epic) esperando su sí.

### 2026-11-27 · agendador-ia-3.68 · 🎓 casos de entrenamiento anonimizados (de los chats reales)
- **Orden de Alex:** «usa esos datos para entrenar, sin nombres ni números, es solo entrenamiento, y hazlo rápido».
- **Bot (`principal.js`, `casoAnotar` / `anonimizar`):** cada vez que el bot le contesta a un cliente (texto o lista), guarda «lo que escribió el cliente → lo que respondió el bot» en `datos/casos/AAAA-MM-DD.jsonl`, con el tipo de negocio y si respondió la regla o la IA. **Antes de guardar quita:** nombres del cliente (WhatsApp y el que dio), del negocio y del equipo, teléfonos, correos, códigos de reserva y links. Si no tiene los nombres del negocio, no guarda. Tope 3.000 al día (`CASOS_TOPE`). Solo respuestas a un cliente (no avisos ni estados).
- **Cartero:** cada 6 h sube los de hoy y ayer al repositorio PRIVADO (`agendador-epic-copia/agendador/casos/`); `/casos` lo hace ya y dice cuántos hay. Nunca a uno público.
- **Siguiente paso (Claude):** con los primeros días de casos, convertirlos en pruebas del banco (y los casos de Mary que sirven para citas).
- Prueba nueva: un mensaje con nombre, correo, celular y nombre del profesional → el caso guardado no trae ninguno. 213 pasan.
- Va con lo de la 3.67 (recordatorio de vencimiento). La página sigue en 2026-11-27a.
- **Legal:** cuando se hagan los documentos, decir que se guardan conversaciones anonimizadas para mejorar el asistente.

### 2026-11-27 · agendador-ia-3.67 · página 2026-11-27a · ⏰ recordatorio de vencimiento del plan (y de la prueba gratis)
- **Pedido de Alex:** «recordarle a los negocios cuando les falten 2 días para vencer si quieren continuar y poner los medios de pago». Dijo «sí» a: por todas las vías y también a la prueba gratis.
- **Servidor (`mary.gs`, `maryRecordarVencimientos_`):** corre dentro del lector de pagos (cada minuto) pero trabaja UNA vez al día, de 9 a. m. a 7 p. m. Recorre todos los negocios; si a `private/billing.paidUntil` le faltan 2 días (o 1, si ese día no corrió) y no se avisó para esa fecha (`maryVencAviso`), manda:
  - «⏰ Tu plan Gold vence en 2 días… ¿Quieres seguir con Tu Agenda? Renovar cuesta $40.000 al mes» + **medios de pago del súper panel** (payMethods, Bre-B, link de pago) + link a «Mi plan». En prueba gratis: «Tu prueba gratis termina… elige tu plan».
  - Por **Telegram + notificación de la app + WhatsApp de avisos** (con `tgNotify`) y **correo** con el botón «✅ Sí, quiero seguir». Al súper le llega cuántos se recordaron. Las suspendidas no.
- **Panel:** `admin.html?b=…&tab=plan` abre directo «Mi plan».
- Idea copiada de Epic: el aviso antes del corte de los alquileres. Queda pendiente el «¡Gracias por renovar!» al pagar.
- **IA (de paso, por el mapa de Epic):** regla de Alex en Epic (ESTADO 1602) «si preguntan algo, responde eso primero» sumada a `ia.js`.
- **Mapa de Epic** actualizado al 27-nov (1.732 líneas): regla 1602, respuestas aprendidas, regla fija que pisó a la IA (1622), lentitud por esperas de ráfaga.
- Pruebas: 212 pasan.

### 2026-11-24 · agendador-ia-3.66 · 🤖 la IA con lo aprendido en Epic (usando el mapa)
- **Reclamo de Alex:** «usa el mapa de Epic». Era cierto: el mapa (14-nov, 532 líneas) estaba viejo (ESTADO ya tiene 1.593) y la 3.65 se armó con búsquedas sueltas. **Mapa actualizado** en `agendador-epic-copia/mapa/MAPA-EPIC.md`: índice nuevo y tabla «La IA de Mary» con la línea de cada lección. La 3.65 no se instaló.
- **Cambios por lo que dice el mapa** (Alex: «sí»):
  1. **Modelo `claude-haiku-5-5`**, el mismo que Alex ya usa en Epic (ESTADO 1288). Haiku no tiene respaldo del servidor si declina: va por la vía normal y, si declina, sigue lo de siempre. `IA_MODELO` lo cambia (con Opus/Sonnet sí se manda el respaldo).
  2. **Sombra sobre TODOS los mensajes** (informe de Mary, ESTADO 1446: 3 de cada 4 respuestas salían de reglas antes de la IA y «no entendió» 54 %): en modo prueba la IA también lee lo que resolvieron las reglas y /registro dice «🧪 sombra · regla: X · IA: Y ✓/≠». `/salud` y `/ia` cuentan: de acuerdo, distintas y «las reglas no entendieron». No corre en modo activo (no se paga dos veces).
  3. **Regla dura de Mary** (ESTADO 1227): «nunca vuelvas a pedir un dato que el cliente ya dio».
  4. **Cartero:** también copia el **mapa del código de Mary** (`~/epic/estudio/mapa/codigo/graphify-out/GRAPH_REPORT.md` y `graph.json`) al repositorio privado, solo lectura, sin claves; el JSON debe seguir válido o no se sube; tope 25 MB.
- Pruebas: 211 pasan.

### 2026-11-24 · agendador-ia-3.65 · página 2026-11-24b · 🤖 respuestas inteligentes con Claude (en prueba)
- **Pedido de Alex:** «entrena al bot (como Epic), dale contexto para que pueda responder y programar citas de forma natural y humana». Eligió **Claude (Anthropic)** y **solo Gold** (el bot de WhatsApp ya es de Gold).
- **De Epic (otro agente, solo lectura):** Mary usa IA solo para lo que sus ~54 reglas no entienden; «la IA entiende y redacta, el código decide»; contexto vivo por mensaje; reglas de trato (una pregunta a la vez, no repetir, «ok/gracias» no es pedido, nada de «¿te puedo ayudar en algo más?», si no sabe «déjame confirmarlo» y avisa). En Epic la «voz humana» se pensó pero no se montó: aquí va desde el principio.
- **`vps/ia.js` (nuevo):** consulta a Claude con el SDK oficial `@anthropic-ai/sdk` 1.8.0 (`claude-opus-5-5` por defecto; `IA_MODELO` lo cambia), esfuerzo bajo, respaldo del servidor si declina (`fallbacks: "default"`), reglas + datos del negocio en caché, y UNA herramienta estricta «responder» (acción + texto + pregunta para el dueño), sin forzarla.
  - **Acciones:** responder · agendar / cupos / cancelar / cambiar (las hace el FLUJO de siempre, con sus revisiones) · dueno (dice «déjame confirmarlo» y le avisa al WhatsApp de avisos del dueño) · nada.
  - **Contexto:** del panel (nombre, dirección, horario, días cerrados, servicios con precio y duración, equipo, medios de pago, abono, horas para cambiar) + la casilla nueva **«Lo que tu asistente debe saber»** + el cliente (nombre, citas) + lo último que se habló (máx. 10 mensajes, 12 h, sin correos ni números).
- **`principal.js`:** la IA entra SOLO cuando las reglas no entendieron (antes del mensaje de siempre). No gasta en «hola», «ok», «gracias», fotos ni audios. Tope por tienda (`IA_TOPE_DIA`, 150) y por chat (`IA_TOPE_CHAT`, 20) al día. Si falla o declina, sigue lo de siempre. Con la IA activa, una pregunta abierta («¿hay parqueadero?») se responde aunque haya respondido hace poco.
- **Modo:** `IA_MODO=sombra` por defecto: piensa y lo anota en /registro («🤖 IA (prueba, no se envió) → …») pero NO le escribe al cliente. `activo` responde. `apagado`.
- **Cartero:** `/ia` (estado y gasto de hoy) · `/ia clave sk-ant-…` (la guarda en agendador-ia.env y **borra el mensaje del chat**) · `/ia sombra` · `/ia activo` · `/ia apagado`. `/salud` muestra el gasto en tokens.
- **Panel (WhatsApp Bot):** «🤖 Respuestas inteligentes · 🧪 en prueba»: interruptor y la casilla «Lo que tu asistente debe saber». **Súper panel:** «Respuestas inteligentes (Claude)» en las opciones del bot para todas las tiendas.
- Servidor (`mary.gs`): `maryBotCfg_` trae `ia.activo`; el súper panel lo apaga para todas.
- Pruebas: 6 nuevas (5 escenarios con una IA de mentiras + 1 de la consulta). 210 pasan.
- **Pendiente:** (1) Alex consigue la llave en console.anthropic.com y la guarda con `/ia clave …`; una semana en sombra y revisar /registro; luego `/ia activo`. (2) Cuando esté activa: agregarla a la reseña de Gold y a la página de venta (hoy está en prueba). (3) **Documentos legales:** nombrar a Anthropic como proveedor que procesa los mensajes.

### 2026-11-24 · página 2026-11-24a · 📣 página de venta nueva (tuagenda.vip): demo en vivo, calculadora, WhatsApp sin letra pequeña, planes y preguntas
- **Pedido de Alex:** «hacer publicidad directa en la página tuagenda.vip, sorpréndeme, ojo que tienes todo lo de Epic» y «que los clientes y los que crean los negocios sepan del uso de WhatsApp y lo que hace». Los anuncios de Instagram/Facebook quedan para cuando cree las páginas y pase las llaves.
- **De Epic se copiaron IDEAS (otro agente las sacó, solo lectura; nada de su código ni su aspecto):** celular con chat y puntitos de «escribiendo», chips de confianza, planes con «Más elegido», preguntas desplegables, barra fija con el botón, y la regla «mostrar, no contar». No se copió la urgencia falsa («últimas unidades») ni cifras que no tenemos.
- **Secciones nuevas (`index.html`, `premium.css`, `app.js`):**
  1. **«Una cita, dos pantallas»:** demo animada de la misma cita vista por el cliente (chat de WhatsApp con el asistente) y por el dueño (avisos: reserva, comprobante, estado publicado, confirmó). Arranca al entrar en pantalla, cambia sola de pestaña y respeta «menos movimiento».
  2. **Antes / Ahora.**
  3. **Calculadora** «¿Cuánto te cuestan las citas que no llegan?» con los números del visitante.
  4. **«WhatsApp, sin letra pequeña»:** qué hace, qué no hace, tú mandas; párrafo para el cliente final; y la frase «no es de WhatsApp ni de Meta» + el riesgo de límites, dicho de frente.
  5. **Planes** con nombres, precios y «Súper oferta de lanzamiento» leídos del súper panel (ningún precio escrito a mano).
  6. **Preguntas de siempre** (7) y **barra fija** «Probar gratis».
- Prueba nueva en `pruebas.js`. Revisado en un navegador de prueba a 400 px (sin desbordes, sin errores). Mary no cambia.
- **Pendiente:** `privacidad.html` todavía dice «plataforma oficial de WhatsApp Business» (se corrige con los documentos legales, esperando los datos de Alex).

### 2026-11-23 · página 2026-11-23b · 🧾 «Ver comprobante» a la vista en el Inicio, con Aprobar / Rechazar en la misma pantalla
- **Captura de Alex (Inicio › «Para hoy»):** cada pago por revisar solo traía «Aprobar»; el comprobante no se veía. «Debe salir algo como ver comprobantes, hay que hacerlo fácil».
- **Arreglo (`admin.js`):** en cada pago por revisar del Inicio, botón **🧾 Ver comprobante** encima de «Aprobar». Al tocarlo (ahí o en la Agenda) se abre la foto dentro del panel con el nombre, el valor y la cita, y debajo **❌ Rechazar** y **✅ Aprobar pago**. Tocar la foto la pone grande.
- Necesita Mary 3.64 instalada (la acción `maryComprobante`). Mary no cambia. `tailwind.css` rearmado.

### 2026-11-23 · agendador-ia-3.64 · página 2026-11-23a · 🧾 el comprobante se ve dentro del panel (ya no pide acceso a Drive)
- **Caso (captura de Alex):** a su correo llegó «Margarita Castellar palma solicitó permiso para editar» el archivo `estetica-margarita-caste_R-GAC5PR_…` (un comprobante de abono). Alex: «¿por qué pide editar y qué quiere editar?».
- **Causa:** la dueña tocó «Ver comprobante». Ese botón abría el archivo en Google Drive, y el archivo es privado (vive en el Drive del servidor). Drive le ofreció «solicitar acceso» y ella lo pidió. No quería editar nada: solo ver el comprobante de su cliente.
- **Arreglo:** acción nueva del servidor `maryComprobante` (mary.gs): lee el archivo (el servidor sí es su dueño) y lo entrega al panel; solo al dueño del negocio o a quien atiende esa cita. El panel lo muestra ahí mismo (imagen en pantalla; PDF en otra pestaña desde la memoria). Se cambiaron los DOS botones que mandaban a Drive (`admin.js`: tarjeta de la cita y «¿Aprobar el abono?» del Inicio). El archivo sigue privado: nunca se comparte.
- **Auditoría (otro agente, solo lectura):** no hay más enlaces a Drive en el repositorio; logos, portadas, historias y QR van como imagen dentro de Firestore. Sin verificar: lo que arma el servidor principal (Código.js no está en el repositorio).
- Pruebas: 2 nuevas. El zip de la página ya no lleva `tailwind.entrada.css` (el cartero lo ignoraba con aviso).
- **Sin probar en real:** que el servidor tenga permiso de `DriveApp` (si guarda los comprobantes con otra vía, saldrá «No pude abrir el comprobante» y se ajusta).

### 2026-11-16 · agendador-ia-3.63 · página 2026-11-16b · 🔔 ver si se le recordó al cliente (Alex: «dale, hazlo todo junto»)
- **Pedido de Alex:** «necesito ver una sesión de citas donde se pueda ver si se le recordó al cliente».
- **Panel (Agenda):** cada cita trae la línea 🔔: ✅ Recordada por WhatsApp a las X · ❌ No se pudo recordar (motivo) · ⏳ Se le recuerda a las X / sale en unos minutos · ➖ Sin recordatorio (por qué: sin WhatsApp, plan, WhatsApp sin vincular, bot apagado, recordatorio apagado, «Sin bot», agendó muy encima) · 👍 Confirmó que viene (hora). Arriba de las citas del día: «🔔 Recordatorios de este día» con el conteo y la lista (se abre sola si alguno falló).
- **Arreglo de fondo:** antes, si el recordatorio FALLABA (número sin WhatsApp) se marcaba igual que enviado, y no se guardaba la hora. Ahora `recordada` guarda `maryRemindedAt`, `maryReminderEstado` (enviado · fallo · sinbot) y `maryReminderMotivo`. Las citas viejas solo dicen «✅ Recordada» (sin hora).
- **Arreglo de fondo 2:** los recordatorios y el «vuelve» ahora leen la lista «Sin bot» del panel ANTES de escribir (`sinBotAlDia` en `tickRecordatorios` y `tickVolver`); antes solo se enteraban cuando el cliente escribía.
- Reseña Gold e `index.html`: «ves a quién se le recordó». `tailwind.css` rearmado.
- Pruebas: 3 nuevas (escenario del recordatorio con fallo y «Sin bot»; servidor; panel).
- Trae también el ajuste del cartero (Epic en vivo: corte de red solo se avisa a la 3.ª falla) y todo lo de la 3.62.

### 2026-11-16 · agendador-ia-3.63 · cartero: Epic en vivo no avisa por un corte de red de un momento (Alex: «dale instala»)
- Alex recibió «⚠️ Epic en vivo: Remote end closed connection without response». Fue un corte de GitHub de un momento: la copia siguió al día (última 3:47 p. m.).
- Ajuste: un error de red solo se avisa si falla 3 veces seguidas (unos 30 min). Los problemas de verdad (no encuentra el repositorio, sin permiso, no es privado) se siguen avisando de una.

### 2026-11-16 · agendador-ia-3.62 · página 2026-11-16a · 👥 sin citas dobles en la página · de dónde salió cada cita
- **Caso (captura de Alex, El Barba):** Samuel David (+57 316 246 8902) quedó con dos citas seguidas con El Barbas: R-EBS7FY (2:15 p. m.) y R-N2TECP (2:45 p. m.). Las dos «No asistió».
- **Evidencia (slotLocks, lectura pública):** R-EBS7FY se apartó a la 1:13:53 p. m. y R-N2TECP a la 1:15:12 p. m. (79 s de diferencia). Por dónde entraron no se pudo ver desde aquí: las citas están protegidas (bien).
- **Causa:** el bot SÍ tenía filtro desde la 3.15 (`preguntarOtra`: «Ya tienes una cita… ¿sacar otra, cambiarla o cancelarla?»). La **página no tenía ninguno**: la misma persona podía apartar dos veces sin que nada le preguntara. Además `maryDobles_` solo avisa citas que se CRUZAN; dos seguidas (2:15–2:45 y 2:45–3:15) no se cruzan.
- **Arreglo (orden de Alex: «sí, hazlo»):**
  - Página (`app.js`): antes de apartar revisa «Mis citas». Si tiene una activa, pregunta: «Sí, sacar otra» / «Cambiar la que tengo» (abre reagendar) / «Dejarla así». El cuadro de diálogo (`common.js`) ahora admite un tercer botón (`extraText` → devuelve "extra").
  - Servidor (`mary.gs`, `maryEnvolverHold_`): envuelve `createHold`. Si la persona (su cuenta o su WhatsApp, también citas hechas por el bot) ya tiene una cita activa y no viene `otraOk`, no aparta nada y devuelve `{ yaTiene }`; la página pregunta lo mismo. Así también lo frena el doble toque o abrirla en otro celular.
  - Panel (`admin.js`): cada cita dice de dónde salió: 🤖 Por el bot · 🌐 Por la página · 🏪 En el local.
- Reseña (plan de prueba) e `index.html`: «👥 Sin citas dobles». `tailwind.css` rearmado.
- Pruebas: 2 nuevas (pruebas.js). Bancos: ver abajo.
- **Va también en este zip** el ajuste del cartero del 14-nov (el filtro de claves ya no borra palabras normales como «correo»).
- **Sin probar en real:** que `createHold` del servidor principal reciba `auth.uid` como las demás acciones (si no, la página igual pregunta con «Mis citas»).

### 2026-11-14 · 👀 Epic en vivo FUNCIONANDO · mapa de Epic (sin versión nueva)
- Alex creó el repositorio privado `agendador-epic-copia` y le dio permiso al token «cartero agendador». `/epicvivo` → «3 archivo(s) actualizado(s)». Claude ya lee la copia (solo lectura).
- **Mapa de Epic** hecho (qué hay, en qué líneas mirar, 16 lógicas de Mary que se pueden copiar y su estado aquí, avisos). No se guarda aquí porque este repositorio es público: va en `agendador-epic-copia/mapa/MAPA-EPIC.md` cuando Alex dé permiso de escritura a Claude en ese repositorio.
- **Hallazgos para el agendador:** (1) el número de Alex …0386 (bot de El Barba) sigue en la lista de números de prueba de **Mary de Epic** → lo quita Alex del lado de Epic. (2) el 12-nov el `waha-agendador` tocó la sesión «default» y la tienda de Epic quedó en STARTING unos minutos (ya corregido aquí en la 2.9/3.1).
- **Cartero (para la próxima entrega, sin zip todavía):** el filtro de claves borraba palabras normales después de «PIN:» (salió «sin PIN: «QUITADO» y clave»). Ahora solo quita lo que tiene un número o es largo.
- Pendiente de Alex: decidir qué lógicas de Epic se copian primero.

### 2026-11-14 · agendador-ia-3.61 · 👀 Epic en vivo: copia automática de sus md a un repositorio privado
- **Pedido de Alex:** «necesito que lo veas en vivo, que no tenga que yo estar descargando nada». Rutas que dio: `/home/ubuntu/epic/estudio/ESTADO.md`, `…/CLAUDE.md`, `…/fichas-mary/FICHAS.md`.
- **Por qué un repositorio aparte:** Claude no entra al VPS; solo ve GitHub. El repositorio `agendador` es PÚBLICO (es la página), así que ahí no puede ir nada de Epic. Los de Epic no se tocan. Se usa uno nuevo, **privado**, del agendador: `alex88ruizc-max/agendador-epic-copia` (lo crea Alex).
- **Cartero:** `espejo_epic()` cada 10 min abre esos 3 archivos SOLO para leer, les quita las claves (`limpiar_md`: tokens de GitHub/Google/Telegram/Wompi, y lo que venga después de «clave/token/password…:») y, si cambiaron, sube la copia. Si el repositorio no existe o **no es privado, no sube nada** y avisa una sola vez. `/epicvivo` lo revisa al momento.
- Ajustes opcionales en `cartero.env`: `COPIA_REPO`, `EPIC_MDS` (rutas separadas por coma).
- **Regla en el banco:** ese código no escribe, borra ni ejecuta; solo sube a un repositorio privado del agendador.
- **Falta (lo hace Alex):** crear el repositorio privado y darle permiso al token del cartero y a Claude. Hasta entonces el cartero avisa que no lo encuentra y no pasa nada más.
- El `CLAUDE.md` de Epic se lee solo para entender a Epic; las reglas de aquí son las del agendador.

### 2026-11-14 · agendador-ia-3.60 · 📖 /epicmd: copia del md de Epic (solo lectura)
- **Pedido de Alex:** «necesito que te copies siempre del md de Epic para que tengas todo actualizado sin gastar muchos tokens y luego crees tu mapa… es para que puedas copiar sus funciones, lógicas, etc. y lo podamos aplicar aquí». El md está en el VPS (en el repositorio `epic-channels` no hay ninguno).
- **Autorización explícita (2026-11-14):** «te autorizo a que solo mires en epic con el comando». Vale SOLO para mirar con ese comando.
- **Cartero:** `/epicmd` lista los `.md` que hay en el VPS fuera de `~/agendador` (hasta 4 carpetas de profundidad); `/epicmd <número>` manda la copia por Telegram, sin claves (`limpiar_secretos`). Solo abre archivos para leer: no escribe, no borra, no ejecuta nada.
- **Regla en el banco** (`reglas.js`): ese código no puede traer nada que escriba, borre, mueva o ejecute. 
- **Cómo se usa de aquí en adelante:** Alex manda la copia del md → se guarda en `epic-copia/` del agendador → de ahí sale el mapa. Antes de cada trabajo grande se pide la copia nueva.
- La página no cambia (2026-11-13zb).

### 2026-11-13 · agendador-ia-3.59 · página 2026-11-13zb · 🆘 soporte reconoce al dueño por su número · 🤐 botón «Sin bot» por cliente
- **Corrección de Alex al soporte:** «si tiene mi WhatsApp ya no va a buscar el botón… si tiene el número registrado, el bot lo debe saber y registrar como dueño». Ahora el ayudante **reconoce al dueño por su número registrado**, aunque escriba directo. El botón del panel se queda (sirve para empleados, que no tienen número guardado).
  - Servidor: op `soporteGente` (`marySoporteGente_`): de TODAS las tiendas junta `private/billing.ownerPhone`, `settings.whatsapp`, `maryBot.avisos.numero` y `maryWa.numero`.
  - VPS: `soporteGente()` pide esa lista una vez cada 30 min, solo si la línea está prendida y solo cuando escribe alguien que aún no conoce. El número de quien escribe NO viaja a Google.
  - `/soporte estado` dice cuántos números de dueños reconoce y de cuántas tiendas. **Si dice 0, la lista no llegó** (usa `fsListAll('businesses')` del servidor, que no se pudo probar aquí): avisar para corregir.
- **«Sin bot» por cliente (pedido con captura de Clientes):** en cada tarjeta de cliente, botón **«Sin bot»**. En rojo = el bot no le responde ni le escribe (usa el mismo freno `mudo()` de `/sinbot`: respuestas, recordatorios, «vuelve»). Otro toque y vuelve. Filtro nuevo «🤐 Sin bot».
  - Panel: guarda `customers/<id>.sinBot` y deja una marca de hora `settings.marySinBotT` (sin datos del cliente).
  - VPS: `sinBotAlDia()` mira esa marca (máx. cada 30 s, al llegar un mensaje); solo si cambió le pide la lista a Google (op `sinBot`). Repaso cada 6 h.
  - El `/sinbot` escrito en el chat sigue igual y es aparte (no pinta el botón de rojo).
- Reseña Gold e `index.html`: «🤐 «Sin bot» por cliente». Pruebas: 4 nuevas (195 pasan; como VPS también). Banco de la página: 0 fallas.
- **Sin probar en real:** que las reglas de Firestore dejen guardar `sinBot` en el cliente; la lista de dueños.

### 2026-11-13 · agendador-ia-3.58 · página 2026-11-13za · 🆘 línea de soporte en el WhatsApp personal de Alex
- **Pedido de Alex:** su número personal como soporte de Tu Agenda; el bot ahí solo le responde a dueños y empleados de las tiendas.
- **Cómo sabe quién es de una tienda:** entra por el botón **«¿Necesitas ayuda?»** del panel (Inicio y menú de la inicial). El botón abre el chat con «Hola, necesito ayuda con mi agenda. (Tienda: <id>)». El bot revisa que esa tienda exista y recuerda ese número. Los empleados no tienen número guardado en el sistema: por eso la puerta es el botón.
- **LEY:** a quien no es de una tienda no se le responde NUNCA, y de esos chats no se anota nada (ni número ni texto). Hay prueba de eso.
- **Qué responde** (`vps/soporte.js`, sin IA y sin llamadas a Google): menú de 8 temas (vincular WhatsApp, servicios, horario, equipo, avisos, link, estados, plan) con los pasos; entiende el número o palabras. **0 = hablar con Alex**: dice «Alex ya ve tu mensaje» y se calla 12 h en ese chat. También se calla si llega foto/audio, si no entiende 2 veces, o si **Alex escribe a mano**. Tope: 40 respuestas por chat al día.
- **No es una tienda:** sesión aparte `agendador-soporte` en el WAHA del agendador; no entra a `negocios.json`; ningún reloj (estados, recordatorios, guardado de contactos) la recorre.
- **El súper panel manda:** Cobros › «🆘 Línea de soporte»: prender/apagar y el número (`platform/public.soporte = { activo, numero }`). Apagada = no hay botón y el bot no responde.
- **Vincular (lo hace Alex, con su número escrito por él):** Telegram `/soporte vincular 57318…` → código de 8 letras (5 min). También `/soporte estado` y `/soporte desvincular`.
- **Reseña y página de venta:** «🆘 Ayuda por WhatsApp desde tu panel» (plan de prueba; lista vieja a `BENEFITS_VIEJOS`) e `index.html`.
- **Pruebas:** 5 nuevas (191 pasan; como VPS también). Banco de la página: 0 fallas.
- **Sin probar en real:** vincular el número, que WAHA acepte `ignore` de grupos/estados (si no, va sin eso y aquí igual se ignoran), y el número oculto (LID) en esa sesión.
- **Ojo:** al vincular, el WAHA del agendador recibe los mensajes de TODOS los chats personales de Alex (los necesita para ver quién escribe). El bot los descarta sin guardarlos.
- **Ideas para después:** reconocer también al dueño que escribe directo sin el botón; ayuda con IA.

### 2026-11-13 · agendador-ia-3.57 · 🔤 estados sin texto (en blanco): la letra ahora va dentro del bot
- **Qué pasó:** el estado «Cómo agendar» de una tienda (Antoluxury STUDIO) salió con los recuadros y botones, pero **sin ninguna letra**. El dibujante (resvg) no encontró la letra en el servidor y, cuando no la encuentra, no avisa: simplemente no escribe nada.
- **Arreglo:** la letra Inter (4 grosores, licencia libre OFL) va en `vps/fuentes/` y `estado.js` la carga directo (`fontFiles`). Ya no depende de lo que tenga instalado el servidor. Va en el `COPY` del Dockerfile y en `CODIGOS` de `actualizar.sh`.
- **Freno nuevo:** `E.letras()` revisa una vez si de verdad se dibujan letras. Si no, **no se publica ningún estado** (mejor nada que uno en blanco) y queda el motivo en el registro. `/salud` ahora dice `letras: ok` o el aviso.
- **Prueba nueva** (pruebas.js): solo con la letra propia y sin letras del sistema, el texto sí se dibuja; y la carpeta viaja en el Dockerfile y el instalador. Banco: 186 pasan; como VPS también.
- **Falta saber** (no se puede ver desde aquí): por qué en el servidor faltaba la letra si el Dockerfile instala `fonts-inter`. Con este cambio ya no importa. Alex prueba con `/guia <tienda>` después de instalar.
- La página no cambia (2026-11-13z).

### 2026-11-13 · página 2026-11-13z · ➕ «Más tiempo…» en la duración de cada servicio (asistente de inicio)
- Alex: en el paso de servicios la lista de duración llegaba hasta 2 horas. Debajo de «2 horas» ahora sale **«➕ Más tiempo…»**: se escribe el tiempo (2:30, 3, 150…) y queda guardado en ese servicio.
  `leerDuracion()` entiende 2:30 · 2h30 · 2.5 · 3 (horas) · 150 (minutos); redondea a 5 min; máximo 12 horas. (En Servicios › Editar ya era un número libre.)
- Banco de la página: 0 fallas.

### 2026-11-13 · página 2026-11-13y · ✏️ «Otro tiempo» en los turnos del asistente de inicio · campos de hora en iPhone
- Alex: «hay gente que tiene turno cada 2 horas y media». En el paso «¿Cuándo atiendes?» ahora hay 15, 30, 45 min, 1 h, 1 h 30, 2 h y **«✏️ Otro tiempo»** (horas + minutos de 15 en 15, hasta 8 h 45).
  La vista previa de turnos se actualiza sola. (En Configuración ya se podía con «Personalizado».)
- iPhone: «Abres» y «Cierras» se montaban uno sobre el otro (los campos de hora traen un ancho mínimo propio). Corregido en styles.css.
- Banco de la página: 0 fallas.

### 2026-11-13 · página 2026-11-13x · 👥 el equipo arriba del Inicio
- Alex: las personas que atienden deben quedar ARRIBA para marcar rápido un descanso o un almuerzo. Las tarjetas del equipo (Disponible / Descanso) pasaron a ser lo primero del Inicio, encima de los accesos directos.
- Banco de la página: 0 fallas.

### 2026-11-13 · página 2026-11-13w · 🔔 las notificaciones se encuentran en la campana (y el superusuario también las ve)
- Alex: «¿las notificaciones dónde están?». Estaba viendo la tienda como superusuario y la tarjeta se escondía para el superusuario.
- Ahora la tarjeta «🔔 Que te suene el celular con cada cita» sale también para el superusuario, y además está en la **campana 🔔 de arriba** («Notificaciones y novedades»), en Inicio, en WhatsApp Bot y en Configuración.
- Banco de la página: 0 fallas.

### 2026-11-13 · página 2026-11-13v · 🏠 Inicio reorganizado · pantalla fija sin zoom
- **Inicio (Alex: «que sea un inicio real, y que el administrador ponga los accesos directos que quiera»). Todo lo que había se queda, en otro orden:**
  1. **Accesos directos** que cada persona elige («✏️ Cambiar mis accesos» → lista con chulitos, máximo 8; vienen Agenda, Bot, Clientes y Mi enlace). Se guardan en su cuenta (`settings.homeAccesos.<uid>`) y en el celular.
  2. **Enlace de citas** en una sola fila (antes una tarjeta grande).
  3. **Hoy en tu agenda** ordenada sola: 🔴 le toca ya (aunque se le haya pasado la hora, con «✓ Llegó / No asistió / WhatsApp») → ⏭️ siguen («en 40 min») → ✅ ya atendidos. «‹ Ayer · Mañana ›» y «Ver otra fecha» abren la Agenda en ese día. La línea de tiempo queda plegada debajo.
  4. Equipo, en vivo, «Para hoy», recomendación, referidos, estados y huecos: siguen ahí, más abajo.
- **Configuración pendiente → botón flotante** «⚙️ Te faltan N pasos» (solo en Inicio). La ✕ lo esconde 24 horas; a la tercera vez no vuelve a salir solo (la guía sigue en el menú de la inicial).
  La guía ahora muestra primero lo que FALTA, numerado 1, 2, 3; abajo «✓ Ya hechos». Paso nuevo: «Activa las notificaciones».
- **Pantalla fija como una app (Alex: «que no se haga zoom y se ajuste a todos los dispositivos»):** sin zoom por pellizco ni doble toque (`viewport` + `touch-action`), y nada se sale hacia los lados
  (una tarjeta con un correo largo ensanchaba toda la página en Clientes). Aplica a la página, el panel y el súper panel.
- Banco de la página: 0 fallas. Mary no cambia (3.56). No se pudo ver en un celular real desde aquí.

### 2026-11-13 · agendador-ia-3.56 · página 2026-11-13u · 📋 servicios «por categoría» o «una sola lista»
- **Alex:** en Servicios, elegir cómo se ven; y que el WhatsApp dispare la lista igual. Confirmó: la opción va en Servicios y manda para los dos lados.
- **Panel › Servicios:** «👀 ¿Cómo ve tu cliente los servicios?» → 🗂️ Por categoría (por defecto, como antes) · 📋 Una sola lista. Se guarda en `settings.serviceView`.
- **Página de citas:** con «una sola lista» salen todos los servicios juntos, sin los botones de categoría.
- **Bot:** el servidor (`maryCatalogo_`) entrega una sola categoría «Servicios» (principales primero, agregados después): el bot ya no pregunta la categoría y muestra la lista de una vez.
  WhatsApp admite pocas filas por lista: con más de 8 servicios sale por páginas («Ver más»); el panel lo avisa. El bot tarda hasta 10 min en tomar el cambio (guarda el catálogo ese tiempo).
- Banco: 185 pasan aquí; como el VPS: 158 pasan, 21 saltadas, 0 fallas. Página: 0 fallas.

### 2026-11-13 · agendador-ia-3.55 · página 2026-11-13t · 🔔 notificaciones de la app: cada reserva y cada cancelación, en todos los planes
- **Alex:** «cada vez que reserven una nueva cita, cada vez que cancelen, que llegue la notificación… sin importar el plan».
- **Cómo funciona:** el dueño (o alguien de su equipo) toca «🔔 Activar» en su panel (Inicio, WhatsApp Bot o Configuración) y da el permiso en ESE celular.
  El panel guarda la suscripción (`ACTIONS.maryPushSub` → `private/maryPush`, máximo 20 celulares por negocio). Cuando hay un aviso, el VPS la manda cifrada (Web Push).
- **VPS (`vps/push.js`, sin librerías):** cifrado RFC 8291 (probado con el ejemplo oficial) y firma VAPID. Las llaves se crean solas en `datos/push-llaves.json` (no van al código ni al zip);
  la parte pública se publica en `platform/public.pushKey`. Solo se envía a servicios de notificaciones conocidos (Google, Mozilla, Apple, Microsoft). Los celulares que ya no existen se dan de baja solos.
- **Sin importar el plan:** `tgEventOn` envuelto en gs/mary.gs: «newBooking» y «cancel» avisan siempre. Si el plan no los traía, a Telegram NO se manda (eso sigue siendo del plan), pero sí la notificación de la app
  (y el WhatsApp del dueño si lo activó). Los demás avisos siguen las reglas del plan.
- **Van aunque la tienda no tenga bot de WhatsApp** (la cola de avisos y la bandera `maryAvisoPend` ya existían desde la 3.47).
- **Página:** `sw.js` muestra la notificación y, al tocarla, abre el panel. En iPhone hay que agregar Tu Agenda a la pantalla de inicio (regla de Apple): el panel lo explica.
- **Sin probar en un celular real** (desde aquí no se puede): la primera prueba es con Alex. Tampoco está verificado que la APK actual las muestre sin regenerarla.
- Reseña (Prueba) y página de venta: «🔔 Notificación en tu celular con cada reserva y cada cancelación».
- Banco: 183 pasan aquí; como el VPS: 157 pasan, 20 saltadas, 0 fallas. Página: 0 fallas.

### 2026-11-13 · agendador-ia-3.54 · el bot pregunta «¿cancelar o reagendar?»
- Alex: «si piden cancelar: listo, perfecto, ¿deseas cancelar o reagendar? Y si dice reagendar, que siga el flujo».
- Al pedir cancelar, el bot responde «Listo, perfecto. 👌 Tu cita es el … ¿Deseas *cancelarla* o *reagendarla*?» con tres opciones: 🚫 Cancelarla · 🔄 Reagendarla · ↩️ Dejarla igual.
  «Reagendarla» (tocada o escrita) entra al flujo de cambiar la cita (elige día y hora). «Cancelarla» cancela (y pide el motivo si falta poco, 3.53).
- Banco: 179 pasan aquí; como el VPS: 154 pasan, 19 saltadas, 0 fallas. La página no cambia (sigue 2026-11-13s).

### 2026-11-13 · agendador-ia-3.53 · página 2026-11-13s · 🚫 cancelar faltando poco, con motivo · el bot entiende «cancelar mi reserva R-…»
- **Caso de Alex:** la página no lo dejó cancelar («menos de 2 horas»), y al escribirle al bot «necesito cancelar mi reserva R-G2GKAH» le respondió «¿Qué te quieres hacer?».
- **Causa del bot (confirmada):** la palabra «reserva» coincidía con «reservar» y, en medio de una lista, el bot arrancaba a agendar. Además no encontraba su cita (tenía otro WhatsApp).
- **Bot:** «cancelar/cambiar» en medio de las listas ya no es agendar. Si escribe su número de reserva (R-XXXXXX) se usa esa cita (op `citaCodigo`). Si no se le encuentra cita, se le dice y se le pide el número de reserva.
- **Cancelar faltando poco (regla nueva de Alex: «si no puede ir, que cancele y diga el motivo»):**
  - Bot: pide el motivo («cuéntame por qué no puedes ir») y cancela. Servidor `maryCancelar_`: `tarde` + `motivo`; queda en `cancelReason` y `lateCancel: true`.
  - Página («Mis citas»): «¿No puedes ir?» pide el motivo y cancela (`ACTIONS.cancelAppointment` envuelto: con motivo se quita el límite de horas solo para esa cancelación).
  - Al negocio le llega «🚫 CITA CANCELADA ⚠️ faltando poco · Motivo: …» (Telegram y avisos por WhatsApp). El cupo queda libre.
  - El dueño lo puede apagar: Configuración › Reglas de las citas (`settings.lateCancel`, prendido por defecto).
- Banco: 178 pasan aquí; como el VPS: 153 pasan, 19 saltadas, 0 fallas. Página: 0 fallas.

### 2026-11-13 · agendador-ia-3.52 · página 2026-11-13r · 🔎 el bot reconoce al cliente · 🧠 guardado inteligente
- **Caso de Alex:** un cliente apartó con el número mal escrito. Lo corrigieron en el panel y el bot seguía sin reconocerlo; tampoco al dar su correo (respondía «No te entendí»).
- **Causas (confirmadas en el código):** 1) las citas se buscaban por el WhatsApp guardado EN LA CITA (el malo), no por el cliente; 2) el nombre se buscaba una sola vez al día; 3) el correo solo se entendía en el paso «¿tu correo?».
- **Arreglo:**
  - Servidor: `maryCitasDe_` también trae las citas del cliente que HOY tiene ese número en «Clientes» (`maryClientesPorNumero_`), y `maryCorregirWa_` deja la cita con el número bueno (así el recordatorio llega bien).
  - Bot: si no sabe quién es, lo busca cada vez que escribe (con 10 min de respiro), no una vez al día.
  - Correo en cualquier paso: op `reconocer` (`maryReconocer_`) lo busca en los clientes; si está, lo reconoce, actualiza su WhatsApp en la ficha y en sus citas, y sigue donde iba. Si no está: «No encontré ese correo… te atiendo igual».
- **🧠 Guardado inteligente de contactos** (WhatsApp Bot; APAGADO por defecto, sale como 🆕 NOVEDAD con «Activarlo / Ahora no»): quien le escribe al negocio queda en «Clientes»
  con su número y su nombre de WhatsApp aunque no agende, marcado «💬 Escribió, aún no agenda» (filtro nuevo «Solo escribieron»). Una llamada a Google por contacto nuevo. Con número oculto no se guarda hasta conocerlo.
  El superusuario lo puede apagar para todos («guardado»).
- Banco: 175 pasan aquí; como el VPS: 151 pasan, 18 saltadas, 0 fallas. Página: 0 fallas.

### 2026-11-13 · agendador-ia-3.51 · página 2026-11-13q · 📣 estados a todos los contactos y también en la página
- **Alex:** «¿por qué solo llega a ese público tan pequeño?». El bot es un dispositivo vinculado: tiene que decirle a WhatsApp a quién mandar el estado, y solo usaba los Clientes del panel.
- **Tres fuentes** (`audienciaDe` en principal.js, se guarda 6 h): 1) clientes del panel · 2) quienes le han escrito (memoria del bot + `GET /api/<sesión>/chats`) · 3) la libreta del WhatsApp (`GET /api/contacts/all`).
  Sin bloqueados (el servidor ahora los manda aparte), sin el propio número, sin grupos ni números ocultos, sin repetir, y con tope `ESTADOS_TOPE` (1500). Los números de prueba de Alex van siempre.
  El registro dice el desglose: «a 312 contactos (40 clientes, 85 que le han escrito, 187 de su libreta)».
- **También en la página:** cada estado del bot (cupos de hoy, semana, cómo agendar 1 y 2) queda en los estados de la página (`stories/bot-<tipo>`, op `historia` en gs/mary.gs).
  Un documento por tipo: el nuevo reemplaza al viejo y no gasta el cupo de estados del dueño. Cuesta 1 llamada a Google por imagen publicada.
- **Panel (WhatsApp Bot › Estados):** «📣 Mandarlos a todos mis contactos» y «🖼️ Mostrarlos también en mi página» (los dos prendidos por defecto).
- Sin verificar en el servidor real: si la versión de WAHA instalada entrega los chats y la libreta. Si no, quedan los clientes y la memoria del bot; el registro lo deja ver.
- Reseña de Gold y página de venta: «Estados automáticos en WhatsApp y en tu página».
- Banco: 172 pasan aquí; como el VPS: 149 pasan, 17 saltadas, 0 fallas. Página: 0 fallas.

### 2026-11-13 · agendador-ia-3.50 · 🔎 estados: saber a quién se mandaron
- **Alex:** «los estados de El Barba no me llegaron a mí, y yo puedo ver sus estados». El registro decía «publicado», pero eso solo prueba que se le entregó a WhatsApp.
- **Cómo funciona (no cambió):** por WAHA el estado se manda a la lista de **Clientes** del negocio (`maryContactos_`: clientes con WhatsApp y no bloqueados). Quien no está en esa lista no lo recibe, aunque tenga el contacto guardado.
- **Cambios:** el registro ahora dice «publicado · a N contactos» y avisa si WhatsApp tardó en confirmar. Los **números de prueba de Alex** (`MARY_PRUEBA`) se agregan siempre a los destinatarios, para que pueda revisar los estados de cualquier tienda.
  Comando nuevo del cartero: **`/guia <tienda>`** publica ya «Cómo agendar» (para probar sin esperar los días).
- **Epic (solo lectura):** se miró el repositorio `epic-channels` para ver cómo maneja los números ocultos. Ahí solo está la página web de la tienda; el código del bot de Epic no está en ese repositorio ni tiene mapa. No se tocó nada.
- Pendiente: confirmar con `/registro` cuántos contactos tiene El Barba y si a Alex le llega con `/guia elbarba`. Si la lista está bien y no llega, es entrega de WhatsApp (el mismo síntoma del pendiente 7 de Luisa).
- Banco: 170 pasan; como el VPS: 148 pasan, 16 saltadas, 0 fallas.

### 2026-11-13 · agendador-ia-3.49 · 🕵️ clientes con número oculto: ya no se quedan sin respuesta
- **Lo que vio Alex en /registro (El Barba):** 5 mensajes en 2 horas con «sin número visible (LID): no respondo». WhatsApp no mandó el número del cliente, solo un código (…@lid), y el bot se callaba.
- **Arreglo en dos niveles:**
  1. `telDeLid`: le pregunta a WAHA el número real de ese código (`GET /api/<sesión>/lids/<código>`). Si lo sabe, el cliente se atiende NORMAL (agenda por chat) y queda guardado (`MEM.lids`).
  2. Si WAHA no lo sabe (o esa versión no trae la consulta): `responderSinNumero` le escribe EN ESE MISMO CHAT el link de la agenda (`T.sinNumero`), una vez cada 12 h.
     Respeta: asistente apagado, /sinbot, dueño escribiendo. En modo prueba no responde (no se puede saber si es un número de prueba).
- El registro ahora dice «🕵️ número oculto: le respondí con el link de la agenda» (o por qué no).
- Sin verificar en el servidor real: si la consulta `/lids/` existe en la versión de WAHA instalada. Si no existe, funciona el nivel 2.
- Banco: 170 pasan aquí; como el VPS: 148 pasan, 16 saltadas, 0 fallas. Escenario nuevo + el viejo («no responde») actualizado al comportamiento nuevo.

### 2026-11-13 · página 2026-11-13p · 🧸 explicaciones «para cualquiera» (Telegram y avisos)
- Alex: «la explicación debe ser full intuitiva, para dummies». Regla de estilo desde ahora: frases cortas, palabras de todos los días, un ejemplo, y preguntas con respuesta de una línea.
- **Telegram** (guía y Configuración): «¿Qué es esto? · Mira un ejemplo · ¿Qué te avisa? · Preguntas (¿Y mi WhatsApp? ¿Cuesta plata? ¿Es difícil?)».
- **Avisos por WhatsApp:** «Pon aquí TU número. El tuyo, no el del negocio» con ejemplo, y «¿Cómo apruebo un pago?» en 3 pasos (respondes 1).
- **«¿Cuál uso: WhatsApp o Telegram?»** según el caso del dueño: tengo 2 números → WhatsApp; tengo 1 → Telegram; quiero ver la foto del pago → Telegram.
- Banco de la página: 0 fallas. Mary no cambia (3.48).

### 2026-11-13 · página 2026-11-13o · 👀 «Mira cómo funciona» en los planes y beneficios de conectar Telegram
- **«👀 Mira cómo funciona»** debajo de la tabla de planes del panel (`planEjemplos()` en common.js): la misma lista de beneficios con un ejemplo de cómo se ve cada cosa
  (página de citas, chat del bot, aviso con Aprobar/Rechazar, recordatorio, «que vuelvan», estados y reporte). Sale según lo que trae el plan elegido y con el servicio y el profesional reales del negocio.
- **Beneficios de conectar Telegram** (guía y Configuración): foto del comprobante con botones, cada reserva al instante, cada profesional recibe sus citas, aviso antes de la cita, sirve con un solo número, gratis.
- **WhatsApp Bot › Avisos:** tarjeta «¿WhatsApp o Telegram? Puedes usar los dos» con la diferencia entre ambos y el botón «Conectar mi Telegram».
- Tabla de planes: «Avisos en Telegram» ya no dice «8»; dice «Todos» (o «N tipos»).
- Banco de la página: 0 fallas. Mary no cambia (sigue 3.48).

### 2026-11-13 · agendador-ia-3.48 · la 3.47 no se instaló: el banco fallaba SOLO en el VPS
- **Qué pasó:** el cartero respondió «La versión nueva NO pasó el banco de pruebas» con la 3.47. El bot estaba bien; la que fallaba era una prueba (la de «días para reservar», de la 3.44)
  que leía `gs/mary.gs` sin revisar que existiera. Aquí pasa porque el repositorio trae `gs/`; dentro de la imagen del VPS no está. Por lo mismo, 3.44, 3.45 y 3.46 tampoco habrían instalado.
- **Error de proceso (mío):** entregué el zip corriendo el banco solo en el repositorio, no como lo corre el VPS.
- **Arreglo:** la prueba ya revisa que `gs/` exista. **Candados nuevos:** `banco/como-vps.sh` (corre el banco solo con los archivos de la imagen; obligatorio antes de cada zip, en CLAUDE.md)
  y una regla en `banco/reglas.js` que falla si alguna prueba lee `gs/` sin revisar.
- Banco aquí: 169 pasan. Como el VPS: 147 pasan, 16 saltadas (las del servidor de Google), 0 fallas.

### 2026-11-13 · página 2026-11-13n · 🔁 los primeros pasos se muestran una vez más a todas las tiendas
- Alex: «el tutorial de primeros pasos se debe activar una vez más». Al entrar al panel, cada dueño ve UNA vez los primeros pasos nuevos (4 pasos), aunque ya los hubiera hecho (`settings.tutorial2`).
- En las tiendas ya configuradas es un **repaso**: sale el aviso «Ya tienes esto configurado» y cada paso SOLO se guarda si el dueño cambia algo (no se pisa su horario ni sus servicios).
  Tampoco se les desmarcan los pasos que ya tenían hechos en la guía (`W.ver2`).

### 2026-11-13 · agendador-ia-3.47 · página 2026-11-13m · 🚀 activar el negocio más fácil y la página más rápida (auditoría aprobada por Alex: «hazlo todo»)
1. **Asistente de inicio en 4 pasos** (antes 10): negocio → horario → servicios → «¡listo, este es tu link!». Redes, equipo, abono, ubicación y Telegram quedan en la guía.
   `setupVer: 2` distingue a quien hizo el asistente nuevo (para no dar por hechos los pasos que ya no pregunta).
2. **«Deja tu agenda lista» con el WhatsApp de PRIMERO:** «🤖 Vincula tu WhatsApp (2 min)» (antes no salía en ningún lado del camino de activación).
3. **«Probar gratis» entra directo** a una sola pantalla (sin elegir plan). Los planes quedan en «Ver planes».
4. **🔔 Avisos al dueño por WhatsApp** (WhatsApp Bot › «Avisos a tu WhatsApp»): pone su número PERSONAL (distinto al del negocio) y el asistente le escribe cada aviso
   que hoy va a Telegram. Un comprobante se aprueba respondiendo **1** (2 = rechazar). Servidor: `tgNotify`/`tgPhoto` envueltos → cola `private/maryAvisos` + bandera pública
   `platform/public.maryAvisoPend` (el VPS llama a Google SOLO cuando hay avisos). Siguen las reglas de avisos del plan. El superusuario puede apagarlo para todos («avisosWa»).
   Límite conocido: la captura del pago no se manda por WhatsApp (se ve en el panel). Con un solo número, se sigue usando Telegram.
5. **Telegram bien explicado** (guía, Configuración): para qué sirve, ejemplo del aviso con Aprobar/Rechazar, por qué Telegram y la alternativa por WhatsApp.
6. **Textos según el negocio:** «Hoy en la silla» → «Hoy en tu agenda»; «Reglas de la silla» → «Reglas de las citas»; «barbero» → la palabra de cada negocio.
7. **Velocidad:** los estilos van ARMADOS en `tailwind.css` (26 KB) en vez de calcularse en el celular con cdn.tailwindcss.com; y solo 2 letras (Inter y Sora) en vez de 6
   (Archivo, Archivo Narrow, Bricolage y Figtree se cargaban pero el diseño premium las tapaba). El banco de la página revisa que ninguna página vuelva al CDN y que no falten clases.
- Reseña de planes y página de venta al día: «🔔 Avisos de cada reserva a tu WhatsApp o Telegram».
- Banco: 168 pasan (2 pruebas nuevas). Página: 0 fallas. NO se pudo abrir la página real desde aquí (sin acceso a Firebase): Alex la revisa al instalar.

### 2026-11-13 · página 2026-11-13l · 🏷️ el nombre del negocio se ve completo
- Alex: «ESTÉTICA MAR…» se cortaba arriba en la página de reservas y en el panel. Ahora el nombre sale completo: si es largo, baja de tamaño y pasa a 2 renglones (`nombreCompleto()` en common.js, clase `.nombre-completo` en styles.css). Nunca «…».

### 2026-11-13 · agendador-ia-3.46 · página 2026-11-13k · ⌛ «Vencida» se entiende y se puede reactivar
- Alex: «¿Por qué sale vencida si la cita aún no se concreta?». Era el APARTADO: no subió el comprobante del abono en los minutos de Configuración y el cupo se liberó.
- **1.** La etiqueta «Vencida» ahora dice «⌛ No pagó a tiempo» y la tarjeta explica: «No subió el comprobante del abono a tiempo: el apartado se venció y el cupo quedó libre para otros».
- **2.** En esas citas, «WhatsApp: confirmar» cambia por «WhatsApp: ¿aún quieres la cita?», con un mensaje listo (si ya pagó, que mande la captura; o el link para apartar de nuevo).
- **3.** Botón «🔄 Reactivar» (solo si la hora no ha pasado): «✅ Ya pagó: confirmar la cita» o «⏳ Darle N minutos más para pagar». Servidor `ACTIONS.maryReactivar` (gs/mary.gs):
  revisa que la hora SIGA LIBRE (si alguien la tomó, avisa), vuelve a apartar los cupos y deja la historia de quién la reactivó.
- Banco: 166 pasan (prueba nueva). Página: 0 fallas.

### 2026-11-13 · agendador-ia-3.45 · página 2026-11-13j · 🤖 bot general en el súper panel · 🔥 súper oferta · 📖 guía para vincular WhatsApp
- **Súper panel › Planes › «🤖 Opciones del bot de WhatsApp (todas las tiendas)»:** un interruptor por opción
  (asistente, listas, cupos, audios, saludo, nombre, correo, «lo de siempre», recordatorio, confirmación, cambios, estados, «Cómo agendar», «que vuelvan»).
  Apagada = desaparece del panel de cada tienda y el bot no la hace (VPS `apagarGlobal`/`botOffAlDia` y servidor `maryBotCfg_`). Se guarda en `platform/public.botOff`.
  Al prenderla, cada tienda queda como la tenía. «Si escribes tú, se calla» no se apaga (protege los chats).
- **«🔥 Súper oferta de lanzamiento»** en las tarjetas de Básico y Gold (registro y «Mi plan»). En el súper panel, cada plan tiene la casilla para ponerla o quitarla (`plans.<plan>.oferta`). Sin precio tachado (Alex).
- **Guía paso a paso para vincular WhatsApp** en «WhatsApp Bot», visible ANTES de tocar «Vincular»: 7 pasos (Android e iPhone, «Vincular con el número de teléfono», los 3 minutos) y qué hacer si algo no sale.
- Banco: 165 pasan (2 pruebas nuevas). Página: 0 fallas.

### 2026-11-13 · agendador-ia-3.44 · página 2026-11-13i · 📅 los días para reservar los manda el súper panel
- **Problema (Alex):** en el súper panel puso más días, pero las tiendas de prueba seguían dejando agendar solo 5 días.
- **Causa:** al crear la tienda de prueba, el servidor principal guarda en su configuración `bookingWindowDays` = los días del plan en ESE momento (5).
  Después la página, el servidor y el bot tomaban siempre el MENOR entre el plan y ese número guardado, así que se quedaba en 5,
  aunque el súper panel diera más o la tienda subiera a Gold. Además el bot tenía un tope escondido de 21 días.
- **Arreglo (regla nueva, orden de Alex: «el súper panel toma la última decisión»):**
  - Los días son los del plan del súper panel. El dueño solo puede poner MENOS si él mismo lo elige en Configuración (`bookingWindowOwner`). Nunca más que el plan.
  - Página: `ventanaReserva()` en common.js (calendario, reagendar y cupos). Panel: Configuración muestra los días del plan y guarda si el dueño eligió menos.
  - Servidor de Google: `loadSettings` envuelto en gs/mary.gs con la misma regla (así también valida bien al crear la cita). Sin el tope de 21 días en `maryVentana_`.
  - Bot del VPS (cuposLocal): la misma regla leyendo el plan del negocio y el súper panel; sin el tope de 21.
- No se tocó el código principal del servidor. La línea que guarda el 5 al crear la tienda sigue ahí, pero ya no limita nada.
- Banco: 163 pasan (prueba nueva de la regla). Página: 0 fallas.

### 2026-11-13 · página 2026-11-13h · 📝 reseña de los planes y página de venta al día
- **Reseña de los planes** (`DEFAULT_BENEFITS` en common.js) con lo nuevo que ya está hecho:
  - Gold: bot de WhatsApp 24/7 (listas, cupos, audios), recordatorio con confirmación, estados automáticos (cupos y «Cómo agendar»), «vuelven solos», reporte de ingresos.
  - Prueba: correo con calendario, horario por profesional y bloqueo de horas.
  - Básico: Telegram también a cada profesional.
  - Las listas viejas guardadas sin cambios en el súper panel se cambian solas (`BENEFITS_VIEJOS`). La frase «Todo lo del plan Gratis» pasó a «Todo lo de la prueba».
- **Tabla de planes:** ahora trae los nombres de cada columna (Prueba · Básico · Gold) y la fila «Bot de WhatsApp 24/7» (según lo marcado en el súper panel).
- **Precios por defecto del código** al día con los del súper panel: Básico $30.000 y Gold $40.000 (antes decía $20.000 y $35.000). Los precios que se cobran siguen saliendo del súper panel.
- **Página de venta:** ya no dice «Mary les pasa tu link». Ahora dice «Bot de WhatsApp 24/7 · agenda, dice tus cupos y escucha audios», trae el orden correcto (día, hora y servicio), «Cómo agendar» en los estados y 2 tarjetas nuevas: «Vuelven solos» y «Reporte».
- **Regla nueva (Alex):** cada mejora que vean las tiendas se agrega a la reseña y a la página de venta en el mismo cambio (CLAUDE.md).

### 2026-11-13 · agendador-ia-3.43 · página 2026-11-13g · 📲 estado «Cómo agendar»
- `vps/guia.js`: 2 imágenes 1080×1920 (pasos 1-2 «Entra · Día y hora» y 3-4 «Servicio · Aparta y ¡listo!») con nombre, tipo, servicios, equipo y horas reales del negocio. Diseño blanco de Tu Agenda.
- Datos directo de la base (`cuposLocal.guia`): no gasta Google. Sale en todos los planes. 8:00 a. m. cada 3 días por defecto (`maryBot.guia`), se cambia en el panel (WhatsApp Bot).
- Se publican en orden con 20 s entre una y otra. Banco: 162 pasan. Página: 0 fallas. Alex aprobó las 2 imágenes. Panel: «WhatsApp Bot › 📲 Estado «Cómo agendar»» (prender, hora, cada cuántos días).

### 2026-11-13 · agendador-ia-3.42 · página 2026-11-13f · 🚀 «Probar gratis» solo DESPUÉS de agendar (página blanca, colores de Tu Agenda)
- Idea de Alex: si el «Probar gratis» está mientras el cliente agenda, se puede perder la cita. Ahora:
  - **Página del negocio:** se quitaron el botón amarillo de arriba y la tarjeta punteada. Solo queda el sello chiquito «⚡ Hecho con tuagenda.vip» abajo.
  - **«Cita confirmada»** (el ticket y la pantalla del link de pago del bot): tarjeta azul clarita «✨ ¿Te gustó lo fácil que fue?» + «Probar gratis N días →».
  - **«Mis citas»:** tarjeta pequeña al FINAL, debajo de las citas: «💼 ¿Tienes un negocio? Crea tu agenda gratis».
  - **Correo de la cita** (gs/correo.gs): pie «Agenda creada con tuagenda.vip · Crea la tuya gratis».
  - **WhatsApp:** sigue solo en «Cita confirmada» (PIE_GRATIS); nada en recordatorios.
- Todo abre en **otra pestaña** `tuagenda.vip/?probar=1`, que abre «Probar gratis» de una vez. El cliente no pierde su cita.
- Con el adicional **«sin marca»** (`businesses.addons.sinMarca`) no sale nada de esto. Si la plataforma apaga la prueba (`trialEnabled:false`), tampoco.
- Diseño propio de Tu Agenda (blanco, azul #24508A, rojo, latón). Nada del verde oscuro de Epic.
- Banco: 159 pasan (escenario nuevo del pie del correo). Página: 0 fallas.

### 2026-11-13 · página 2026-11-13e · 👑 el dueño en «Equipo»: ¿también atiendes?, sin ID y enlace de Telegram por WhatsApp
- **Pregunta de una sola vez** en «Equipo»: «👤 ¿Tú también atiendes clientes?» → «✂️ Sí, también atiendo» / «💼 No, solo administro».
  Se guarda en `settings.ownerAttends` y prende o apaga al trabajador del dueño (`A.me.staffId`, normalmente `barbero1`).
  Si solo administra y no hay más gente, se abre «Agregar al equipo». No se le pregunta al súper.
- **Tarjeta del dueño:** «👑 Tú · dueño». Ya no tiene «Conectar Telegram» (sus avisos llegan al Telegram de dueño); dice si está conectado o que lo conecte en Configuración.
  Si solo administra: «💼 Solo administras · no recibes citas» + botón «✂️ Empezar a atender».
- **Se quitaron los «ID: …»** de las tarjetas (confundían).
- **Telegram de cada trabajador:** el botón dice «📲 Conectar su Telegram»; la ventana trae «📲 Enviar por WhatsApp» con el mensaje listo
  («Hola <nombre> 👋 Toca este enlace para que te lleguen tus citas a Telegram: …») y una pista en la tarjeta.
- Banco de la página: 0 fallas. Zip: `agendador-web-2026-11-13e.zip` (solo página; Mary sigue en 3.41).

### 2026-11-13 · agendador-ia-3.41 · página 2026-11-13d · 💳 pago automático de la suscripción por Bre-B o por el link de Nequi Negocios
- Con el código que mandó /servidor se vio que el servidor YA tiene el cobro automático copiado de Epic:
  - `createPlanOrder`: pedido con monto único (+$0, +$1…), dura 30 min + 3 h de gracia;
  - `revisarPagosBreb`: lee cada minuto el Gmail de la cuenta del servidor y activa el plan.
  Se usó eso mismo sin tocar el código principal (envolturas en mary.gs).
- **mary.gs 3.41:**
  - `ACTIONS.createPlanOrder` acepta `metodo`:
    - `breb`: sin comisión;
    - `nequi`: link pagando desde Nequi o Bancolombia, +1,5 % + IVA;
    - `banco`: link pagando desde otro banco, +2,69 % + IVA.
    Gold: $35.000 / $35.640 / $36.160, con monto único. Probado: siempre llega el precio completo.
  - `revisarPagosBreb` (copia del principal): además entiende «Transacción APROBADA · Venta exitosa por $35,640» de Nequi Negocios/Wompi y descarta los RECHAZADOS.
- **Panel › Mi plan:** «¿Cómo quieres pagar?» con las 3 formas y su precio, y la explicación de la comisión. Con link: «1️⃣ copia el valor exacto · 2️⃣ abre el link y pégalo · 3️⃣ se activa solo».
- **Super panel › Pago automático:** campo «Link de pago de Nequi Negocios» (solo acepta links de wompi.co / nequi.com.co).
- **Correo:** el lector solo ve el Gmail de **tuagenda.servidor**. Alex pone en su Gmail un filtro que solo REENVÍA una copia de notificaciones@nequi.com.co (sin archivar ni marcar como leído), así Epic sigue igual. Los pagos de Epic que lleguen se ignoran: solo cuenta el monto exacto de un pedido pendiente (probado).
- Correo de la llave Bre-B (otro formato, enviado por Alex): «Detalle de tu venta por Bre-B · Venta exitosa por $ 35.000 · Pagador…». Probado: se reconoce. ⚠️ El filtro de Gmail debe ser SOLO por remitente (notificaciones@nequi.com.co), no por asunto, porque los asuntos del link y de Bre-B son distintos.
- Banco: 158 pruebas, 0 fallas.

### 2026-11-13 · agendador-ia-3.40 · /servidor (código del servidor de Google sin claves) · plan de pagos de suscripción por Nequi Negocios
- **Pagos de la suscripción de las tiendas (acordado con Alex, en construcción).** Solo para que las tiendas le paguen su plan a Alex; nada de los cobros de cada tienda a sus clientes.
  - Un solo link de Nequi Negocios (valor abierto) + su llave de negocios (Bre-B). Tarifas confirmadas con sus pantallas y una prueba real de $1.500 desde Nequi → $1.473:
    - llave / QR: gratis, al instante;
    - link desde Nequi o Bancolombia: 1,5 % + IVA;
    - link desde otros bancos: 2,69 % + IVA;
    - tarjetas: 1,99 % + IVA + retención → no se usan.
  - Gold $35.000: llave $35.000 · link Nequi/Bancolombia $35.640 · link otros bancos $36.160, + unos pesos únicos por pedido para saber qué tienda pagó.
  - Cada pago manda el correo «Transacción APROBADA» (de notificaciones@nequi.com.co) a alex88ruizc@gmail.com.
  - ⚠️ A ese MISMO Nequi y Gmail llegan los pagos de **Epic**. Regla N.º 1: el agendador NUNCA entra a ese Gmail (Epic puede depender de él). Alex hará un filtro que solo REENVÍA una copia a tuagenda.servidor@gmail.com, y el agendador lee solo ese.
  - Activa un plan únicamente si el monto coincide exacto con un pedido pendiente (48 h, referencia usada una sola vez). Los pagos de Epic se ignoran.
- **/servidor** (cartero): manda por Telegram la copia del código del servidor de Google que el VPS baja en cada actualización (~/agendador/google). Quita llaves privadas, tokens, llaves de Wompi, contraseñas y la clave de Mary. Sirve para conectar la activación automática con la MISMA función con la que hoy se aprueban los planes (no está en el repositorio). Probado con un servidor falso lleno de secretos de ejemplo (`reglas.js`).
- Banco: 156 pruebas, 0 fallas.

### 2026-11-13 · agendador-ia-3.39 · página 2026-11-13c · la marca de agua ARRIBA y bien visible
- Alex: «arriba debe salir tuagenda.vip, que se vea; abajo queda escondida».
- La marca pasó a la esquina superior derecha, grande (380 × 72, letra de 36) y con fondo sólido: blanca sobre fondo oscuro y negra sobre fondo claro. En «subir mi diseño» con logo arriba a la derecha, va justo debajo del logo.
- Revisada en los estados del bot (hoy y semana) y en los diseños Dorado, Cupón, Tarjeta y Cine.
- Alex confirma que nunca cambió las funciones de los planes en el super panel (para la parte 2).

### 2026-11-13 · agendador-ia-3.38 · página 2026-11-13b · 🏷️ marca de agua + «Regístrate gratis» en la prueba (parte 1 de los planes)
- Pedidos de Alex:
  - todo estado que salga del agendador lleva la marca de agua de la página (tuagenda.vip), pegada en la imagen;
  - quitarla es un adicional de +$20.000/mes;
  - en la prueba gratis no se publica ninguna imagen de Tu Agenda, pero un estado al día dice «Regístrate gratis y crea tu agenda aquí».
- **Marca de agua** (cápsula pequeña abajo al centro, con ícono de calendario + «tuagenda.vip»):
  - Estados automáticos del VPS (cupos de hoy y semana): `estado.js` → `marcaAgua()`.
  - Panel: todo «Nuevo estado» (8 diseños y «subir mi diseño») y el generador de imágenes con horarios. Elige blanco o negro según el fondo. Revisado en diseños oscuros, claros y con marco.
- **Adicional «sin marca de agua»** (+$20.000/mes): super panel › Editar negocio › casilla «🏷️ Sin marca de agua». Se guarda en `businesses/<id>.addons.sinMarca` envolviendo `superUpdateBusiness` (la acción original sigue revisando que sea el superusuario). El panel y el servidor (`info.marca`) la respetan.
- **Prueba gratis** (`BIZ.trial`): el primer estado automático del día lleva en el texto «🚀 Regístrate gratis y crea tu agenda aquí: https://tuagenda.vip/». En un plan de pago, nunca.
- Banco: 155 pruebas, 0 fallas.
- **Pendiente (parte 2, ya conversada con Alex):** planes con bloqueos del bot.
  - Prueba: todo menos 💰 Ingresos.
  - Básico: bot que responde, cupos con link y recordatorio; el resto 🔒.
  - Gold: todo.
  - Después: segundo WhatsApp +$20.000 (solo Gold).
  - Ojo: los planes guardados en el super panel mandan sobre los valores por defecto. Las funciones nuevas necesitan cuidado para no quitárselas a un Gold.

### 2026-11-13 · agendador-ia-3.37 · página 2026-11-13a · 📊 reporte del bot, del link y de los ingresos
- Pedido de Alex: en el WhatsApp Bot, un reporte por día, mes, año y fechas libres, con:
  - interacciones con clientes, inicios de conversación (cuando eligen de la lista) y citas confirmadas;
  - lo mismo para el link;
  - ingresos = citas confirmadas − citas canceladas.
- **Panel › WhatsApp Bot › 📊 Reporte** (Hoy / Este mes / Este año / 📅 Fechas):
  - 💬 Bot: personas que escribieron (sin repetir), interacciones, iniciaron (eligieron de la lista), citas por WhatsApp (y canceladas), recordatorio de servicio (enviados / volvieron a agendar), «¿Seguimos?» (enviados / terminaron agendando).
  - 🔗 Link y panel: visitas al link (la «Actividad»), citas por el link, citas hechas en el panel.
  - 💰 Ingresos: citas confirmadas (confirmada, atendida, no asistió y las que luego se cancelaron) − canceladas = ingresos. Por fecha de la cita. Vencidas y sin pago no cuentan.
- **Cómo se cuenta:**
  - El VPS cuenta por día y lo guarda en Google UNA vez por hora (op `estadisticas` → businesses/<bid>/stats/<fecha>).
  - De las personas solo se guarda una huella corta (sha256), nunca el número.
  - El panel lee con `maryReporte` (solo el dueño). Citas y visitas salen de lo que ya existe.
  - Lo del bot cuenta desde que se instala la 3.37. Las citas y los ingresos también hacia atrás.
- Banco: 152 pruebas, 0 fallas (VPS cuenta y manda una vez, sin números; servidor guarda y suma un rango sin repetir personas; solo el dueño). Cálculo de ingresos revisado con datos de prueba.

### 2026-11-12 · agendador-ia-3.36 · si ya va a cerrar, el «¿Seguimos?» ofrece OTRO día
- Pedido de Alex (súper importante): si ya es hora de cerrar, el recordatorio debe ponerle una fecha nueva; ese día ya no hay horas.
- **«¿Seguimos con tu cita?»:** si el cliente se quedó eligiendo una hora de HOY y ya no quedan horas, o la hora que había escogido ya pasó, ahora dice: «Hoy ya no quedan horas (ya vamos a cerrar), así que te la busco para *otro día* 📅» con la opción «📅 Elegir otro día».
  - Al tocarla, salen los días con cupo SIN hoy, con el servicio que ya eligió. Si venía de «¿hay cupos?», salen los cupos de mañana.
  - También se revisa al tocar «Seguir», por si cerró entre el aviso y la respuesta.
- Cuando un día ya no tiene horas, decía «Ese día ya se llenó». Si es hoy, ahora dice «Hoy ya no quedan horas (ya vamos a cerrar). Elige otro día».
- El recordatorio de servicio ya mostraba solo días con cupo (hoy no sale si no quedan horas).
- Banco: 149 pruebas, 0 fallas. Probado con mutación.

### 2026-11-12 · agendador-ia-3.35 · cumplir las REGLAS DEL SERVIDOR (orden de Alex)
- Reglas guardadas en CLAUDE.md, LEEME-REGLA-UNIVERSAL.txt (raíz y vps/) y aquí arriba.
- **Tareas de una sola vez:**
  - Ya no hay ningún «docker run». El banco, las reglas y clasp van con `docker compose run --rm -T --no-deps --name agendador-tarea-… <servicio>` y `timeout`.
  - Servicios nuevos `tarea-banco` (sin red, sin ./datos) y `tarea-clasp` en el perfil `tareas`: `docker compose up` nunca los enciende.
- **Construcciones** con `nice -n 19` (agendador-ia y oído).
- **Al terminar `actualizar.sh`:** revisa `docker ps -a` y dice «limpio» o qué quedó del agendador. Al empezar quita las tareas `agendador-tarea-`/`agendador-tmp-` que hayan quedado colgadas (solo nuestras).
- **Bot:** `/auditoria` dice si `docker ps -a` quedó limpio o qué hay detenido; `/limpiar` también reconoce las tareas `agendador-tarea-` del proyecto agendador-ia.
- **Banco `reglas.js`:** falla si hay un «docker run», si un `docker compose run` no tiene --rm, --name agendador-tarea- o timeout, si aparece algún prune, o si algo actúa sobre Epic, evolution, evo_postgres, evo_redis, luisa-fotos, mary-oido, n8n_db, epic-n8n o tunel-pc. Probado con mutaciones.
- Banco: 146 pruebas, 0 fallas. `docker compose config` válido.

### 2026-11-12 · agendador-ia-3.34 · el «¿Seguimos con tu cita?» saluda por el nombre
- Reporte de Alex: «Hola 👋 ¿Seguimos con tu cita?» salió sin el nombre de Oscar.
- Causa: el mensaje solo usaba el nombre guardado al agendar antes por WhatsApp, y Oscar nunca había agendado.
- **Ahora:**
  - El nombre de WhatsApp de cada mensaje queda guardado (`nombreWa`) y se usa en el saludo, en el «¿Seguimos?» y en el recordatorio de servicio.
  - Si no hay ninguno, el «¿Seguimos?» lo busca UNA vez al día en los clientes del negocio.
- Banco: 145 pruebas, 0 fallas.

### 2026-11-12 · agendador-ia-3.33 · ⏰ retomar al cliente que dejó el agendamiento a medias
- Pedido de Alex: si el cliente empezó a agendar y no eligió nada en 30 min, retomarlo.
- A los 30 min sin elegir: «Hola Nicolás 👋 ¿Seguimos con tu cita? Te quedaste en *elegir el día*» → ✅ Seguir (vuelve la MISMA lista donde quedó, con lo ya elegido) / 🙅 Ya no.
  - Sirve para servicio, «agregar otro», día, hora, con quién, nombre y correo. Si en vez de tocar responde directo («mañana»), sigue donde quedó.
- **Una sola vez.** No retoma:
  - el saludo que nunca tocó, ni los reagendamientos;
  - si el dueño está hablando en el chat (pausa) o hay /sinbot;
  - de noche (9:00 p. m. a 7:00 a. m.): sale a las 7:00 si sigue pendiente (hasta 12 h).
- El recordatorio de servicio (3.32) está en el panel › WhatsApp Bot, al final (sección «🔁 Recordatorio de servicio»).
- **Contenedor sin nombre «vigorous_burnell»** (lo vio Alex desde Epic; Epic no se tocó):
  - Era un `docker run --rm` del agendador que quedó colgado cuando el proceso que lo lanzó se cortó (banco o clasp). Así se llenó el disco el 6 de noviembre.
  - Ahora TODOS los `docker run` de los scripts se llaman `agendador-tmp-…` y tienen tiempo límite (`timeout 600`).
  - `actualizar.sh` quita al empezar los `agendador-tmp-…` que hayan quedado. SOLO esos, nunca otro contenedor.
  - Banco `reglas.js`: falla si un `docker run` no tiene nombre o tiempo límite.
  - **/limpiar** (autorizado por Alex) en el cartero quita los contenedores SUELTOS del agendador. Solo los que se prueban nuestros: imagen del agendador o una carpeta montada dentro de ~/agendador. Nunca los fijos, nada con «epic» y nada de un docker compose. /auditoria los muestra.
  - Probado con contenedores simulados: borra solo los 2 nuestros. `reglas.js` revisa que el cartero borre solo ahí.
- Banco: 141 pruebas, 0 fallas. Probado con mutaciones (una sola vez, 30 min).

### 2026-11-12 · agendador-ia-3.32 · página 2026-11-12q · 🔁 recordatorio de servicio
- Pedido de Alex: escribirle al cliente que ya vino para que vuelva: «¿quieres hacerte lo mismo o cambiarlo?». Si dice sí, solo elige fecha y queda confirmada.
- **Panel › WhatsApp Bot › 🔁 Recordatorio de servicio** (apagado por defecto). **Cada cuánto lo elige el dueño** (7, 15, 21, 30, 45 o 60 días); mientras no lo elija, no sale nada.
- **A quién:**
  - A los clientes cuya **última** visita (atendida o confirmada) fue hace esos días, con 6 de margen.
  - No a quien tenga una cita próxima, esté en /sinbot o esté agendando. Una sola vez por visita (`maryVolver` en la cita).
- **Cuándo:** una vez al día desde las 10:00 a. m., **máximo 20**, con 3 minutos entre uno y otro (`VOLVER_ESPACIO_MS`), para que WhatsApp no vea mensajes masivos.
- **Mensaje:** «Hola Nicolás 👋 Te escribe el asistente de *Barba*. Ya van 3 semanas desde tu último *Corte* con Gabriel. ¿Te agendo de nuevo?» con tres opciones:
  - ✅ Sí, lo mismo → día → hora → «✅ Cita confirmada», con el mismo barbero y sin pedir el correo.
  - ✂️ Otro servicio → agendamiento normal.
  - 🙅 No, gracias → se despide y no insiste.
- Servidor (mary.gs 3.32): ops `volver` y `volverAvisado`. Lee los días por fecha (sin índices nuevos), una vez al día.
- Banco: 138 pruebas, 0 fallas (servidor: a quién sí y a quién no; escenarios: sí / no / otro / sin días elegidos). Probado con mutaciones.

### 2026-11-12 · agendador-ia-3.31 · página 2026-11-12p · bloquear UNA hora y a UN barbero · saludo con el nombre
- Pedido de Alex: «no me permite bloquear individual, sino completo».
  - **Página 12p · Agenda:** tocar una hora libre abre «🔒 Bloquear esta hora» o «➕ Agendar una cita». Antes había que activar «Bloquear» primero y no se notaba.
  - **¿A quién?:** Todo el equipo, o un solo barbero (Gabriel, Yeferson…). Está en la Agenda y en la pestaña Cupos (ahí el tablero muestra los cupos de esa persona). El servidor ya lo permitía; ahora hay prueba de que bloquear a uno deja libre al otro.
- **El saludo no decía el nombre del cliente:**
  - Con WAHA (GOWS) el nombre de WhatsApp viene en `Info.PushName`; ahora también se lee de ahí.
  - Si no lo sabemos, Google lo busca UNA vez al día en los clientes del negocio (customers/wa…, o registrado en la página con +57…). Queda guardado y no se vuelve a pedir.
- Banco: 134 pruebas, 0 fallas.

### 2026-11-12 · agendador-ia-3.30 · 💰 ahorro de Google (auditoría, puntos 1 y 2) · «WhatsApp vinculado» solo cuando cambia
- **Auditoría de cupo de Google** (solo lectura; de Epic solo se leyó su página, sin tocar nada): por cada agendamiento por WhatsApp se hacían 4-5 llamadas a Google (catálogo, días, horas, crear). Recordatorios: 1 llamada cada 15 min. Panel vinculando: 1 cada 3 s.
- **Ahorro 1 (como Epic: leer directo lo público):** nuevo `vps/cuposLocal.js`. Días, horas y «¿hay cupos?» se calculan en el VPS leyendo la base directo, lo mismo que ya lee la página del cliente sin cuenta (configuración, equipo, servicios, cupos ocupados).
  - Misma regla que el servidor y la página: probado contra `computeSlots` de la página en 63 casos (servicios, días, profesionales, días libres, cerrados, bloqueos) → mismas horas.
  - Lo leído se guarda 1 min (cupos ocupados 15 s). Google queda para crear, cancelar, reagendar, pagos y lo privado.
- **Ahorro 2 (VPS primero, Google de respaldo):** si la base no deja leer o algo falla, se usa Google como antes. Se apaga con `LEER_DIRECTO=no` en agendador-ia.env.
- **«✅ WhatsApp vinculado» en Telegram salía en cada reinicio del VPS** (cada vez que se instala un zip): los dueños creían que los hackeaban. Ahora solo sale si de verdad se vincula un número nuevo o distinto (mary.gs 3.30).
- El recordatorio de la cita R-RZP6UR NO fue error: en Telegram, la cancelación aparece después del recordatorio de las 4:54.
- **Pedidos de Alex en esta misma versión:**
  - Al pie del mensaje de cita confirmada (o apartada): «💼 ¿Tienes un negocio con citas? Regístrate gratis en https://tuagenda.vip/».
  - **Página 2026-11-12o:** «🚀 Probar gratis» también ARRIBA, en el encabezado de la página del cliente (además del de abajo). Se oculta si la prueba gratis está apagada.
- Revisado antes de entregar: `cuposLocal.js` estaba fuera de las listas del Dockerfile y de actualizar.sh. Se agregó y se probó el banco con solo los archivos de la imagen (0 fallas).
- Banco: 131 pruebas, 0 fallas (unidad + escenario completo sin Google en días/horas + respaldo). Probado con mutaciones.
- Pendiente de la auditoría: puntos 3-5 (memoria, recordatorios cada 30 min, panel vinculando sin Google).

### 2026-11-12 · agendador-ia-3.29 · página 2026-11-12n · sin «¿Lo confirmo?» · link que falla
- Se probó «primero la hora, después el servicio» y Alex pidió dejarlo como estaba: **primero el servicio, luego el día y la hora**. Ese cambio se deshizo; no se entregó.
- **Sin «¿Lo confirmo?»** (pedido de Alex): la respuesta al correo (o «no») ya es la confirmación. Se aparta de una y llega «✅ ¡Cita confirmada!» con el resumen (servicio, precio y duración, día y hora, con quién, a nombre de, reserva, link). Reagendar sí sigue preguntando.
- **«Presenta problemas tu aplicativo», «el link no me abre»…** → «😕 Qué pena que el link te esté fallando. Tranquilo, te agendo por aquí mismo 👇» + lista de servicios. Queda en /registro.
- **Arreglos que encontró el banco:**
  - «Ver más horas» volvía a la primera página.
  - El número de categoría podía no coincidir con el catálogo.
  - «Otro día» volvía a preguntar «¿ya tienes una cita?».
  - «Lo de siempre» marca «como siempre».
- **Página 12n:** con una sesión abierta sin datos de cliente (por ejemplo, la del dueño en el mismo celular), «Ingresar» quedaba sin el botón de Google. Ahora cierra esa sesión y sale «Continuar con Google».
- Pendiente de revisar con Alex: un recordatorio de una cita que él dice que ya estaba cancelada (R-RZP6UR, avisos a las 4:54 p. m.). El servidor solo avisa citas «confirmadas» al momento: falta saber a qué hora se canceló.
- Banco: 125 pruebas, 0 fallas. Probado con mutaciones.

### 2026-11-12 · agendador-ia-3.28 · el bot se quedaba mudo después de «No, solo eso»
- Reporte de Alex: Combos → Corte + barba → «No, solo eso» y el bot no volvió a responder (debía preguntar el día).
- **Causa principal (servidor de Google):** para buscar los días con cupo leía otra vez los servicios y el equipo por CADA día (hasta 21 días = decenas de lecturas). Tardaba tanto que la respuesta no llegaba a tiempo.
  - Arreglo (mary.gs 3.28): servicios y equipo se leen UNA vez; los días que nadie atiende ni se consultan; tope de 20 s.
  - Prueba nueva en `pruebas.js`: con la versión anterior leía 11 veces los servicios y ahora 1.
- **Causa de que no avisara nada:** si fallaba Google en medio del agendamiento, el VPS no le decía nada al cliente porque «ya le había respondido hace poco».
  - Ahora siempre avisa: «😅 Se me demoró el sistema. Escríbeme *agendar*… o aparta aquí: link», sin depender de Google. El error queda en /registro («❌ falló el asistente: …»).
- **Otros frenos que podían callarlo:**
  - El anti-robot pausaba a una persona que repetía «hola» o «quiero agendar» en el mismo día. Ahora solo pausa textos largos repetidos o lo mismo en menos de 3 min. Tocar NUESTRA lista nunca se pausa.
  - Las listas solo se frenan si son idénticas en 30 s (antes 15 min).
  - «quiero agendar» escrito en medio de las listas empieza de nuevo (antes: «No te entendí»).
- Banco: 4 escenarios nuevos + reglas del freno. 122 pruebas, 0 fallas. Probado con mutaciones.

### 2026-11-12 · página 2026-11-12m · Estado de cupos con las horas grandes
- Pedido de Alex: arreglar el formato del estado «Cupos libres» y que los cupos se vean más grandes.
- Las horas libres salen en **botones grandes de 2 columnas** (hasta 8; si hay más, dice «y N más»). Se pueden editar en el campo «Horas libres».
- El nombre del negocio con emojis ya no sale con «◆◆» (se separan las letras sin partir los emojis). Las iniciales del logo ignoran los emojis.
- En «Tarjeta» y «Cristal» el recuadro baja hasta el botón cuando hay horas, para que no se salgan.
- Revisado dibujando los 8 diseños en Chromium.

### 2026-11-12 · página 2026-11-12l · Clientes con fecha y hora de sus citas
- Pedido de Alex: en **Clientes** deben salir las fechas y horas de las citas.
- Cada cliente muestra sus citas próximas activas: «📅 Hoy/Mañana/viernes 14 de noviembre · 3:00 p. m. · servicio con profesional», y si falta el abono o revisan el pago. Si no tiene próximas: «Sin citas próximas · última: …».
- Las citas se buscan por su cuenta y por su WhatsApp (últimos 10 dígitos), del último año, con una sola consulta.
- Probado con datos de muestra (próxima, pendiente de abono, solo pasada, sin citas, cargando).

### 2026-11-12 · agendador-ia-3.27 · página 2026-11-12k · vincular con cuenta regresiva de 3 minutos
- Pedido de Alex: si toca «Vincular» y no vincula, que haya un contador y que al terminar se borre el puente de WAHA para que no quede gastando.
- **VPS:** la conexión sin vincular se borra a los **3 minutos** (antes 15). Se hace logout y DELETE de la sesión, solo en `waha-agendador`. El VPS le manda al panel la hora exacta en que vence.
- **Panel:** muestra «⏳ Te quedan 2:59 para vincular», con un botón **Cancelar** que borra la conexión al instante. Al llegar a 0 dice «Se acabó el tiempo» y luego «⏱️ El código venció…».
- Al cancelar ya no queda un «venció» pendiente que llegue tarde.
- Servidor de Google (mary.gs 3.27): guarda `vence` para que el panel lo lea.
- Banco: 2 escenarios nuevos (vence a los 3 min y borra la sesión una sola vez; cancelar borra ya y no deja nada por vencer). Probados con mutaciones: volver a 15 min o no limpiar al cancelar hace fallar el banco.
- No se probó en el celular real: el contador del panel no tiene prueba automática.

### 2026-11-12 · agendador-ia-3.26 · página 2026-11-12j · arreglo del arreglo
- **Falla de la 3.25:** el escudo de config.js conservaba la dirección que hubiera en GitHub, y en GitHub había quedado la del servidor **viejo** (alex88ruizc). Por eso el escudo dejó la mala y el «No hay conexión» siguió al desvincular.
- **Ahora:** el cartero conoce las dos direcciones. La vieja **nunca** vuelve: si llega en el zip o está en GitHub, se pone la nueva (tuagenda.servidor). La nueva no se cambia por un zip de la página; solo la mudanza la cambia.
- Probado con un GitHub simulado en los 5 casos (viejo/nuevo en GitHub × viejo/nuevo/otro en el zip): siempre queda la nueva.
- Página 2026-11-12j: mismo código, solo cambia la versión, para que el celular cargue todo de nuevo.
- Instalar: primero agendador-ia-3.26, después agendador-web-2026-11-12j. El bot debe responder «✅ La página vuelve al servidor de Google nuevo».

### 2026-11-12 · agendador-ia-3.25 · ⚠️ incidente: la página volvió al servidor viejo
- Causa del «No hay conexión con el servidor» (desvincular, panel): `config.js` del repositorio tenía la dirección VIEJA
  (AKfycbyRSqns…, cuenta alex88ruizc) y viajó en TODOS los zips de la página 12a…12h → al subirlos se deshizo la mudanza del 10-nov.
  El VPS (Mary) seguía en el servidor nuevo. Desde ~2:11 p. m. el panel y la página usaron el servidor viejo (gastando el cupo de esa cuenta).
- Arreglo: `config.js` = AKfycbwkfrob… (tuagenda.servidor). `cartero.py subir_web`: si un zip trae otra `API_URL`, se conserva la de
  GitHub (salvo la mudanza, que sube «config.js (servidor nuevo)»). Probado con GitHub simulado.

### 2026-11-12 · agendador-ia-3.24 · ley /sinbot
- `atenderMensaje`: `esSinbot()` antes de todo: del dueño → `MEM.sinbot[k]` (mudo, persistente); otro /sinbot (dueño o cliente) lo
  quita. `mudo(k)` corta respuestas, recordatorios y citas dobles. /sinbot no cuenta como «el dueño escribió» y no se agrupa.
- Banco: 116 pruebas.

### 2026-11-12 · agendador-ia-3.23 · el panel manda (lectura directa de la base)
- Prueba real: Alex apagó todo en «WhatsApp Bot» y el asistente siguió respondiendo; el panel decía «No hay conexión con el servidor»
  (servidor de Google con problemas → el VPS nunca recibía la configuración nueva, que solo llegaba en respuestas de Google).
- `principal.js`: `botDesdeBase()` lee `businesses/<bid>/settings/general` (maryBot, maryReminderMinutes) por REST con la llave web
  (es lectura pública, igual que la página de clientes); `botAlDia()` antes de cada mensaje, recordatorios y estados (≤ 60 s);
  `botNormal()` = mismos defaults que `maryBotCfg_`. `gas()` ya no pisa lo leído de la base.
- PENDIENTE: averiguar por qué el panel no conecta con el servidor de Google (desvincular, guardar). Pedido a Alex: curl a GAS_URL.
- Banco: 113 pruebas (mutación hecha quitando la lectura directa).

### 2026-11-12 · agendador-ia-3.22 · fechas en palabras
- Prueba real: audios pidiendo otra fecha recibían «mañana a las 2:00» otra vez. Causa probable: el oído escribe números en palabras;
  `fechaPedida` no la entendía y la oferta reusaba `conv.date`. `conNumeros()` (palabras → números) en `fechaPedida`/`horaPedida`;
  orden nuevo: hoy/mañana/pasado → número de día (dd/mm, «15 de noviembre», «el 15», «lunes 17») → día de la semana.
- El panel mostró «No hay conexión con el servidor» en WhatsApp Bot (pendiente revisar con Alex).
- Banco: 110 pruebas.

### 2026-11-12 · página 2026-11-12h · 🗓️ sección «Cupos»
- `admin.js`: pestaña `cupos` («Cupos», `fa-table-cells`): `abrirCupos()` escucha en vivo `slotLocks` y `appointments` del día;
  `estadoCupos()` arma cada hora del horario (paso = `slotDurationMinutes`) como libre / ocupado / bloqueado / descanso / ya pasó;
  toques → `bloqueo()` (servidor 3.20). Vista previa hecha con las funciones reales del panel (`/home/user/cupos-vista.png`).

### 2026-11-12 · agendador-ia-3.20 · 🔒 bloquear cupos
- `mary.gs` `ACTIONS.bloquearCupo` {date, times[], accion}: crea `slotLocks` state `block` (+ `bloqueo` = hora del cupo) para cada
  profesional activo (o solo el propio si no es dueño), sin pisar lo ocupado; desbloquear borra los `block` de esas horas.
  Ninguna limpieza del servidor borra estos bloqueos. Página, asistente (GAS `maryLibres_`/`maryCupos_`) y estados ya los respetan.
- `admin.js` (Agenda › Cupos libres): botón «🔒 Bloquear» (modo), «Bloquear todo el día», sección «🔒 Bloqueados por ti» (toca para liberar).
- Banco: 108 pruebas (la nueva carga `mary.gs` real con Firestore simulado).

### 2026-11-12 · agendador-ia-3.19 · ✅ oído funcionando
- Prueba real: /registro «🎤 escuché: «Hola, tiene cita para mañana a las 2 de la tarde.»» → «Sí, tengo un cupo mañana a las 2:00 p. m.
  ¿Lo vas a apartar?» con Sí, apártalo / Otra hora. ~8 s desde que llegó el audio.
- Arreglo de texto: sin doble punto después de «p. m.». Banco: 107 pruebas.

### 2026-11-12 · agendador-ia-3.18 · /auditoria (Epic no tocado)
- Alex pidió verificar que el oído no afecta a Epic. Revisión: nada del agendador modifica Epic; único incidente fue el de 2.2–2.7
  (ya corregido). El oído comparte CPU/RAM del VPS (límite 2 núcleos / 1,5 GB).
- Verificado por Alex en el VPS: `agendador-red` = agendador-ia, waha-agendador, postgres-agendador, oido-agendador, evolution-agendador (nada de Epic).
- `cartero.py`: `/auditoria` (solo `docker network inspect / ps / inspect / port / stats`) + auditoría automática tras cada instalación.

### 2026-11-12 · agendador-ia-3.17 · arreglo del oído
- /registro real: «🎤 el oído no pudo: open() got an unexpected keyword argument 'metadata_errors'». Reproducido aquí: faster-whisper
  1.1.1 y 1.2.1 llaman `av.open(..., metadata_errors=...)`, que PyAV 19 ya no tiene. `vps/oido/Dockerfile`: faster-whisper 1.2.1 +
  av 15.1.0 (decodifica bien un ogg/opus de prueba); `oido.py` `parche_av()` quita la opción si PyAV no la acepta (probado con av 16).
- El audio venía del chat …6726 (= número de la tienda de Epic usado como cliente de prueba). No se tocó nada de Epic.

### 2026-11-12 · agendador-ia-3.16 · «ya tienes una cita activa» con cancelar
- `preguntarOtra`: 4 opciones (`otra:si`, `otra:cambiar`, `otra:cancelar`, `otra:no`). `T.cancelada` robusto si la respuesta no trae la cita.
- Banco: 106 pruebas.

### 2026-11-12 · agendador-ia-3.14 / 3.15 · citas dobles, otra cita, fecha en el panel
- 3.13 instalada: `/estado` → `"oido":"listo (small)"`. Una nota de voz real respondió «no puedo escuchar audios»: falta saber si WAHA
  entregó el archivo. 3.15 anota en /registro «🎤 no pude bajar el audio…» con la razón (`mediaError`).
- `admin.js` `aptCard`: fecha siempre visible.
- `mary.gs`: `maryDobles_` (mismo WhatsApp, citas que se cruzan, sin `maryDobleAvisado`) dentro de `proximas`; op `dobleAvisado`;
  `maryCancelar_` deja cancelar una doble sin el mínimo de horas.
- `asistente.js`: `elegirCualCancelar` (profesionales distintos → «¿con quién te quedas?», `dobq:i`; si no → «¿cancelar una?», `dob:i`),
  `preguntarOtra` (paso `otraCita`, `otraPersona`, `nombreOtra`). Arreglo: `lista()` no devuelve valor → la pregunta devuelve 'preguntado'.
- Banco: 105 pruebas.

### 2026-11-12 · agendador-ia-3.13 · 👂 oído
- `vps/oido/` (oido.py + Dockerfile, python:3.12-slim + faster-whisper 1.1.1): POST /transcribir (audio crudo) → {texto}; GET /salud.
  Modelo `small` (int8, CPU, 2 hilos) en el volumen `oido_modelos`; un audio a la vez; > 180 s no se transcribe. Probado aquí en modo
  prueba (OIDO_PRUEBA=1); el modelo real se baja en el VPS (huggingface.co está bloqueado en este entorno).
- `docker-compose.yml`: servicio `oido-agendador` (sin puertos). `actualizar.sh`: `docker compose up -d --build oido-agendador` en segundo plano.
- `principal.js`: `escuchar()` (baja el audio de WAHA/Evolution → oído) antes del freno; `/salud` muestra el estado del oído.
  `maryBot.audios` (panel «Escuchar notas de voz»). Regla N.º 1: `oido-agendador` agregado a los contenedores propios.
- Banco: 97 pruebas.

### 2026-11-12 · agendador-ia-3.12 · hora concreta dentro de otra lista
- Prueba real: con «Elegir día» abierta (2:58), «¿Tienes cupo para mañana a las 11am?» (3:18) devolvió la lista de mañana: en `seguir`,
  el bloque «vuelve a preguntar por cupos» atendía antes de mirar la hora. Ahora, si el texto trae `horaPedida`, va a `propuesta()`
  (salvo pasos de datos: nombre, correo, recordatorio, confirmar). Banco: 94 pruebas.

### 2026-11-12 · agendador-ia-3.11 · conversación natural
- `horaPedida()` (a las 3 = 15:00; 1–7 sin am/pm = tarde; franjas temprano/tarde/noche). `propuesta()`: hora exacta → oferta
  «¿Lo vas a apartar?» (paso `oferta`, filas `ap:si`/`ap:otra`/`ap:HH:MM`); si no hay → antes/después; si el día no tiene → el más cercano.
- `apartar()`: camino `directo` = servicio (lo de siempre si `loDeSiempre`, si no lista) → sin `pasoMas`, profesional automático,
  nombre/correo si faltan → `crearCita` sin paráfrasis. Mensaje final «¡Listo! Apartado» (+ «como siempre»).
- `menu()`: el saludo trae la lista de servicios por categorías + «🕐 Ver cupos de hoy»; texto invita a escribir día y hora.
- Banco: 93 pruebas (mutación hecha apagando la conversación natural).

### 2026-11-12 · agendador-ia-3.10 · cupos como lista de horas
- Prueba real: «Ver cupos» ya funciona desde el celular del cliente. Alex pidió otro diseño: las horas en la LISTA, no en el texto.
- `asistente.js`: `cupos()` → `horasCupos()` (paso `horaCupos`, filas `hc:HH:MM`, `hc:dia:<fecha>` = Mañana, `hc:otro`, `hc:mas`)
  y `diasCupos()`. Elegir hora → `agendar` con `date` + `time` → al tener el servicio, `pasoDia` valida esa hora con `horas`
  (si alcanza → `pasoProfesional`; si no → horas que sí sirven).
- Banco: 86 pruebas (se reescribieron las de cupos del diseño anterior).

### 2026-11-12 · agendador-ia-3.9 · toque del negocio reconocido por el título
- Prueba real con 3.8 instalada (2:51 p. m.): el toque de las 2:53 desde el 318 no hizo nada. Hipótesis: WAHA (GOWS) manda el
  toque propio sin `selectedRowID`. Ahora `deMi` + texto cuya 1.ª línea = título de una opción de la última lista de ese chat → esa opción.
- Banco: 84 pruebas. Falta confirmar con /registro en el celular real.

### 2026-11-12 · agendador-ia-3.8 · opción tocada desde el celular del negocio
- Prueba real: Alex (modo todos) tocó «Ver cupos» en la lista DESDE el 318 (negocio) → llegaba como mensaje del negocio (fromMe)
  → «el dueño escribió» → no pasaba nada; y luego el mensaje de Marianna recibía el menú otra vez (lo que se veía como «el mismo menú»).
- `atenderMensaje`: `deMi && rowId` → el asistente ejecuta esa opción para el cliente del chat, sin pausar. Banco: 83 pruebas.

### 2026-11-12 · agendador-ia-3.7 · cita rápida sin WhatsApp
- `mary.gs`: envuelve `ACTIONS.createManualAppointment`: con WhatsApp (≥10 dígitos) usa la ORIGINAL; sin WhatsApp usa
  `maryCitaManualSinWa_` (exige nombre, guarda `whatsapp: ''` → sin recordatorios ni mensajes).
- `admin.js` (cita rápida): WhatsApp opcional, nombre obligatorio si no hay WhatsApp, botón «Agendar», selector «Otra fecha».
- Banco: 82 pruebas (la nueva carga `mary.gs` real con un Google simulado).

### 2026-11-12 · agendador-ia-3.6 · agrupar mensajes y no repetir
- Prueba real (captura de Alex): las LISTAS ya salen («Ver opciones» ✅). Pero 3 mensajes seguidos dieron 2 respuestas y
  «Hoy hicimos la inauguración» volvió a recibir el link.
- `alMensaje`: agrupa los textos seguidos del mismo chat (`AGRUPAR_MS`, 7 s por defecto) y responde una vez; opciones de lista,
  fotos y audios van al instante. `yaLoDije()`: no manda el mismo texto (o la misma lista) al mismo chat en 15 min.
- Banco: 81 pruebas (en el banco `AGRUPAR_MS=0` salvo en las pruebas de agrupar; mutación hecha apagando la agrupación).

### 2026-11-12 · agendador-ia-3.5 · freno anti-bots
- `frenoRobot()` (pura) en `principal.js`: pausa si el mensaje trae listas/botones, repite uno de las últimas 12 h (≥ 4 letras; en el
  agendamiento ≥ 12), es publicidad (`PUBLICIDAD` o link + precio) o es un texto ≥ 40 letras que llega < 3 s después de nuestra respuesta.
  Pausado: mensaje distinto → responde; el mismo → sigue pausado. Memoria por chat en `MEM.robot`.
- Cambio de regla: «hola» repetido el mismo día ya no se responde 2 veces (pausa al segundo, como pidió Alex).
- Banco: 76 pruebas (mutación hecha apagando el freno).

### 2026-11-12 · agendador-ia-3.4 · categorías
- Prueba real: la lista mostraba todo junto en «Servicios» porque los servicios de El Barba no tenían categoría (error mío: dije que
  las categorías «ya existían» sin revisar los datos del negocio).
- `common.js` `categoriaAuto(nombre)` = `mary.gs` `maryCatAuto_` (la misma regla; una prueba compara las dos).
- `maryCatalogo_`: servicio sin categoría → categoría automática. Panel › Servicios: botón «Organizar por categorías» (las guarda).
  Asistente de inicio (`admin.js`): los servicios nuevos se crean con su categoría.
- Banco: 71 pruebas (la de categorías se salta dentro de la imagen, donde no está `gs/`).

### 2026-11-12 · agendador-ia-3.3 · listas de WhatsApp
- Probado en el celular real: la lista salía como texto con números. Causa (leída en el código de WAHA, `chatting.list.dto.ts`):
  `message.title`, `button` y el título de cada sección son obligatorios; mandábamos `title: ''` → 400 → plan B.
- `escribirLista`: título = primera línea (sin `*`, si cabe en 60) o el nombre del negocio; cuerpo = el resto. Evolution igual.
- Banco: el WAHA simulado valida como el real. 70 pruebas, 0 fallas (mutación hecha con el título vacío).

### 2026-11-12 · agendador-ia-3.2 · modo por Telegram
- 3.1 instalada y verificada en el panel real: «WhatsApp Bot» muestra El Barba ✅ vinculado (+57 318…), sincronizado solo.
- `cartero.py`: `/modo` (ver), `/modo prueba|apagado`, `/modo todos confirmo` (pide confirmar), `/prueba <números>`.
  Editan `agendador-ia.env` y reinician solo `agendador-ia` (`docker compose up -d agendador-ia --force-recreate`).

### 2026-11-12 · agendador-ia-3.1 · 💬 Panel «WhatsApp Bot» + 📸 estados + recordatorio con respuesta
- Panel (`admin.js`): pestaña nueva `wabot` («WhatsApp Bot»): tarjeta de vincular (código visible + botón «Prefiero escanear un QR»),
  desvincular (espera la confirmación del VPS), opciones guardadas en `settings.maryBot` (ver `BOT_DEF`) y sección de estados
  (`maryBot.estados`: activo, horas[≤2], manana, semanal). Se quitó el campo de recordatorio de Configuración (3.0) y la sección vieja de Mary.
- Servidor (`mary.gs`): `maryBotCfg_` (valores por defecto), `bot` en cada respuesta de info/chat/catalogo, ops `asistencia`
  (Telegram con datos + .vcf), `cancelar`, `reagendar` (mismas reglas que la página: horas mínimas, máximo de cambios), `contactos`.
  `crear` y `asistencia` guardan al cliente en `customers/wa<10 dígitos>`. `conectar` falla si ya hay un WhatsApp vinculado.
- VPS (`principal.js`): `BOT` (config por negocio que llega en las respuestas), pausa del dueño = `pausaMin`, asistente apagado,
  `estadosQueTocan` (pura), estado de mañana si hoy no hay, estados a los `contactos` del negocio, vincular/desvincular por WAHA con la
  sesión del negocio (`sesionBid`), `renovarQr` (cada 15 s mientras vincula), `sincronizarConectados` (cada 30 min).
- Asistente: respeta las opciones del panel; tras el recordatorio entiende sí/cancelar/modificar (5 h); «quiero cancelar mi cita» pregunta
  si está seguro; «modificar» → días → horas → paráfrasis → `reagendar`.
- Arreglo encontrado por el banco: «cancelar» tras el recordatorio se tomaba como «salir» y no cancelaba.
- Banco: 69 pruebas, 0 fallas (mutación hecha con la pausa del dueño).

### 2026-11-12 · agendador-ia-3.0 · 🤖 El asistente (agendar por WhatsApp)
- Saludo «Soy el asistente de {negocio}» (sin «Mary»), una vez al día por cliente (`MEM.clientes[bid:tel].saludo`).
- Cupos con fechas pedidas (hoy/mañana/viernes/el 20…), siempre con link + lista de días.
- Agendar con listas de WhatsApp: `vps/asistente.js` (pasos cat → svc → mas → dia → hora → pro → nombre → correo → confirmar).
  Varios servicios en una cita (se suman). Si la lista no se puede mandar, va como texto con números.
- Servidor (`vps/gs/mary.gs`): ops `catalogo`, `dias`, `horas`, `crear` (abono = `depositAmountCOP` del dueño). `proximas` usa
  `settings.maryReminderMinutes` (panel). `cupos` hasta 14 días.
- Correo (`vps/gs/correo.gs`): invitación `.ics` (REQUEST al confirmar/reagendar con el mismo UID y SEQUENCE; CANCEL al cancelar,
  también si cancela el cliente: se envuelve `ACTIONS.cancelAppointment`). Campos nuevos en la cita: `icsSeq`, `icsCancelada`.
- Panel (`admin.js`): «Recordatorio al cliente por WhatsApp» (0/30/60/120/180/1440 min) → `maryReminderMinutes`.
- Aprende nombre, correo y combos (`combos`) → «¿Lo de siempre?».
- Audios: responde que por ahora no los escucha.
- Banco: 55 pruebas, 0 fallas (prueba de mutación hecha con el saludo).

### 2026-11-12 · agendador-ia-2.9 · ✅ Mary responde por WAHA
- Tu 318 quedó vinculado como «El Barba» (`elbarba`) en `waha-agendador` (código de 8 letras). Primera prueba: Mary mandó el link para agendar.
- Arreglo: el aviso de conexión de WAHA creaba un negocio falso «default». Ahora se ignora si no es un negocio registrado
  ni pedido desde el panel. `actualizar.sh` borra el que quedó. Escenario nuevo (19 escenarios, 37 pruebas).

### 2026-11-12 · agendador-ia-2.8
- Regla N.º 1 «Epic no se toca: solo copiar, jamás modificar» reforzada en `CLAUDE.md`, `vps/LEEME.txt` y aquí.
- Banco nuevo `vps/banco/reglas.js`: revisa todos los scripts y falla si alguno actúa sobre un contenedor ajeno. `actualizar.sh` no instala si falla.
  (Comprobado: detecta la línea que causó el incidente.)
- `configurar-waha.sh`: solo avisa, nunca toca contenedores ajenos.
- `LEEME-REGLA-UNIVERSAL.txt` (raíz y `vps/`, viaja en el zip al VPS): «no se puede modificar ningún contenedor fuera del agendador, solo copiar».

### 2026-11-12 · ⚠️ Incidente con Epic (error de Claude)
- `configurar-waha.sh` (2.6/2.7) sacó `epic-waha` de la red del agendador «para deshacer» lo de la 2.2. Eso **tocó un contenedor de Epic**
  y coincidió con el aviso «se desconectó WAHA de la tienda». Rompe la regla universal: **ni para deshacer se toca otro proyecto**.
- Corregido en el código (va en la 2.8): el script ya solo avisa, nunca toca contenedores ajenos. Ya no se repite (epic-waha ya no está en la red).

### 2026-11-12 · agendador-ia-2.7
- **Banco de escenarios** al estilo de Epic (`vps/banco/escenarios.js`, 18 casos).
  - Cubre: WAHA y Evolution, número oculto @lid, modos, sesión no registrada, duplicados, cita confirmada, no repetir, dueño escribe, eco, agenda suspendida, Google sin cupo, foto del pago, grupos y estados.
  - Se comprobó que detecta fallas rompiendo una regla a propósito.
- **Banco de la página** (`vps/banco/web.js`). El cartero no sube la página si no pasa.
- El código de Mary ahora se guarda en `vps/` de este repo. Antes solo existía en zips.
- **Graphify** instalado: `graphify-out/` con el mapa del código (763 nodos), y la skill del proyecto en `.claude/`.
- Se creó esta bitácora.

### 2026-11-12 · agendador-ia-2.6
- **Regla universal** escrita en `CLAUDE.md` y `LEEME.txt`.
- **WAHA propio** (`waha-agendador`). `configurar-waha.sh`:
  - deja de usar el `epic-waha` y lo saca de la red del agendador, sin reiniciarlo (eso deshace un error de la 2.2);
  - vincula el WhatsApp del negocio con un código de 8 letras.
- Mary anota en `/registro` por qué se calla.
- Mary busca el número real cuando WhatsApp lo oculta (@lid).

### 2026-11-10 · Mudanza del servidor de Google
- El servidor (Apps Script) pasó de alex88ruizc a **tuagenda.servidor@gmail.com**, que tiene su propio cupo, con `mudar-google.sh`.
- `config.js` ahora apunta a la nueva `/exec`.
- Se borraron los activadores viejos. El proyecto viejo queda de respaldo.

### 2026-11-07 → 11-10 · agendador-ia 2.0 a 2.5 y página 07a a 07n
- **2.5:** Mary gasta mucho menos cupo de Google.
- **2.4:** arreglo de «Project settings not found».
- **2.3:** arreglo de archivos duplicados .gs/.js.
- **2.2:** soporte para WAHA.
- **2.1:** arreglo de «Conflicting files».
- **2.0:** se creó `mudar-google.sh`.
- **Página:**
  - landing premium de venta;
  - login con Google en todas partes;
  - cupos libres en el panel;
  - APK/PWA;
  - se quitaron MacroDroid y Meta y solo queda «WhatsApp con Mary»;
  - correos premium;
  - arreglo al guardar el perfil (07n).

### Antes · agendador-ia 1.1 a 1.9
- **1.9:** `/apk`.
- **1.8:** silencios de 15 min.
- **1.7:** se borra la conexión si no se vincula en 15 min.
- **1.6:** correos sin «����».
- **1.5:** conectar WhatsApp desde el panel.
- **1.4:** el cartero sube APK, sw.js y assetlinks.
- **1.3:** se sube cualquier `.css`.
- **1.2:** puerto 3070.
- **1.1:** 13 arreglos de una revisión independiente.
