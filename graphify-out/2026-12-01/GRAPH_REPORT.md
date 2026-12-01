# Graph Report - agendador  (2026-12-01)

## Corpus Check
- 39 files · ~217,018 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 7, .css 5, .otf 4)
- WARNING: 20 of 72 files seen (28%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1297 nodes · 3781 edges · 62 communities (54 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 182 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32272c77`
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
- renderSettings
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
- openQuick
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
- showTicket
- tarea-clasp
- oido-agendador
- ia.js
- renderBiz
- push.js
- soporte.js
- tarea-banco
- iaFalsa
- landingExtras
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
- `openPlatformNews()` --calls--> `esc()`  [EXTRACTED]
  admin.js → common.js
- `activeStories()` --calls--> `toMillis()`  [EXTRACTED]
  admin.js → common.js
- `clientHistory()` --calls--> `toMillis()`  [EXTRACTED]
  admin.js → common.js
- `isBusy()` --calls--> `toMillis()`  [EXTRACTED]
  admin.js → common.js

## Import Cycles
- None detected.

## Communities (62 total, 8 thin omitted)

### Community 0 - "principal.js"
Cohesion: 0.04
Nodes (57): AGRUPA, alMensaje(), anonimizar(), atendidos, AUDIENCIA, avisados, _banco, BOT (+49 more)

### Community 1 - "toMillis"
Cohesion: 0.23
Nodes (14): newsUnread(), openPlatformNews(), renderBell(), startNews(), canChange(), toMillis(), hideOrder(), render() (+6 more)

### Community 2 - "renderHome"
Cohesion: 0.09
Nodes (36): accesosDe(), accesosHtml(), accPermitidos(), actStats(), bogDay(), bogHour(), buildRecs(), estadoCupos() (+28 more)

### Community 3 - "admin.js"
Cohesion: 0.03
Nodes (73): A, ACC_CORTO, ACC_DEF, ACT, ACTIVE, ALL_TABS, ayudaHtml(), ayudaUrl() (+65 more)

### Community 4 - "common.js"
Cohesion: 0.04
Nodes (61): pmProblem(), renderPM(), app, APP_VERSION, auth, BENEFITS_VIEJOS, BID, BIZ_TYPES (+53 more)

### Community 5 - "openStoryViewer"
Cohesion: 0.26
Nodes (12): openStoryViewer(), draw(), go(), tick(), renderStories(), seen(), brandRow(), dialog() (+4 more)

### Community 6 - "escenarios.js"
Cohesion: 0.09
Nodes (24): assert, audio(), CATALOGO, CONFIRMADA, delNegocio(), DIR, DOS, filas() (+16 more)

### Community 7 - "bpath"
Cohesion: 0.13
Nodes (50): aptAction(), bloqueo(), botCfg(), botGuardar(), brPreview(), clientHistory(), closeM(), connectWhatsApp() (+42 more)

### Community 8 - "openAptModal"
Cohesion: 0.16
Nodes (14): abrirCupos(), loadModalLocks(), loadQLocks(), onErr(), openAptModal(), refCap(), refLevels(), refLink() (+6 more)

### Community 9 - "cartero.py"
Cohesion: 0.09
Nodes (40): atender(), auditoria(), puertos(), bajar(), banco_web(), casos_subir(), cmd_epicmd(), cmd_ia() (+32 more)

### Community 10 - "mary.gs"
Cohesion: 0.07
Nodes (69): MARY_SIEMPRE, maryAgenda(), maryAsistencia_(), maryAvisada_(), maryAvisos_(), maryAvisosCfg_(), maryAvisoWa_(), maryBotCfg_() (+61 more)

### Community 11 - "app.js"
Cohesion: 0.07
Nodes (65): citasCliente(), citasDeClientes(), citasHtml(), k10(), renderQDays(), APP, BIZ_ID, bookingStaff() (+57 more)

### Community 12 - "atenderMensaje"
Cohesion: 0.18
Nodes (32): anotar(), apagarGlobal(), ASIS, atenderMensaje(), atiende(), bajarMediaWaha(), botAlDia(), botDe() (+24 more)

### Community 13 - "drawImage"
Cohesion: 0.19
Nodes (16): activeStories(), drawImage(), drawOwnStory(), drawRich(), drawStory(), fitText(), hexRgba(), loadImg() (+8 more)

### Community 14 - "estado.js"
Cohesion: 0.20
Nodes (16): color(), DCORTO, DIAS, fechaLarga(), FUENTES, inicial(), linkCorto(), lum() (+8 more)

### Community 15 - "cuposLocal.js"
Cohesion: 0.18
Nodes (21): crear(), contexto(), cupos(), datos(), dias(), guia(), horas(), DIAS (+13 more)

### Community 16 - "renderSettings"
Cohesion: 0.24
Nodes (10): palabraEquipo(), readPM(), renderSettings(), saveSettings(), tgPorQue(), trialDays(), ventanaAdmin(), fastSave() (+2 more)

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
Nodes (13): closeWizard(), drawWizard(), imgToDataUrl(), leerDuracion(), openWizard(), panelPrefs(), renderAppearance(), renderPanelOrder() (+5 more)

### Community 24 - "handleAct"
Cohesion: 0.13
Nodes (25): copyText(), planOfBiz(), uiPrompt(), addMonths(), adminUrl(), daysLeft(), deleteBusiness(), dm() (+17 more)

### Community 25 - "esc"
Cohesion: 0.12
Nodes (38): aptCard(), planPrice(), quienBloq(), recEstado(), recLinea(), recResumen(), renderAgenda(), renderCupos() (+30 more)

### Community 26 - "options"
Cohesion: 0.33
Nodes (9): logging, logging, driver, options, logging, max-file, max-size, logging (+1 more)

### Community 27 - "waha-agendador"
Cohesion: 0.25
Nodes (8): waha-agendador, container_name, image, mem_limit, networks, ports, restart, volumes

### Community 28 - "openQuick"
Cohesion: 0.43
Nodes (8): lookupPhone(), openQuick(), qMinutes(), qSlotsFor(), renderQSlots(), renderQStaff(), updQSave(), normalizePhone()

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
Cohesion: 0.18
Nodes (28): goTab(), isOwner(), isTrial(), linkOptOn(), lockCard(), lockedNow(), mwCuenta(), mwEsperar() (+20 more)

### Community 43 - "cerebro"
Cohesion: 0.21
Nodes (15): ahoraLocal(), avisarDueno(), casoAnotar(), casoNegocio(), cerebro(), contextoCerebro(), crearCL(), ddmm() (+7 more)

### Community 44 - "log"
Cohesion: 0.32
Nodes (15): arrancarRelojes(), botFresco(), cada(), entregarAvisos(), gas(), leer(), llavesPush(), log() (+7 more)

### Community 45 - "showTicket"
Cohesion: 0.13
Nodes (21): afterGoogle(), connectTg(), googleBloqueado(), loadProfile(), openAccount(), openAuth(), openConsent(), presence() (+13 more)

### Community 46 - "tarea-clasp"
Cohesion: 0.29
Nodes (7): tarea-clasp, cpus, image, mem_limit, networks, profiles, working_dir

### Community 47 - "oido-agendador"
Cohesion: 0.15
Nodes (13): HILOS, IDIOMA, MODELO, build, container_name, cpus, environment, image (+5 more)

### Community 48 - "ia.js"
Cohesion: 0.24
Nodes (12): @anthropic-ai/sdk, ACCIONES, contextoCliente(), contextoNegocio(), cop(), crear(), pensar(), DIAS (+4 more)

### Community 49 - "renderBiz"
Cohesion: 0.22
Nodes (14): apInitials(), applyPanelBrand(), darkenIfLight(), renderApPreview(), renderBiz(), applyBrandColors(), darken(), headerBgCss() (+6 more)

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
Cohesion: 0.15
Nodes (19): fabClave(), fabEstado(), guiaFab(), guideCard(), guideDone(), guideProgress(), guideSteps(), hayBot() (+11 more)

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
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `esc` to `toMillis`, `renderHome`, `admin.js`, `common.js`, `openStoryViewer`, `bpath`, `openAptModal`, `switchTab`, `app.js`, `drawImage`, `showTicket`, `renderSettings`, `renderBiz`, `openWizard`, `guideSteps`, `handleAct`, `openQuick`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `crear()` (e.g. with `asistente.js` and `catalogo()`) actually correct?**
  _`crear()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545`, `RFC-8291`, `RFC-8292` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `principal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03728813559322034 - nodes in this community are weakly interconnected._
- **Why does `@resvg/resvg-js` connect `package.json` to `pruebas.js`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Should `renderHome` be split into smaller, more focused modules?**
  _Cohesion score 0.09206349206349207 - nodes in this community are weakly interconnected._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03212576896787423 - nodes in this community are weakly interconnected._