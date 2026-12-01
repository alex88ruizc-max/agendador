# Graph Report - agendador  (2026-12-01)

## Corpus Check
- 39 files · ~219,050 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 7, .css 5, .otf 4)
- WARNING: 20 of 72 files seen (28%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1302 nodes · 3797 edges · 67 communities (59 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 182 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `22192916`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- principal.js
- openStore
- super.js
- admin.js
- common.js
- newStory
- escenarios.js
- bpath
- boot
- cartero.py
- mary.gs
- app.js
- atenderMensaje
- applyBrandColors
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
- renderHome
- cerebro
- log
- renderWaBot
- tarea-clasp
- oido-agendador
- ia.js
- updateGate
- push.js
- soporte.js
- tarea-banco
- iaFalsa
- dayBookable
- atenderPedidoWa
- fechaCorta
- anotar
- buildRecs
- hoyMas
- atenderSoporte
- landingExtras
- doHold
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
- `daysLeft()` --calls--> `bogNow()`  [EXTRACTED]
  super.js → common.js
- `planLine()` --calls--> `cop()`  [EXTRACTED]
  super.js → common.js
- `planLine()` --calls--> `fechaCorta()`  [EXTRACTED]
  super.js → common.js
- `planLine()` --calls--> `plansOf()`  [EXTRACTED]
  super.js → common.js

## Import Cycles
- None detected.

## Communities (67 total, 8 thin omitted)

### Community 0 - "principal.js"
Cohesion: 0.04
Nodes (60): AGRUPA, alMensaje(), anonimizar(), atendidos, AUDIENCIA, avisados, _banco, BOT (+52 more)

### Community 1 - "openStore"
Cohesion: 0.24
Nodes (15): adminUrl(), daysLeft(), dm(), initials(), logoOf(), msgFor(), openStore(), phoneOf() (+7 more)

### Community 2 - "super.js"
Cohesion: 0.07
Nodes (31): pmProblem(), renderPM(), BIZ_TYPES, db, isKeyMethod(), OFERTA_TXT, payAccountInput(), PLAN_FEATURES (+23 more)

### Community 3 - "admin.js"
Cohesion: 0.03
Nodes (81): A, ACC_CORTO, ACC_DEF, accesosDe(), accesosHtml(), accPermitidos(), ACT, ACTIVE (+73 more)

### Community 4 - "common.js"
Cohesion: 0.05
Nodes (40): app, APP_VERSION, auth, BENEFITS_VIEJOS, BID, BOT_GLOBAL, BRAND, businessFromUrl() (+32 more)

### Community 5 - "newStory"
Cohesion: 0.18
Nodes (18): activeStories(), drawImage(), drawOwnStory(), drawRich(), drawStory(), fitText(), hexRgba(), loadImg() (+10 more)

### Community 6 - "escenarios.js"
Cohesion: 0.08
Nodes (26): assert, audio(), CATALOGO, CONFIRMADA, delNegocio(), DIR, DOS, evoMsg() (+18 more)

### Community 7 - "bpath"
Cohesion: 0.14
Nodes (44): aptAction(), bloqueo(), clientHistory(), closeM(), connectWhatsApp(), deleteClient(), geoSkipKey(), loadUsers() (+36 more)

### Community 8 - "boot"
Cohesion: 0.29
Nodes (10): boot(), onErr(), renderAll(), renderCalendar(), selectDate(), shiftMonth(), showUnavailable(), subscribeAvail() (+2 more)

### Community 9 - "cartero.py"
Cohesion: 0.09
Nodes (43): atender(), auditoria(), puertos(), bajar(), banco_web(), casos_subir(), cmd_epicmd(), cmd_ia() (+35 more)

### Community 10 - "mary.gs"
Cohesion: 0.07
Nodes (69): MARY_SIEMPRE, maryAgenda(), maryAsistencia_(), maryAvisada_(), maryAvisos_(), maryAvisosCfg_(), maryAvisoWa_(), maryBotCfg_() (+61 more)

### Community 11 - "app.js"
Cohesion: 0.09
Nodes (31): APP, BIZ_ID, busyUntilLabel(), checkPhone(), CITA_LINK, COUNTRIES, country(), DEMO (+23 more)

### Community 12 - "atenderMensaje"
Cohesion: 0.26
Nodes (21): anotar(), ASIS, atenderMensaje(), bajarMediaWaha(), contar(), escribir(), escribirLista(), escuchar() (+13 more)

### Community 13 - "applyBrandColors"
Cohesion: 0.36
Nodes (9): apInitials(), darkenIfLight(), renderApPreview(), applyBrandColors(), darken(), headerBgCss(), hexRgb(), lum() (+1 more)

### Community 14 - "estado.js"
Cohesion: 0.18
Nodes (17): color(), DCORTO, DIAS, fechaLarga(), FUENTES, inicial(), linkCorto(), lum() (+9 more)

### Community 15 - "cuposLocal.js"
Cohesion: 0.18
Nodes (21): crear(), contexto(), cupos(), datos(), dias(), guia(), horas(), DIAS (+13 more)

### Community 16 - "bogNow"
Cohesion: 0.14
Nodes (26): abrirCupos(), actStats(), bogDay(), bogHour(), citasCliente(), citasDeClientes(), citasHtml(), estadoCupos() (+18 more)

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
Cohesion: 0.24
Nodes (12): closeWizard(), drawWizard(), imgToDataUrl(), leerDuracion(), openWizard(), renderAppearance(), renderPanelOrder(), wizChange() (+4 more)

### Community 24 - "openModal"
Cohesion: 0.18
Nodes (16): openConsent(), openResched(), openStoryViewer(), draw(), go(), tick(), renderStories(), seen() (+8 more)

### Community 25 - "cop"
Cohesion: 0.14
Nodes (39): aptCard(), brPreview(), canalCita(), canalTxt(), custName(), hoyListaHtml(), loadModalLocks(), lookupPhone() (+31 more)

### Community 26 - "options"
Cohesion: 0.33
Nodes (9): logging, logging, driver, options, logging, max-file, max-size, logging (+1 more)

### Community 27 - "waha-agendador"
Cohesion: 0.25
Nodes (8): waha-agendador, container_name, image, mem_limit, networks, ports, restart, volumes

### Community 28 - "openQuick"
Cohesion: 0.52
Nodes (7): loadQLocks(), openQuick(), qMinutes(), qSlotsFor(), renderQSlots(), renderQStaff(), updQSave()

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
Cohesion: 0.15
Nodes (17): btn(), C, celular(), corto(), DCORTO, DLARGO, fila(), MESES (+9 more)

### Community 39 - "web.js"
Cohesion: 0.14
Nodes (10): archivos, avisos, DEL_SITIO, fallas, fs, os, path, { spawnSync } (+2 more)

### Community 40 - "pruebas.js"
Cohesion: 0.11
Nodes (13): assert, baseFalsa(), fsVal(), GS_MARY, INFO, SEMANA, test, fs (+5 more)

### Community 41 - "examen.js"
Cohesion: 0.22
Nodes (11): calificar(), CASOS, DIAS, fechaEsperada(), fs, hoyF(), main(), mas() (+3 more)

### Community 42 - "renderHome"
Cohesion: 0.09
Nodes (53): applyPanelBrand(), firstName(), goTab(), guiaFab(), guideCard(), guideProgress(), isBusy(), isOwner() (+45 more)

### Community 43 - "cerebro"
Cohesion: 0.18
Nodes (18): ahoraLocal(), apagarGlobal(), avisarDueno(), botDe(), botFresco(), casoAnotar(), casoNegocio(), cerebro() (+10 more)

### Community 44 - "log"
Cohesion: 0.28
Nodes (21): arrancarRelojes(), atiende(), botAlDia(), cada(), entregarAvisos(), gas(), leer(), llavesPush() (+13 more)

### Community 45 - "renderWaBot"
Cohesion: 0.21
Nodes (13): botCfg(), botGuardar(), cargarReporte(), horaDe(), mwCuenta(), mwEsperar(), mwPintar(), pesos() (+5 more)

### Community 46 - "tarea-clasp"
Cohesion: 0.29
Nodes (7): tarea-clasp, cpus, image, mem_limit, networks, profiles, working_dir

### Community 47 - "oido-agendador"
Cohesion: 0.15
Nodes (13): HILOS, IDIOMA, MODELO, build, container_name, cpus, environment, image (+5 more)

### Community 48 - "ia.js"
Cohesion: 0.29
Nodes (10): ACCIONES, contextoCliente(), contextoNegocio(), cop(), pensar(), DIAS, fechaLarga(), HERRAMIENTA (+2 more)

### Community 49 - "updateGate"
Cohesion: 0.27
Nodes (11): afterGoogle(), googleBloqueado(), loadProfile(), openAccount(), openAuth(), renderNav(), routeOwner(), setAcctTab() (+3 more)

### Community 50 - "push.js"
Cohesion: 0.22
Nodes (12): RFC-8291, RFC-8292, b64(), cifrar(), crypto, de64(), enviar(), firma() (+4 more)

### Community 51 - "soporte.js"
Cohesion: 0.33
Nodes (8): menu(), normal(), ORDEN, responder(), tema(), TEMAS, textoBoton(), tiendaEnTexto()

### Community 52 - "tarea-banco"
Cohesion: 0.33
Nodes (6): tarea-banco, cpus, image, mem_limit, network_mode, profiles

### Community 53 - "iaFalsa"
Cohesion: 0.50
Nodes (5): iaFalsa(), masDias(), mundoCerebro(), mundoIA(), mundoNuevo()

### Community 54 - "dayBookable"
Cohesion: 0.19
Nodes (21): dayBookable(), dayGrid(), dayRatio(), firstOpenDay(), freeFrom(), hoursOfStaff(), isClosed(), maxDate() (+13 more)

### Community 55 - "atenderPedidoWa"
Cohesion: 0.24
Nodes (20): alEventoConexion(), asegurarInstancia(), atenderPedidoWa(), audienciaDe(), contactosDe(), enviarEstado(), estadoInstancia(), evo() (+12 more)

### Community 56 - "fechaCorta"
Cohesion: 0.18
Nodes (13): freeSlotsFor(), h12s(), hoursSummary(), readPM(), renderClosed(), renderSettings(), saveSettings(), tgPorQue() (+5 more)

### Community 57 - "anotar"
Cohesion: 0.26
Nodes (12): aLaPagina(), aQuienes(), armarEstado(), esperar(), estadosQueTocan(), json(), leerCuerpo(), publicarEstado() (+4 more)

### Community 58 - "buildRecs"
Cohesion: 0.28
Nodes (9): buildRecs(), goStep(), hh(), liveNow(), markGuide(), openShareGuide(), renderActivity(), showGuideTip() (+1 more)

### Community 59 - "hoyMas"
Cohesion: 0.67
Nodes (4): datosGuia(), dow(), hoyMas(), sumarDias()

### Community 60 - "atenderSoporte"
Cohesion: 0.23
Nodes (12): atenderSoporte(), botDesdeBase(), botNormal(), botOffAlDia(), deFs(), memSoporte(), mudoPanel(), numeroWa() (+4 more)

### Community 62 - "doHold"
Cohesion: 0.33
Nodes (9): bookingStaff(), citasVivas(), doHold(), expectedDeposit(), renderBiz(), renderSummary(), selection(), nombreCompleto() (+1 more)

### Community 63 - "render"
Cohesion: 0.28
Nodes (9): hideOrder(), render(), renderMonth(), renderNewsAdmin(), renderOrders(), renderPayments(), renderTodo(), start() (+1 more)

### Community 66 - "package.json"
Cohesion: 0.11
Nodes (21): @anthropic-ai/sdk, imapflow, mailparser, @resvg/resvg-js, revisarBuzon(), letras(), dependencies, @anthropic-ai/sdk@1.8.0 (+13 more)

## Knowledge Gaps
- **3 isolated node(s):** `RFC-5545`, `RFC-8291`, `RFC-8292`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 359 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `cop` to `openStore`, `super.js`, `admin.js`, `common.js`, `newStory`, `bpath`, `app.js`, `applyBrandColors`, `bogNow`, `openWizard`, `openModal`, `openQuick`, `renderHome`, `renderWaBot`, `dayBookable`, `fechaCorta`, `buildRecs`, `doHold`, `render`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `crear()` (e.g. with `asistente.js` and `catalogo()`) actually correct?**
  _`crear()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545`, `RFC-8291`, `RFC-8292` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `principal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03533026113671275 - nodes in this community are weakly interconnected._
- **Why does `toast()` connect `bpath` to `openStore`, `super.js`, `admin.js`, `common.js`, `newStory`, `boot`, `renderHome`, `app.js`, `renderWaBot`, `bogNow`, `updateGate`, `openWizard`, `fechaCorta`, `cop`, `buildRecs`, `openQuick`, `doHold`, `render`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Should `super.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06827880512091039 - nodes in this community are weakly interconnected._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03165266106442577 - nodes in this community are weakly interconnected._