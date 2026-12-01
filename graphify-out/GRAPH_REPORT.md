# Graph Report - agendador  (2026-12-01)

## Corpus Check
- 39 files · ~217,617 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 7, .css 5, .otf 4)
- WARNING: 20 of 72 files seen (28%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1299 nodes · 3792 edges · 61 communities (54 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 182 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `13df05e2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- principal.js
- toMillis
- renderHome
- admin.js
- common.js
- openStoryViewer
- escenarios.js
- bpath
- openAptModal
- cartero.py
- mary.gs
- app.js
- atenderMensaje
- drawImage
- estado.js
- cuposLocal.js
- bogNow
- environment
- textos.js
- agendador-ia
- postgres-agendador
- services
- evolution-agendador
- openWizard
- handleAct
- esc
- options
- waha-agendador
- renderStaffTab
- reglas.js
- actualizar-google.sh script
- correo.gs
- instalar.sh script
- guia.js
- configurar-waha.sh
- mudar-google.sh
- conectar.sh
- web.js
- pruebas.js
- examen.js
- switchTab
- cerebro
- log
- renderWaBot
- tarea-clasp
- oido-agendador
- ia.js
- config.js
- push.js
- soporte.js
- tarea-banco
- iaFalsa
- atenderPedidoWa
- guideSteps
- anotar
- atenderSoporte
- como-vps.sh
- package.json

## God Nodes (most connected - your core abstractions)
1. `esc()` - 94 edges
2. `toast()` - 58 edges
3. `bpath()` - 54 edges
4. `bogNow()` - 53 edges
5. `crear()` - 42 edges
6. `renderHome()` - 39 edges
7. `cop()` - 38 edges
8. `hora12()` - 38 edges
9. `toMillis()` - 36 edges
10. `maryAgenda()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `llega()` --calls--> `deWaha()`  [EXTRACTED]
  vps/banco/escenarios.js → vps/principal.js
- `newsUnread()` --calls--> `toMillis()`  [EXTRACTED]
  admin.js → common.js
- `openPlatformNews()` --calls--> `esc()`  [EXTRACTED]
  admin.js → common.js
- `openPlatformNews()` --calls--> `toMillis()`  [EXTRACTED]
  admin.js → common.js
- `startNews()` --calls--> `toMillis()`  [EXTRACTED]
  admin.js → common.js

## Import Cycles
- None detected.

## Communities (61 total, 7 thin omitted)

### Community 0 - "principal.js"
Cohesion: 0.04
Nodes (57): AGRUPA, alMensaje(), anonimizar(), atendidos, AUDIENCIA, avisados, _banco, BOT (+49 more)

### Community 1 - "toMillis"
Cohesion: 0.33
Nodes (10): toMillis(), hideOrder(), render(), renderMonth(), renderNewsAdmin(), renderOrders(), renderPayments(), renderTodo() (+2 more)

### Community 2 - "renderHome"
Cohesion: 0.13
Nodes (23): accesosDe(), accesosHtml(), accPermitidos(), activeStories(), actStats(), bogDay(), bogHour(), buildRecs() (+15 more)

### Community 3 - "admin.js"
Cohesion: 0.03
Nodes (74): A, ACC_CORTO, ACC_DEF, ACT, ACTIVE, ALL_TABS, ayudaHtml(), ayudaUrl() (+66 more)

### Community 4 - "common.js"
Cohesion: 0.04
Nodes (63): pmProblem(), renderPM(), ventana(), app, APP_VERSION, auth, BENEFITS_VIEJOS, BID (+55 more)

### Community 5 - "openStoryViewer"
Cohesion: 0.26
Nodes (12): openStoryViewer(), draw(), go(), tick(), renderStories(), seen(), brandRow(), dialog() (+4 more)

### Community 6 - "escenarios.js"
Cohesion: 0.09
Nodes (24): assert, audio(), CATALOGO, CONFIRMADA, delNegocio(), DIR, DOS, filas() (+16 more)

### Community 7 - "bpath"
Cohesion: 0.14
Nodes (46): aptAction(), bloqueo(), clientHistory(), closeM(), connectWhatsApp(), deleteClient(), geoSkipKey(), goStep() (+38 more)

### Community 8 - "openAptModal"
Cohesion: 0.60
Nodes (5): loadModalLocks(), openAptModal(), renderExtras(), renderModalSlots(), staffOptions()

### Community 9 - "cartero.py"
Cohesion: 0.09
Nodes (42): atender(), auditoria(), puertos(), bajar(), banco_web(), casos_subir(), cmd_epicmd(), cmd_ia() (+34 more)

### Community 10 - "mary.gs"
Cohesion: 0.07
Nodes (69): MARY_SIEMPRE, maryAgenda(), maryAsistencia_(), maryAvisada_(), maryAvisos_(), maryAvisosCfg_(), maryAvisoWa_(), maryBotCfg_() (+61 more)

### Community 11 - "app.js"
Cohesion: 0.06
Nodes (61): afterGoogle(), APP, BIZ_ID, bookingStaff(), boot(), busyUntilLabel(), checkPhone(), CITA_LINK (+53 more)

### Community 12 - "atenderMensaje"
Cohesion: 0.18
Nodes (32): anotar(), apagarGlobal(), ASIS, atenderMensaje(), atiende(), bajarMediaWaha(), botAlDia(), botDe() (+24 more)

### Community 13 - "drawImage"
Cohesion: 0.15
Nodes (23): apInitials(), darkenIfLight(), drawImage(), drawOwnStory(), drawRich(), drawStory(), fitText(), freeSlotsFor() (+15 more)

### Community 14 - "estado.js"
Cohesion: 0.20
Nodes (16): color(), DCORTO, DIAS, fechaLarga(), FUENTES, inicial(), linkCorto(), lum() (+8 more)

### Community 15 - "cuposLocal.js"
Cohesion: 0.18
Nodes (21): crear(), contexto(), cupos(), datos(), dias(), guia(), horas(), DIAS (+13 more)

### Community 16 - "bogNow"
Cohesion: 0.17
Nodes (28): citasHtml(), estadoCupos(), renderQDays(), dayBookable(), dayGrid(), dayRatio(), firstOpenDay(), freeFrom() (+20 more)

### Community 17 - "environment"
Cohesion: 0.17
Nodes (12): environment, EVO_URL, PUBLICO, PUERTO, TZ, WAHA_API_KEY, WAHA_BASE_URL, WAHA_DASHBOARD_ENABLED (+4 more)

### Community 18 - "textos.js"
Cohesion: 0.06
Nodes (86): ACUSES, conNumeros(), corto(), crear(), agendar(), apartar(), aprender(), cancelarCita() (+78 more)

### Community 19 - "agendador-ia"
Cohesion: 0.18
Nodes (11): build, container_name, cpus, depends_on, env_file, mem_limit, networks, ports (+3 more)

### Community 20 - "postgres-agendador"
Cohesion: 0.18
Nodes (11): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, container_name, environment, image, mem_limit, networks (+3 more)

### Community 21 - "services"
Cohesion: 0.18
Nodes (10): name, name, networks, agenda, services, volumes, evo_instancias, oido_modelos (+2 more)

### Community 22 - "evolution-agendador"
Cohesion: 0.20
Nodes (10): container_name, depends_on, env_file, image, mem_limit, networks, ports, restart (+2 more)

### Community 23 - "openWizard"
Cohesion: 0.22
Nodes (13): closeWizard(), drawWizard(), imgToDataUrl(), leerDuracion(), openWizard(), renderAppearance(), renderPanelOrder(), wizChange() (+5 more)

### Community 24 - "handleAct"
Cohesion: 0.14
Nodes (26): openConsent(), presence(), showPay(), closeModal(), hideModal(), openModal(), addMonths(), adminUrl() (+18 more)

### Community 25 - "esc"
Cohesion: 0.13
Nodes (39): aptCard(), brPreview(), custName(), hoyListaHtml(), loadLost(), planPrice(), quienBloq(), recResumen() (+31 more)

### Community 26 - "options"
Cohesion: 0.33
Nodes (9): logging, logging, driver, options, logging, max-file, max-size, logging (+1 more)

### Community 27 - "waha-agendador"
Cohesion: 0.25
Nodes (8): waha-agendador, container_name, image, mem_limit, networks, ports, restart, volumes

### Community 28 - "renderStaffTab"
Cohesion: 0.17
Nodes (16): freeNowStaff(), h12s(), hoursSummary(), isBusy(), isServing(), meStaff(), myStaff(), qMinutes() (+8 more)

### Community 29 - "reglas.js"
Cohesion: 0.18
Nodes (7): assert, fs, NUESTROS, path, RAIZ, scripts, test

### Community 30 - "actualizar-google.sh script"
Cohesion: 0.47
Nodes (4): C(), actualizar-google.sh script, actualizar.sh script, volver()

### Community 31 - "correo.gs"
Cohesion: 0.39
Nodes (8): RFC-5545, correoEntidades_(), correoEnviar_(), correoEstado_(), correoFrase_(), correoIcs_(), correoSinEmoji_(), emailClient()

### Community 32 - "instalar.sh script"
Cohesion: 0.33
Nodes (3): instalar-cartero.sh script, instalar-google.sh script, instalar.sh script

### Community 33 - "guia.js"
Cohesion: 0.13
Nodes (22): btn(), C, celular(), corto(), datosGuia(), DCORTO, DLARGO, dow() (+14 more)

### Community 39 - "web.js"
Cohesion: 0.14
Nodes (10): archivos, avisos, DEL_SITIO, fallas, fs, os, path, { spawnSync } (+2 more)

### Community 40 - "pruebas.js"
Cohesion: 0.11
Nodes (13): assert, baseFalsa(), fsVal(), GS_MARY, INFO, SEMANA, test, fs (+5 more)

### Community 41 - "examen.js"
Cohesion: 0.24
Nodes (10): calificar(), CASOS, DIAS, fechaEsperada(), fs, hoyF(), main(), mas() (+2 more)

### Community 42 - "switchTab"
Cohesion: 0.10
Nodes (41): abrirCupos(), applyPanelBrand(), goTab(), isOwner(), isTrial(), linkOptOn(), loadQLocks(), lockCard() (+33 more)

### Community 43 - "cerebro"
Cohesion: 0.21
Nodes (15): ahoraLocal(), avisarDueno(), casoAnotar(), casoNegocio(), cerebro(), contextoCerebro(), crearCL(), ddmm() (+7 more)

### Community 44 - "log"
Cohesion: 0.32
Nodes (15): arrancarRelojes(), botFresco(), cada(), entregarAvisos(), gas(), leer(), llavesPush(), log() (+7 more)

### Community 45 - "renderWaBot"
Cohesion: 0.13
Nodes (21): botCfg(), botGuardar(), cargarReporte(), maryWaCard(), mwCuenta(), mwEsperar(), mwGuia(), mwPintar() (+13 more)

### Community 46 - "tarea-clasp"
Cohesion: 0.29
Nodes (7): tarea-clasp, cpus, image, mem_limit, networks, profiles, working_dir

### Community 47 - "oido-agendador"
Cohesion: 0.15
Nodes (13): HILOS, IDIOMA, MODELO, build, container_name, cpus, environment, image (+5 more)

### Community 48 - "ia.js"
Cohesion: 0.24
Nodes (12): @anthropic-ai/sdk, ACCIONES, contextoCliente(), contextoNegocio(), cop(), crear(), pensar(), DIAS (+4 more)

### Community 49 - "config.js"
Cohesion: 0.33
Nodes (5): API_URL, DEFAULT_BUSINESS_ID, firebaseConfig, META_APP_ID, META_CONFIG_ID

### Community 50 - "push.js"
Cohesion: 0.22
Nodes (12): RFC-8291, RFC-8292, b64(), cifrar(), crypto, de64(), enviar(), firma() (+4 more)

### Community 51 - "soporte.js"
Cohesion: 0.29
Nodes (9): BOTON(), menu(), normal(), ORDEN, responder(), tema(), TEMAS, textoBoton() (+1 more)

### Community 52 - "tarea-banco"
Cohesion: 0.33
Nodes (6): tarea-banco, cpus, image, mem_limit, network_mode, profiles

### Community 53 - "iaFalsa"
Cohesion: 0.50
Nodes (5): iaFalsa(), masDias(), mundoCerebro(), mundoIA(), mundoNuevo()

### Community 55 - "atenderPedidoWa"
Cohesion: 0.24
Nodes (20): alEventoConexion(), asegurarInstancia(), atenderPedidoWa(), audienciaDe(), contactosDe(), enviarEstado(), estadoInstancia(), evo() (+12 more)

### Community 56 - "guideSteps"
Cohesion: 0.22
Nodes (13): fabClave(), fabEstado(), guiaFab(), guideCard(), guideDone(), guideProgress(), guideSteps(), hayBot() (+5 more)

### Community 57 - "anotar"
Cohesion: 0.26
Nodes (12): aLaPagina(), aQuienes(), armarEstado(), esperar(), estadosQueTocan(), json(), leerCuerpo(), publicarEstado() (+4 more)

### Community 60 - "atenderSoporte"
Cohesion: 0.23
Nodes (12): atenderSoporte(), botDesdeBase(), botNormal(), botOffAlDia(), deFs(), memSoporte(), mudoPanel(), numeroWa() (+4 more)

### Community 66 - "package.json"
Cohesion: 0.11
Nodes (21): imapflow, mailparser, @resvg/resvg-js, revisarBuzon(), letras(), png(), dependencies, @anthropic-ai/sdk@1.8.0 (+13 more)

## Knowledge Gaps
- **3 isolated node(s):** `RFC-5545`, `RFC-8291`, `RFC-8292`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 358 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `esc` to `toMillis`, `renderHome`, `admin.js`, `common.js`, `openStoryViewer`, `bpath`, `openAptModal`, `switchTab`, `app.js`, `renderWaBot`, `drawImage`, `bogNow`, `openWizard`, `guideSteps`, `handleAct`, `renderStaffTab`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `crear()` (e.g. with `asistente.js` and `catalogo()`) actually correct?**
  _`crear()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545`, `RFC-8291`, `RFC-8292` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `principal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03728813559322034 - nodes in this community are weakly interconnected._
- **Why does `@resvg/resvg-js` connect `package.json` to `pruebas.js`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Should `renderHome` be split into smaller, more focused modules?**
  _Cohesion score 0.13043478260869565 - nodes in this community are weakly interconnected._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.030969030969030968 - nodes in this community are weakly interconnected._