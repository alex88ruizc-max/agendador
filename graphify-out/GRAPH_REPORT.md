# Graph Report - agendador  (2026-12-01)

## Corpus Check
- 39 files · ~216,966 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 7, .css 5, .otf 4)
- WARNING: 20 of 72 files seen (28%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1297 nodes · 3817 edges · 62 communities (54 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 183 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e6de65c6`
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
- gas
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
7. `atenderMensaje()` - 38 edges
8. `cop()` - 38 edges
9. `hora12()` - 38 edges
10. `toMillis()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `maryCupos_()` --indirect_call--> `hora12()`  [INFERRED]
  vps/gs/mary.gs → vps/cuposLocal.js
- `atenderMensaje()` --calls--> `demora()`  [EXTRACTED]
  vps/principal.js → vps/textos.js
- `atenderMensaje()` --calls--> `fotoRecibida()`  [EXTRACTED]
  vps/principal.js → vps/textos.js
- `atenderMensaje()` --calls--> `fotoSinCita()`  [EXTRACTED]
  vps/principal.js → vps/textos.js
- `atenderMensaje()` --calls--> `problema()`  [EXTRACTED]
  vps/principal.js → vps/textos.js

## Import Cycles
- None detected.

## Communities (62 total, 8 thin omitted)

### Community 0 - "principal.js"
Cohesion: 0.04
Nodes (58): AGRUPA, alMensaje(), atendidos, AUDIENCIA, audienciaDe(), avisados, _banco, BOT (+50 more)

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
Nodes (27): anotar(), apagarGlobal(), ASIS, atenderMensaje(), bajarMediaWaha(), botDe(), botFresco(), debeResponder() (+19 more)

### Community 13 - "drawImage"
Cohesion: 0.19
Nodes (16): activeStories(), drawImage(), drawOwnStory(), drawRich(), drawStory(), fitText(), hexRgba(), loadImg() (+8 more)

### Community 14 - "estado.js"
Cohesion: 0.20
Nodes (18): color(), DCORTO, DIAS, fechaLarga(), FUENTES, inicial(), linkCorto(), lum() (+10 more)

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
Nodes (90): ACUSES, conNumeros(), corto(), crear(), agendar(), apartar(), aprender(), cancelarCita() (+82 more)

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
Nodes (23): btn(), C, celular(), corto(), datosGuia(), DCORTO, DLARGO, dow() (+15 more)

### Community 39 - "web.js"
Cohesion: 0.14
Nodes (10): archivos, avisos, DEL_SITIO, fallas, fs, os, path, { spawnSync } (+2 more)

### Community 40 - "pruebas.js"
Cohesion: 0.10
Nodes (14): assert, baseFalsa(), fsVal(), GS_MARY, INFO, SEMANA, test, fs (+6 more)

### Community 41 - "examen.js"
Cohesion: 0.27
Nodes (10): calificar(), CASOS, DIAS, fechaEsperada(), fs, hoyF(), main(), mas() (+2 more)

### Community 42 - "switchTab"
Cohesion: 0.18
Nodes (28): goTab(), isOwner(), isTrial(), linkOptOn(), lockCard(), lockedNow(), mwCuenta(), mwEsperar() (+20 more)

### Community 43 - "cerebro"
Cohesion: 0.18
Nodes (13): anonimizar(), avisarDueno(), casoAnotar(), casoNegocio(), cerebro(), contextoCerebro(), crearCL(), ddmm() (+5 more)

### Community 44 - "gas"
Cohesion: 0.22
Nodes (25): ahoraLocal(), alEventoConexion(), arrancarRelojes(), atiende(), cada(), contar(), entregarAvisos(), gas() (+17 more)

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
Cohesion: 0.22
Nodes (13): @anthropic-ai/sdk, ACCIONES, contextoCliente(), contextoNegocio(), cop(), crear(), pensar(), DIAS (+5 more)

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
Cohesion: 0.40
Nodes (15): asegurarInstancia(), atenderPedidoWa(), estadoInstancia(), evo(), guardarNegocio(), limpiarSinVincular(), motorBid(), numeroInstancia() (+7 more)

### Community 56 - "guideSteps"
Cohesion: 0.15
Nodes (19): fabClave(), fabEstado(), guiaFab(), guideCard(), guideDone(), guideProgress(), guideSteps(), hayBot() (+11 more)

### Community 57 - "anotar"
Cohesion: 0.20
Nodes (17): @resvg/resvg-js, letras(), png(), aLaPagina(), aQuienes(), armarEstado(), enviarEstado(), esperar() (+9 more)

### Community 60 - "atenderSoporte"
Cohesion: 0.25
Nodes (11): atenderSoporte(), botAlDia(), botDesdeBase(), botNormal(), botOffAlDia(), deFs(), memSoporte(), soporteCfg() (+3 more)

### Community 66 - "package.json"
Cohesion: 0.13
Nodes (17): imapflow, mailparser, revisarBuzon(), dependencies, imapflow@1.0.171, mailparser@3.7.1, @resvg/resvg-js@2.6.2, description (+9 more)

## Knowledge Gaps
- **3 isolated node(s):** `RFC-5545`, `RFC-8291`, `RFC-8292`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 350 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `hora12()` connect `cuposLocal.js` to `mary.gs`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `crear()` (e.g. with `asistente.js` and `catalogo()`) actually correct?**
  _`crear()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545`, `RFC-8291`, `RFC-8292` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `principal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03715846994535519 - nodes in this community are weakly interconnected._
- **Why does `maryCupos_()` connect `mary.gs` to `cuposLocal.js`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `renderHome` be split into smaller, more focused modules?**
  _Cohesion score 0.09206349206349207 - nodes in this community are weakly interconnected._
- **Why does `esc()` connect `esc` to `toMillis`, `renderHome`, `admin.js`, `common.js`, `openStoryViewer`, `bpath`, `openAptModal`, `switchTab`, `app.js`, `drawImage`, `showTicket`, `renderSettings`, `renderBiz`, `openWizard`, `guideSteps`, `handleAct`, `openQuick`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._