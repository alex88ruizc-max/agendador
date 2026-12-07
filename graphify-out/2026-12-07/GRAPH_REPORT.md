# Graph Report - agendador  (2026-12-04)

## Corpus Check
- 39 files · ~224,306 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 7, .css 5, .otf 4)
- WARNING: 20 of 72 files seen (28%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1318 nodes · 3821 edges · 70 communities (63 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 186 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `94441bb8`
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
- esc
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
- memGuardar
- reglas.js
- tarea-clasp
- oido-agendador
- ia.js
- iaFalsa
- push.js
- soporte.js
- tarea-banco
- textos.js
- super.js
- atenderPedidoWa
- bogNow
- anotar
- guideSteps
- plansOf
- atenderSoporte
- openModal
- applyBrandColors
- render
- como-vps.sh
- package.json
- isKeyMethod
- hoyMas
- startUpdateWatcher

## God Nodes (most connected - your core abstractions)
1. `esc()` - 94 edges
2. `toast()` - 58 edges
3. `bpath()` - 54 edges
4. `bogNow()` - 53 edges
5. `crear()` - 42 edges
6. `renderHome()` - 39 edges
7. `cop()` - 38 edges
8. `hora12()` - 38 edges
9. `atenderMensaje()` - 36 edges
10. `toMillis()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `atenderMensaje()` --calls--> `sinTilde()`  [EXTRACTED]
  vps/principal.js → vps/asistente.js
- `cerebro()` --calls--> `sinTilde()`  [EXTRACTED]
  vps/principal.js → vps/asistente.js
- `patronNombre()` --calls--> `sinTilde()`  [EXTRACTED]
  vps/principal.js → vps/asistente.js
- `quiereCerebro()` --calls--> `sinTilde()`  [EXTRACTED]
  vps/principal.js → vps/asistente.js
- `respuestaIA()` --calls--> `sinTilde()`  [EXTRACTED]
  vps/principal.js → vps/asistente.js

## Import Cycles
- None detected.

## Communities (70 total, 7 thin omitted)

### Community 0 - "principal.js"
Cohesion: 0.04
Nodes (60): AGRUPA, alMensaje(), anonimizar(), atendidos, AUDIENCIA, avisados, BOT, BOT_DEF (+52 more)

### Community 1 - "openStore"
Cohesion: 0.18
Nodes (18): adminUrl(), daysLeft(), dm(), goMoney(), initials(), logoOf(), msgFor(), openM() (+10 more)

### Community 2 - "renderHome"
Cohesion: 0.09
Nodes (34): accesosDe(), accesosHtml(), accPermitidos(), activeStories(), actStats(), bogDay(), bogHour(), brPreview() (+26 more)

### Community 3 - "admin.js"
Cohesion: 0.03
Nodes (83): A, ACC_CORTO, ACC_DEF, ACT, ACTIVE, ALL_TABS, ayudaHtml(), ayudaUrl() (+75 more)

### Community 4 - "common.js"
Cohesion: 0.05
Nodes (38): app, APP_VERSION, auth, BENEFITS_VIEJOS, BID, BIZ_TYPES, BOT_GLOBAL, BRAND (+30 more)

### Community 5 - "newStory"
Cohesion: 0.21
Nodes (15): drawImage(), drawOwnStory(), drawRich(), drawStory(), fitText(), hexRgba(), loadImg(), loadScript() (+7 more)

### Community 6 - "escenarios.js"
Cohesion: 0.08
Nodes (26): assert, audio(), CATALOGO, CONFIRMADA, delNegocio(), DIR, DOS, evoMsg() (+18 more)

### Community 7 - "bpath"
Cohesion: 0.17
Nodes (36): aptAction(), bloqueo(), closeM(), connectWhatsApp(), manageStory(), newStory(), openBreak(), openM() (+28 more)

### Community 8 - "doHold"
Cohesion: 0.30
Nodes (15): bookingStaff(), boot(), citasVivas(), doHold(), expectedDeposit(), onErr(), renderAll(), renderServices() (+7 more)

### Community 9 - "cartero.py"
Cohesion: 0.09
Nodes (48): atender(), auditoria(), puertos(), bajar(), banco_web(), casos_subir(), cmd_epicmd(), cmd_ia() (+40 more)

### Community 10 - "mary.gs"
Cohesion: 0.07
Nodes (69): MARY_SIEMPRE, maryAgenda(), maryAsistencia_(), maryAvisada_(), maryAvisos_(), maryAvisosCfg_(), maryAvisoWa_(), maryBotCfg_() (+61 more)

### Community 11 - "app.js"
Cohesion: 0.08
Nodes (39): afterGoogle(), APP, BIZ_ID, busyUntilLabel(), checkPhone(), CITA_LINK, COUNTRIES, country() (+31 more)

### Community 12 - "atenderMensaje"
Cohesion: 0.17
Nodes (17): apagarGlobal(), atenderMensaje(), bajarMediaWaha(), botAlDia(), botDe(), botDesdeBase(), botNormal(), debeResponder() (+9 more)

### Community 13 - "esc"
Cohesion: 0.18
Nodes (20): loadModalLocks(), lookupPhone(), openAptModal(), openQuick(), qMinutes(), qSlotsFor(), renderExtras(), renderModalSlots() (+12 more)

### Community 14 - "estado.js"
Cohesion: 0.20
Nodes (16): color(), DCORTO, DIAS, fechaLarga(), FUENTES, inicial(), linkCorto(), lum() (+8 more)

### Community 15 - "cuposLocal.js"
Cohesion: 0.18
Nodes (21): crear(), contexto(), cupos(), datos(), dias(), guia(), horas(), DIAS (+13 more)

### Community 16 - "bogNow"
Cohesion: 0.20
Nodes (19): citasHtml(), dayBookable(), dayGrid(), dayRatio(), firstOpenDay(), freeFrom(), hoursOfStaff(), isClosed() (+11 more)

### Community 17 - "environment"
Cohesion: 0.17
Nodes (12): environment, EVO_URL, PUBLICO, PUERTO, TZ, WAHA_API_KEY, WAHA_BASE_URL, WAHA_DASHBOARD_ENABLED (+4 more)

### Community 18 - "textos.js"
Cohesion: 0.13
Nodes (55): ACUSES, conNumeros(), corto(), crear(), agendar(), apartar(), aprender(), cancelarCita() (+47 more)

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
Nodes (12): closeWizard(), drawWizard(), leerDuracion(), openWizard(), readPM(), saveSettings(), wizChange(), wizClick() (+4 more)

### Community 24 - "openModal"
Cohesion: 0.36
Nodes (9): openStoryViewer(), draw(), go(), tick(), renderStories(), seen(), dropOverlay(), pushOverlay() (+1 more)

### Community 25 - "cop"
Cohesion: 0.20
Nodes (17): aptCard(), renderAgenda(), apptCard(), canChange(), decidirOtra(), landingExtras(), correr(), serviceButton() (+9 more)

### Community 26 - "options"
Cohesion: 0.33
Nodes (9): logging, logging, driver, options, logging, max-file, max-size, logging (+1 more)

### Community 27 - "waha-agendador"
Cohesion: 0.25
Nodes (8): waha-agendador, container_name, image, mem_limit, networks, ports, restart, volumes

### Community 28 - "bpath"
Cohesion: 0.19
Nodes (18): abrirCupos(), citasDeClientes(), clientHistory(), deleteClient(), geoSkipKey(), loadQLocks(), loadUsers(), onErr() (+10 more)

### Community 29 - "correo.js"
Cohesion: 0.36
Nodes (6): fs, leerPago(), montos(), pagador(), path, revisarBuzon()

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
Cohesion: 0.12
Nodes (8): assert, baseFalsa(), fsVal(), GS_MARY, INFO, SEMANA, test, _banco

### Community 41 - "examen.js"
Cohesion: 0.24
Nodes (10): calificar(), CASOS, DIAS, fechaEsperada(), fs, hoyF(), main(), mas() (+2 more)

### Community 42 - "switchTab"
Cohesion: 0.15
Nodes (33): applyPanelBrand(), goTab(), imgToDataUrl(), isOwner(), isTrial(), linkOptOn(), lockCard(), lockedNow() (+25 more)

### Community 43 - "log"
Cohesion: 0.19
Nodes (18): anotar(), avisarDueno(), avisoAlDueno(), casoNegocio(), cerebro(), contextoCerebro(), crearCL(), ddmm() (+10 more)

### Community 44 - "memGuardar"
Cohesion: 0.23
Nodes (30): ahoraLocal(), arrancarRelojes(), ASIS, atiende(), avisoNoVa(), botFresco(), cada(), casoAnotar() (+22 more)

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
Cohesion: 0.20
Nodes (12): RFC-8291, RFC-8292, b64(), cifrar(), crypto, de64(), enviar(), firma() (+4 more)

### Community 51 - "soporte.js"
Cohesion: 0.33
Nodes (7): menu(), normal(), ORDEN, responder(), tema(), TEMAS, tiendaEnTexto()

### Community 52 - "tarea-banco"
Cohesion: 0.33
Nodes (6): tarea-banco, cpus, image, mem_limit, network_mode, profiles

### Community 53 - "textos.js"
Cohesion: 0.08
Nodes (15): asistio(), citaHecha(), conCita(), cop(), cuposDia(), duracion(), enTiempo(), estadoTxt() (+7 more)

### Community 54 - "super.js"
Cohesion: 0.09
Nodes (23): OFERTA_TXT, planBenefitsIntro(), pushNav(), replaceNav(), SERVER_VERSION, warmServer(), FILTERS, goSV() (+15 more)

### Community 55 - "atenderPedidoWa"
Cohesion: 0.22
Nodes (23): asegurarInstancia(), atenderPedidoWa(), audienciaDe(), contactosDe(), enviarEstado(), estadoInstancia(), esWaha(), evo() (+15 more)

### Community 56 - "bogNow"
Cohesion: 0.17
Nodes (22): estadoCupos(), fillAsStory(), freeNowStaff(), freeSlotsFor(), freeTimes(), h12s(), hoursSummary(), myStaff() (+14 more)

### Community 57 - "anotar"
Cohesion: 0.21
Nodes (14): aLaPagina(), alEventoConexion(), aQuienes(), armarEstado(), esperar(), estadosQueTocan(), json(), leerCuerpo() (+6 more)

### Community 58 - "guideSteps"
Cohesion: 0.11
Nodes (26): fabClave(), fabEstado(), goStep(), guiaFab(), guideCard(), guideDone(), guideProgress(), guideSteps() (+18 more)

### Community 59 - "plansOf"
Cohesion: 0.29
Nodes (11): pintarPlanesLanding(), pintarSello(), PLAT_P, promoChica(), promoDias(), promoGrande(), promoOn(), renderTrialPlans() (+3 more)

### Community 60 - "atenderSoporte"
Cohesion: 0.36
Nodes (8): atenderSoporte(), botOffAlDia(), deFs(), memSoporte(), soporteCfg(), soporteGente(), soporteSesion(), soporteTienda()

### Community 61 - "openModal"
Cohesion: 0.28
Nodes (9): openConsent(), openResched(), presence(), showPay(), ventana(), closeModal(), hideModal(), openModal() (+1 more)

### Community 62 - "applyBrandColors"
Cohesion: 0.43
Nodes (8): apInitials(), darkenIfLight(), renderApPreview(), applyBrandColors(), darken(), hexRgb(), lum(), onColor()

### Community 63 - "render"
Cohesion: 0.38
Nodes (7): hideOrder(), render(), renderNewsAdmin(), renderOrders(), renderPayments(), start(), unhideOrder()

### Community 66 - "package.json"
Cohesion: 0.11
Nodes (21): @anthropic-ai/sdk, imapflow, mailparser, @resvg/resvg-js, letras(), png(), dependencies, @anthropic-ai/sdk@1.8.0 (+13 more)

### Community 67 - "isKeyMethod"
Cohesion: 0.50
Nodes (4): pmProblem(), renderPM(), isKeyMethod(), payAccountInput()

### Community 68 - "hoyMas"
Cohesion: 0.67
Nodes (4): datosGuia(), dow(), hoyMas(), sumarDias()

### Community 69 - "startUpdateWatcher"
Cohesion: 0.67
Nodes (3): readPublishedVersion(), reloadFresh(), startUpdateWatcher()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-5545`, `RFC-8291`, `RFC-8292`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 380 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `esc` to `openStore`, `renderHome`, `admin.js`, `common.js`, `newStory`, `bpath`, `doHold`, `app.js`, `bogNow`, `openModal`, `cop`, `bpath`, `switchTab`, `super.js`, `bogNow`, `guideSteps`, `plansOf`, `openModal`, `applyBrandColors`, `render`, `isKeyMethod`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `crear()` (e.g. with `asistente.js` and `catalogo()`) actually correct?**
  _`crear()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545`, `RFC-8291`, `RFC-8292` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `principal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.035842293906810034 - nodes in this community are weakly interconnected._
- **Why does `@resvg/resvg-js` connect `package.json` to `pruebas.js`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Should `renderHome` be split into smaller, more focused modules?**
  _Cohesion score 0.09269162210338681 - nodes in this community are weakly interconnected._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02913659449345095 - nodes in this community are weakly interconnected._