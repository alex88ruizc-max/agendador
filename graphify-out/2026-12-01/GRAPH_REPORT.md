# Graph Report - agendador  (2026-12-01)

## Corpus Check
- 39 files · ~216,626 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 7, .css 5, .otf 4)
- WARNING: 20 of 72 files seen (28%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1295 nodes · 3806 edges · 62 communities (55 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 183 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4f4e076e`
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
- renderWaBot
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
- PLANS
- cerebro
- gas
- showTicket
- tarea-clasp
- oido-agendador
- ia.js
- bogNow
- push.js
- soporte.js
- tarea-banco
- iaFalsa
- datosGuia
- atenderPedidoWa
- guideSteps
- anotar
- atenderSoporte
- como-vps.sh
- correo.js

## God Nodes (most connected - your core abstractions)
1. `esc()` - 94 edges
2. `toast()` - 58 edges
3. `bpath()` - 54 edges
4. `bogNow()` - 53 edges
5. `crear()` - 42 edges
6. `renderHome()` - 39 edges
7. `hora12()` - 38 edges
8. `cop()` - 38 edges
9. `atenderMensaje()` - 38 edges
10. `toMillis()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `maryCupos_()` --indirect_call--> `hora12()`  [INFERRED]
  vps/gs/mary.gs → vps/cuposLocal.js
- `responderSinNumero()` --calls--> `sinNumero()`  [EXTRACTED]
  vps/principal.js → vps/textos.js
- `atenderMensaje()` --calls--> `demora()`  [EXTRACTED]
  vps/principal.js → vps/textos.js
- `atenderMensaje()` --calls--> `fotoRecibida()`  [EXTRACTED]
  vps/principal.js → vps/textos.js
- `atenderMensaje()` --calls--> `fotoSinCita()`  [EXTRACTED]
  vps/principal.js → vps/textos.js

## Import Cycles
- None detected.

## Communities (62 total, 7 thin omitted)

### Community 0 - "principal.js"
Cohesion: 0.04
Nodes (61): AGRUPA, alMensaje(), apagarGlobal(), atendidos, AUDIENCIA, avisados, _banco, BOT (+53 more)

### Community 1 - "toMillis"
Cohesion: 0.19
Nodes (16): newsUnread(), openPlatformNews(), renderBell(), startNews(), apptCard(), canChange(), citasVivas(), renderMine() (+8 more)

### Community 2 - "renderHome"
Cohesion: 0.10
Nodes (42): abrirCupos(), accesosDe(), accesosHtml(), accPermitidos(), activeStories(), applyPanelBrand(), buildRecs(), fillAsStory() (+34 more)

### Community 3 - "admin.js"
Cohesion: 0.03
Nodes (73): A, ACC_CORTO, ACC_DEF, ACT, ACTIVE, actStats(), ALL_TABS, ayudaHtml() (+65 more)

### Community 4 - "common.js"
Cohesion: 0.04
Nodes (66): pmProblem(), renderPM(), app, APP_VERSION, auth, BENEFITS_VIEJOS, BID, BIZ_TYPES (+58 more)

### Community 5 - "openStoryViewer"
Cohesion: 0.26
Nodes (12): openStoryViewer(), draw(), go(), tick(), renderStories(), seen(), brandRow(), dialog() (+4 more)

### Community 6 - "escenarios.js"
Cohesion: 0.08
Nodes (26): assert, audio(), CATALOGO, CONFIRMADA, delNegocio(), DIR, DOS, filas() (+18 more)

### Community 7 - "bpath"
Cohesion: 0.14
Nodes (48): aptAction(), bloqueo(), brPreview(), clientHistory(), closeM(), connectWhatsApp(), custName(), deleteClient() (+40 more)

### Community 8 - "renderWaBot"
Cohesion: 0.25
Nodes (11): botCfg(), botGuardar(), cargarReporte(), mwCuenta(), mwEsperar(), mwPintar(), pesos(), pintarReporte() (+3 more)

### Community 9 - "cartero.py"
Cohesion: 0.09
Nodes (38): atender(), auditoria(), puertos(), bajar(), banco_web(), casos_subir(), cmd_epicmd(), cmd_ia() (+30 more)

### Community 10 - "mary.gs"
Cohesion: 0.07
Nodes (69): MARY_SIEMPRE, maryAgenda(), maryAsistencia_(), maryAvisada_(), maryAvisos_(), maryAvisosCfg_(), maryAvisoWa_(), maryBotCfg_() (+61 more)

### Community 11 - "app.js"
Cohesion: 0.08
Nodes (55): APP, BIZ_ID, bookingStaff(), boot(), busyUntilLabel(), checkPhone(), CITA_LINK, connectTg() (+47 more)

### Community 12 - "atenderMensaje"
Cohesion: 0.24
Nodes (23): anotar(), ASIS, atenderMensaje(), avisarDueno(), bajarMediaWaha(), botDe(), escribir(), escribirLista() (+15 more)

### Community 13 - "drawImage"
Cohesion: 0.13
Nodes (25): apInitials(), darkenIfLight(), drawImage(), drawOwnStory(), drawRich(), drawStory(), fitText(), freeSlotsFor() (+17 more)

### Community 14 - "estado.js"
Cohesion: 0.08
Nodes (40): @anthropic-ai/sdk, imapflow, mailparser, @resvg/resvg-js, color(), DCORTO, DIAS, fechaLarga() (+32 more)

### Community 15 - "cuposLocal.js"
Cohesion: 0.18
Nodes (21): crear(), contexto(), cupos(), datos(), dias(), guia(), horas(), DIAS (+13 more)

### Community 16 - "renderSettings"
Cohesion: 0.19
Nodes (14): loadModalLocks(), openAptModal(), readPM(), renderClosed(), renderExtras(), renderModalSlots(), renderSettings(), saveSettings() (+6 more)

### Community 17 - "environment"
Cohesion: 0.17
Nodes (12): environment, EVO_URL, PUBLICO, PUERTO, TZ, WAHA_API_KEY, WAHA_BASE_URL, WAHA_DASHBOARD_ENABLED (+4 more)

### Community 18 - "textos.js"
Cohesion: 0.07
Nodes (89): ACUSES, conNumeros(), corto(), crear(), agendar(), apartar(), aprender(), cancelarCita() (+81 more)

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

### Community 24 - "handleAct"
Cohesion: 0.20
Nodes (18): adminUrl(), daysLeft(), dm(), initials(), logoOf(), msgFor(), openStore(), phoneOf() (+10 more)

### Community 25 - "esc"
Cohesion: 0.16
Nodes (26): aptCard(), planPrice(), recEstado(), recLinea(), recResumen(), renderAgenda(), renderPlan(), renderQMains() (+18 more)

### Community 26 - "options"
Cohesion: 0.33
Nodes (9): logging, logging, driver, options, logging, max-file, max-size, logging (+1 more)

### Community 27 - "waha-agendador"
Cohesion: 0.25
Nodes (8): waha-agendador, container_name, image, mem_limit, networks, ports, restart, volumes

### Community 28 - "openQuick"
Cohesion: 0.23
Nodes (16): estadoCupos(), freeNowStaff(), loadQLocks(), lookupPhone(), myStaff(), openQuick(), qMinutes(), qSlotsFor() (+8 more)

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
Cohesion: 0.17
Nodes (17): btn(), C, celular(), corto(), DCORTO, DLARGO, fila(), MESES (+9 more)

### Community 39 - "web.js"
Cohesion: 0.14
Nodes (10): archivos, avisos, DEL_SITIO, fallas, fs, os, path, { spawnSync } (+2 more)

### Community 40 - "pruebas.js"
Cohesion: 0.11
Nodes (10): assert, baseFalsa(), fsVal(), GS_MARY, INFO, SEMANA, test, debeResponder() (+2 more)

### Community 41 - "examen.js"
Cohesion: 0.24
Nodes (11): calificar(), CASOS, DIAS, fechaEsperada(), fs, hoyF(), main(), mas() (+3 more)

### Community 42 - "PLANS"
Cohesion: 0.18
Nodes (18): h12s(), hoursSummary(), isBusy(), isServing(), isTrial(), lockCard(), meStaff(), myPlan() (+10 more)

### Community 43 - "cerebro"
Cohesion: 0.20
Nodes (12): anonimizar(), casoAnotar(), casoNegocio(), cerebro(), contextoCerebro(), crearCL(), ddmm(), iaCli() (+4 more)

### Community 44 - "gas"
Cohesion: 0.20
Nodes (28): ahoraLocal(), arrancarRelojes(), atiende(), botAlDia(), botFresco(), cada(), contar(), entregarAvisos() (+20 more)

### Community 45 - "showTicket"
Cohesion: 0.13
Nodes (23): afterGoogle(), googleBloqueado(), loadProfile(), openAccount(), openAuth(), openConsent(), presence(), renderBiz() (+15 more)

### Community 46 - "tarea-clasp"
Cohesion: 0.29
Nodes (7): tarea-clasp, cpus, image, mem_limit, networks, profiles, working_dir

### Community 47 - "oido-agendador"
Cohesion: 0.15
Nodes (13): HILOS, IDIOMA, MODELO, build, container_name, cpus, environment, image (+5 more)

### Community 48 - "ia.js"
Cohesion: 0.29
Nodes (10): ACCIONES, contextoCliente(), contextoNegocio(), cop(), pensar(), DIAS, fechaLarga(), HERRAMIENTA (+2 more)

### Community 49 - "bogNow"
Cohesion: 0.16
Nodes (25): citasCliente(), citasDeClientes(), citasHtml(), k10(), quienBloq(), renderCupos(), renderFree(), renderPlanBanner() (+17 more)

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

### Community 54 - "datosGuia"
Cohesion: 0.67
Nodes (4): datosGuia(), dow(), hoyMas(), sumarDias()

### Community 55 - "atenderPedidoWa"
Cohesion: 0.37
Nodes (15): alEventoConexion(), asegurarInstancia(), atenderPedidoWa(), estadoInstancia(), evo(), guardarNegocio(), limpiarSinVincular(), motorBid() (+7 more)

### Community 56 - "guideSteps"
Cohesion: 0.15
Nodes (19): fabClave(), fabEstado(), guiaFab(), guideCard(), guideDone(), guideProgress(), guideSteps(), hayBot() (+11 more)

### Community 57 - "anotar"
Cohesion: 0.22
Nodes (13): textoGuia(), aLaPagina(), aQuienes(), audienciaDe(), contactosDe(), enviarEstado(), esperar(), guardarImg() (+5 more)

### Community 60 - "atenderSoporte"
Cohesion: 0.28
Nodes (9): atenderSoporte(), botDesdeBase(), botNormal(), botOffAlDia(), deFs(), memSoporte(), soporteCfg(), soporteSesion() (+1 more)

### Community 66 - "correo.js"
Cohesion: 0.27
Nodes (7): fs, leerPago(), montos(), pagador(), path, revisarBuzon(), Vistos()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-5545`, `RFC-8291`, `RFC-8292`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 350 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `hora12()` connect `cuposLocal.js` to `mary.gs`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `crear()` (e.g. with `asistente.js` and `catalogo()`) actually correct?**
  _`crear()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545`, `RFC-8291`, `RFC-8292` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `principal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.036210317460317464 - nodes in this community are weakly interconnected._
- **Why does `maryCupos_()` connect `mary.gs` to `cuposLocal.js`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `renderHome` be split into smaller, more focused modules?**
  _Cohesion score 0.10220673635307782 - nodes in this community are weakly interconnected._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.030758714969241284 - nodes in this community are weakly interconnected._