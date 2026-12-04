# Graph Report - agendador  (2026-12-03)

## Corpus Check
- 39 files · ~222,893 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 7, .css 5, .otf 4)
- WARNING: 20 of 72 files seen (28%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1316 nodes · 3824 edges · 61 communities (54 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 183 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d577b75c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- principal.js
- openStore
- renderHome
- admin.js
- common.js
- newStory
- escenarios.js
- bpath
- doHold
- cartero.py
- mary.gs
- app.js
- atenderMensaje
- openQuick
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
- openModal
- cop
- options
- waha-agendador
- bpath
- correo.js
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
- log
- log
- reglas.js
- tarea-clasp
- oido-agendador
- ia.js
- iaFalsa
- push.js
- soporte.js
- tarea-banco
- atenderPedidoWa
- anotar
- guideSteps
- atenderSoporte
- render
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
- `iaFalsa()` --calls--> `r()`  [EXTRACTED]
  vps/banco/escenarios.js → vps/guia.js
- `main()` --calls--> `crear()`  [EXTRACTED]
  vps/banco/examen.js → vps/ia.js
- `iaCli()` --calls--> `crear()`  [EXTRACTED]
  vps/principal.js → vps/ia.js
- `daysLeft()` --calls--> `bogNow()`  [EXTRACTED]
  super.js → common.js

## Import Cycles
- None detected.

## Communities (61 total, 7 thin omitted)

### Community 0 - "principal.js"
Cohesion: 0.04
Nodes (66): AGRUPA, alEventoConexion(), alMensaje(), anonimizar(), atendidos, AUDIENCIA, avisados, BOT (+58 more)

### Community 1 - "openStore"
Cohesion: 0.14
Nodes (26): openConsent(), presence(), showPay(), closeModal(), hideModal(), openModal(), addMonths(), adminUrl() (+18 more)

### Community 2 - "renderHome"
Cohesion: 0.13
Nodes (25): accesosDe(), accesosHtml(), accPermitidos(), activeStories(), actStats(), bogDay(), bogHour(), buildRecs() (+17 more)

### Community 3 - "admin.js"
Cohesion: 0.03
Nodes (78): A, ACC_CORTO, ACC_DEF, ACT, ACTIVE, ALL_TABS, ayudaHtml(), ayudaUrl() (+70 more)

### Community 4 - "common.js"
Cohesion: 0.04
Nodes (67): pmProblem(), app, APP_VERSION, auth, BENEFITS_VIEJOS, BID, BIZ_TYPES, BOT_GLOBAL (+59 more)

### Community 5 - "newStory"
Cohesion: 0.16
Nodes (21): apInitials(), darkenIfLight(), drawImage(), drawOwnStory(), drawRich(), drawStory(), fitText(), hexRgba() (+13 more)

### Community 6 - "escenarios.js"
Cohesion: 0.08
Nodes (26): assert, audio(), CATALOGO, CONFIRMADA, delNegocio(), DIR, DOS, evoMsg() (+18 more)

### Community 7 - "bpath"
Cohesion: 0.15
Nodes (40): aptAction(), bloqueo(), closeM(), connectWhatsApp(), goStep(), loadFB(), manageStory(), openBreak() (+32 more)

### Community 8 - "doHold"
Cohesion: 0.21
Nodes (19): h12s(), hoursSummary(), renderClosed(), bookingStaff(), boot(), doHold(), expectedDeposit(), onErr() (+11 more)

### Community 9 - "cartero.py"
Cohesion: 0.09
Nodes (48): atender(), auditoria(), puertos(), bajar(), banco_web(), casos_subir(), cmd_epicmd(), cmd_ia() (+40 more)

### Community 10 - "mary.gs"
Cohesion: 0.07
Nodes (69): MARY_SIEMPRE, maryAgenda(), maryAsistencia_(), maryAvisada_(), maryAvisos_(), maryAvisosCfg_(), maryAvisoWa_(), maryBotCfg_() (+61 more)

### Community 11 - "app.js"
Cohesion: 0.07
Nodes (44): afterGoogle(), APP, BIZ_ID, busyUntilLabel(), checkPhone(), CITA_LINK, connectTg(), COUNTRIES (+36 more)

### Community 12 - "atenderMensaje"
Cohesion: 0.20
Nodes (26): anotar(), ASIS, atenderMensaje(), avisoNoVa(), bajarMediaWaha(), botFresco(), debeResponder(), entregarAvisos() (+18 more)

### Community 13 - "openQuick"
Cohesion: 0.18
Nodes (18): freeNowStaff(), isBusy(), isServing(), loadQLocks(), lookupPhone(), meStaff(), myStaff(), openQuick() (+10 more)

### Community 14 - "estado.js"
Cohesion: 0.20
Nodes (16): color(), DCORTO, DIAS, fechaLarga(), FUENTES, inicial(), linkCorto(), lum() (+8 more)

### Community 15 - "cuposLocal.js"
Cohesion: 0.18
Nodes (21): crear(), contexto(), cupos(), datos(), dias(), guia(), horas(), DIAS (+13 more)

### Community 16 - "bogNow"
Cohesion: 0.14
Nodes (30): citasHtml(), estadoCupos(), rangoRep(), renderQDays(), reporteHtml(), dayBookable(), dayGrid(), dayRatio() (+22 more)

### Community 17 - "environment"
Cohesion: 0.17
Nodes (12): environment, EVO_URL, PUBLICO, PUERTO, TZ, WAHA_API_KEY, WAHA_BASE_URL, WAHA_DASHBOARD_ENABLED (+4 more)

### Community 18 - "textos.js"
Cohesion: 0.06
Nodes (84): ACUSES, conNumeros(), corto(), crear(), agendar(), apartar(), aprender(), cancelarCita() (+76 more)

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
Cohesion: 0.27
Nodes (11): closeWizard(), drawWizard(), imgToDataUrl(), leerDuracion(), openWizard(), wizChange(), wizClick(), wizInput() (+3 more)

### Community 24 - "openModal"
Cohesion: 0.26
Nodes (12): openStoryViewer(), draw(), go(), tick(), renderStories(), seen(), brandRow(), dialog() (+4 more)

### Community 25 - "cop"
Cohesion: 0.12
Nodes (43): aptCard(), brPreview(), custName(), freeSlotsFor(), hoyListaHtml(), loadLost(), pesos(), pintarReporte() (+35 more)

### Community 26 - "options"
Cohesion: 0.33
Nodes (9): logging, logging, driver, options, logging, max-file, max-size, logging (+1 more)

### Community 27 - "waha-agendador"
Cohesion: 0.25
Nodes (8): waha-agendador, container_name, image, mem_limit, networks, ports, restart, volumes

### Community 28 - "bpath"
Cohesion: 0.11
Nodes (28): abrirCupos(), cargarReporte(), citasDeClientes(), clientHistory(), deleteClient(), geoSkipKey(), loadModalLocks(), loadUsers() (+20 more)

### Community 29 - "correo.js"
Cohesion: 0.32
Nodes (5): fs, leerPago(), montos(), pagador(), path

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
Nodes (21): btn(), C, celular(), corto(), datosGuia(), DCORTO, DLARGO, dow() (+13 more)

### Community 39 - "web.js"
Cohesion: 0.14
Nodes (10): archivos, avisos, DEL_SITIO, fallas, fs, os, path, { spawnSync } (+2 more)

### Community 40 - "pruebas.js"
Cohesion: 0.12
Nodes (8): assert, baseFalsa(), fsVal(), GS_MARY, INFO, SEMANA, test, _banco

### Community 41 - "examen.js"
Cohesion: 0.24
Nodes (10): calificar(), CASOS, DIAS, fechaEsperada(), fs, hoyF(), main(), mas() (+2 more)

### Community 42 - "switchTab"
Cohesion: 0.17
Nodes (27): applyPanelBrand(), goTab(), isOwner(), isTrial(), linkOptOn(), lockCard(), myPlan(), panelPrefs() (+19 more)

### Community 43 - "log"
Cohesion: 0.19
Nodes (17): avisarDueno(), cada(), cerebro(), contextoCerebro(), crearCL(), ddmm(), fotoEsPago(), iaCli() (+9 more)

### Community 44 - "log"
Cohesion: 0.21
Nodes (24): ahoraLocal(), apagarGlobal(), armarEstado(), arrancarRelojes(), atiende(), audienciaDe(), botAlDia(), botDe() (+16 more)

### Community 45 - "reglas.js"
Cohesion: 0.18
Nodes (7): assert, fs, NUESTROS, path, RAIZ, scripts, test

### Community 46 - "tarea-clasp"
Cohesion: 0.29
Nodes (7): tarea-clasp, cpus, image, mem_limit, networks, profiles, working_dir

### Community 47 - "oido-agendador"
Cohesion: 0.15
Nodes (13): HILOS, IDIOMA, MODELO, build, container_name, cpus, environment, image (+5 more)

### Community 48 - "ia.js"
Cohesion: 0.23
Nodes (13): ACCIONES, contextoCliente(), contextoNegocio(), cop(), crear(), clasificarFoto(), pensar(), DIAS (+5 more)

### Community 49 - "iaFalsa"
Cohesion: 0.40
Nodes (6): iaFalsa(), masDias(), mundoCerebro(), mundoFoto(), mundoIA(), mundoNuevo()

### Community 50 - "push.js"
Cohesion: 0.22
Nodes (12): RFC-8291, RFC-8292, b64(), cifrar(), crypto, de64(), enviar(), firma() (+4 more)

### Community 51 - "soporte.js"
Cohesion: 0.33
Nodes (7): menu(), normal(), ORDEN, responder(), tema(), TEMAS, tiendaEnTexto()

### Community 52 - "tarea-banco"
Cohesion: 0.33
Nodes (6): tarea-banco, cpus, image, mem_limit, network_mode, profiles

### Community 55 - "atenderPedidoWa"
Cohesion: 0.40
Nodes (15): asegurarInstancia(), atenderPedidoWa(), estadoInstancia(), evo(), guardarNegocio(), limpiarSinVincular(), motorBid(), numeroInstancia() (+7 more)

### Community 57 - "anotar"
Cohesion: 0.31
Nodes (10): aLaPagina(), aQuienes(), enviarEstado(), esperar(), estadosQueTocan(), guardarImg(), publicarEstado(), publicarGuia() (+2 more)

### Community 58 - "guideSteps"
Cohesion: 0.15
Nodes (19): fabClave(), fabEstado(), guiaFab(), guideCard(), guideDone(), guideProgress(), guideSteps(), hayBot() (+11 more)

### Community 60 - "atenderSoporte"
Cohesion: 0.27
Nodes (10): atenderSoporte(), botDesdeBase(), botNormal(), botOffAlDia(), deFs(), memSoporte(), soporteCfg(), soporteGente() (+2 more)

### Community 63 - "render"
Cohesion: 0.29
Nodes (11): citasVivas(), toMillis(), hideOrder(), render(), renderMonth(), renderNewsAdmin(), renderOrders(), renderPayments() (+3 more)

### Community 66 - "package.json"
Cohesion: 0.11
Nodes (22): @anthropic-ai/sdk, imapflow, mailparser, @resvg/resvg-js, revisarBuzon(), letras(), png(), dependencies (+14 more)

## Knowledge Gaps
- **3 isolated node(s):** `RFC-5545`, `RFC-8291`, `RFC-8292`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 366 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `cop` to `openStore`, `renderHome`, `admin.js`, `common.js`, `newStory`, `bpath`, `doHold`, `switchTab`, `app.js`, `openQuick`, `bogNow`, `openModal`, `guideSteps`, `bpath`, `render`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `crear()` (e.g. with `asistente.js` and `catalogo()`) actually correct?**
  _`crear()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545`, `RFC-8291`, `RFC-8292` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `principal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03580562659846547 - nodes in this community are weakly interconnected._
- **Why does `@resvg/resvg-js` connect `package.json` to `pruebas.js`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Should `openStore` be split into smaller, more focused modules?**
  _Cohesion score 0.13538461538461538 - nodes in this community are weakly interconnected._
- **Should `renderHome` be split into smaller, more focused modules?**
  _Cohesion score 0.13 - nodes in this community are weakly interconnected._