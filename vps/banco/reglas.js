// 🚫 BANCO DE LA REGLA N.º 1: EPIC NO SE TOCA. Revisa TODOS los scripts del paquete y falla si alguno ACTÚA sobre un contenedor
//    que no sea del agendador (conectar/desconectar redes, reiniciar, detener, borrar, ejecutar dentro, cambiarle avisos…).
//    Leer (docker ps, docker inspect, docker logs) sí se permite: es copiar, no modificar.
//    Uso: node --test banco/reglas.js   (en el VPS no hay .sh dentro de la imagen: ahí se salta sola)
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const NUESTROS = ['agendador-ia', 'evolution-agendador', 'postgres-agendador', 'waha-agendador', 'oido-agendador'];
const scripts = fs.readdirSync(RAIZ).filter((f) => /\.(sh|py)$/.test(f));

test('Regla N.º 1: ningún script actúa sobre contenedores ajenos (Epic ni ningún otro)', { skip: scripts.length === 0 && 'sin scripts aquí' }, () => {
  const malas = [];
  for (const f of scripts) {
    fs.readFileSync(path.join(RAIZ, f), 'utf8').split('\n').forEach((l, i) => {
      if (/^\s*#/.test(l)) return;
      // acciones que MODIFICAN un contenedor o su red
      const m = l.match(/docker\s+(network\s+(?:connect|disconnect)|restart|stop|kill|rm|pause|update|rename|exec|cp)\b([^;&|]*)/);
      if (!m) return;
      const resto = m[2];
      let propio = NUESTROS.some((n) => new RegExp('(^|[\\s"\'])' + n + '([\\s"\']|$)').test(resto));   // la acción nombra un contenedor del agendador
      if (/--filter name=\^agendador-(tmp|tarea)-/.test(l)) propio = true;   // 3.33: limpieza de los temporales del agendador (solo «agendador-tmp-…»)
      if (!propio) malas.push(f + ':' + (i + 1) + ' → ' + l.trim().slice(0, 140));
    });
    // nada de nombres de Epic junto a una acción
    if (/docker\s+(network\s+(?:connect|disconnect)|restart|stop|kill|rm)\b[^\n]*epic/i.test(fs.readFileSync(path.join(RAIZ, f), 'utf8'))) malas.push(f + ': acción sobre algo de Epic');
  }
  assert.deepEqual(malas, [], 'Scripts que tocarían otro proyecto:\n' + malas.join('\n'));
});

test('3.35 · REGLAS DEL SERVIDOR: nada de «docker run» suelto; las tareas van con «docker compose run --rm --name agendador-tarea-…» y tiempo límite', { skip: scripts.length === 0 && 'sin scripts aquí' }, () => {
  const malas = [];
  for (const f of scripts) fs.readFileSync(path.join(RAIZ, f), 'utf8').split('\n').forEach((l, i) => {
    if (/^\s*#/.test(l)) return;
    if (/docker\s+run\b/.test(l)) malas.push(f + ':' + (i + 1) + ' usa «docker run» (debe ser «docker compose run»)');
    if (!/docker\s+compose\s+run\b/.test(l)) return;
    if (!/\s--rm\b/.test(l)) malas.push(f + ':' + (i + 1) + ' sin --rm');
    if (!/--name\s+agendador-tarea-/.test(l)) malas.push(f + ':' + (i + 1) + ' sin --name agendador-tarea-…');
    if (!/\btimeout\s+\d+/.test(l)) malas.push(f + ':' + (i + 1) + ' sin tiempo límite');
  });
  assert.deepEqual(malas, [], malas.join('\n'));
});
test('3.35 · REGLAS DEL SERVIDOR: nunca «prune», y nada sobre los contenedores de Epic ni de otros (evolution, evo_postgres, luisa-fotos, mary-oido, n8n…)', { skip: scripts.length === 0 && 'sin scripts aquí' }, () => {
  const AJENOS = /\b(epic-[\w-]+|evolution|evolution-estados|evo_postgres|evo_redis|luisa-fotos|mary-oido|n8n_db|epic-n8n|tunel-pc)\b(?!-agendador)/;
  const malas = [];
  for (const f of scripts) fs.readFileSync(path.join(RAIZ, f), 'utf8').split('\n').forEach((l, i) => {
    if (/^\s*#/.test(l)) return;
    if (/docker\s+(system|volume|image|container|network|builder)\s+prune|docker\s+prune/.test(l)) malas.push(f + ':' + (i + 1) + ' usa prune');
    const m = l.match(/docker\s+(network\s+(?:connect|disconnect)|restart|stop|kill|rm|pause|update|rename|exec|cp|start)\b([^;&|]*)/);
    if (m && AJENOS.test(m[2])) malas.push(f + ':' + (i + 1) + ' actúa sobre algo ajeno');
  });
  assert.deepEqual(malas, [], malas.join('\n'));
});
test('3.33 · El cartero solo BORRA contenedores en /limpiar, y solo los probados como del agendador (sueltos())', { skip: !fs.existsSync(path.join(RAIZ, 'cartero.py')) && 'sin cartero aquí' }, () => {
  const src = fs.readFileSync(path.join(RAIZ, 'cartero.py'), 'utf8');
  const borra = src.split('\n').filter((l) => /dk\(\s*'(rm|stop|kill|restart)'/.test(l) && !/^\s*#/.test(l));
  assert.equal(borra.length, 1, 'un solo sitio que borra: ' + borra.join(' | '));
  assert.match(borra[0], /x\['id'\]/); assert.match(src, /def limpiar\(\):\n    L = sueltos\(\)/);
  const s = src.slice(src.indexOf('def sueltos'), src.indexOf('def limpiar():'));
  assert.match(s, /in NUESTROS or 'epic' in nombre\.lower\(\): continue/); assert.match(s, /com\.docker\.compose\.project/); assert.match(s, /m == AQUI or m\.startswith\(AQUI \+ '\/'\)/);
});
test('3.40 · /servidor manda el código del servidor de Google SIN claves (llaves privadas, tokens, Wompi, contraseñas, clave de Mary)', { skip: (!fs.existsSync(path.join(RAIZ, 'cartero.py')) || require('child_process').spawnSync('python3', ['--version']).status !== 0) && 'sin cartero o sin python aquí' }, () => {
  const os = require('os'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'srv-'));
  fs.copyFileSync(path.join(RAIZ, 'cartero.py'), path.join(d, 'cartero.py')); fs.writeFileSync(path.join(d, 'cartero.env'), ''); fs.mkdirSync(path.join(d, 'google'));
  fs.writeFileSync(path.join(d, 'google', 'Codigo.gs'), 'const SA = { "private_key": "-----BEGIN PRIVATE KEY-----\\nMIIEsecreto\\n-----END PRIVATE KEY-----\\n" };\nconst T = \'8454986905:AAHk-abcdefghijklmnopqrstuvwxyz1234\';\nconst W = \'prv_prod_ABCDEFGHIJ1234567890\';\nvar password = "superclave123";\nfunction superApproveOrder(b, auth) {}\n');
  fs.writeFileSync(path.join(d, 'google', 'mary-clave.gs'), 'const MARY_CLAVE = "no-debe-salir";');
  const py = 'import importlib.util,sys,zipfile,io\ns=importlib.util.spec_from_file_location("c",sys.argv[1]);c=importlib.util.module_from_spec(s);s.loader.exec_module(c)\nd,m=c.servidor();z=zipfile.ZipFile(io.BytesIO(d))\nprint("\\n".join(z.read(n).decode() for n in z.namelist()))';
  const r = require('child_process').spawnSync('python3', ['-c', py, path.join(d, 'cartero.py')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  for (const malo of ['MIIEsecreto', 'AAHk-abc', 'prv_prod_ABC', 'superclave123', 'no-debe-salir']) assert.ok(!r.stdout.includes(malo), 'se coló: ' + malo);
  assert.match(r.stdout, /function superApproveOrder/, 'el código sí va');
});

test('3.48 · 🧪 Ninguna prueba del banco lee gs/ sin revisar antes que exista (dentro de la imagen del VPS no está: la 3.47 no se pudo instalar por eso)', () => {
  const fs = require('fs'), path = require('path');
  for (const f of ['pruebas.js', 'escenarios.js']) {
    const src = fs.readFileSync(path.join(__dirname, f), 'utf8');
    src.split(/\n(?=test\()/).forEach((bloque) => {
      // 3.57: tampoco el Dockerfile, los .sh ni el cartero (casi se entrega una prueba que leía el Dockerfile)
      if (!/^test\(/.test(bloque) || !(/readFileSync\((GS_MARY|[^\n]*'gs')/.test(bloque) || /'(Dockerfile|[\w-]+\.sh|cartero\.py|docker-compose\.yml)'/.test(bloque))) return;
      assert.ok(/existsSync/.test(bloque), f + ': la prueba «' + bloque.slice(6, 70) + '…» lee un archivo que no va en la imagen (gs/, Dockerfile, .sh, cartero) sin revisar que exista (ponle skip o un existsSync)');
    });
  }
});

test('3.60 · 📖 /epicmd solo MIRA: en ese código no hay nada que escriba, borre, mueva ni ejecute (regla N.º 1) y las claves se quitan antes de mandar', { skip: !fs.existsSync(path.join(RAIZ, 'cartero.py')) && 'sin cartero aquí' }, () => {
  const src = fs.readFileSync(path.join(RAIZ, 'cartero.py'), 'utf8');
  const i = src.indexOf('SECRETOS_MD = ['), j = src.indexOf('def servidor():');
  assert.ok(i > 0 && j > i, 'el cartero trae /epicmd');
  const bloque = src.slice(i, j);
  assert.ok(!/subprocess|os\.system|os\.remove|os\.unlink|os\.rename|os\.replace|shutil|\.write\(|chmod|chown|mkdir|rmdir|docker/.test(bloque), 'solo lectura');
  const abre = bloque.match(/(?<![a-z.])open\([^)]*\)/g) || [];
  assert.ok(abre.length >= 1 && abre.every((x) => /'rb'/.test(x)), 'los archivos solo se abren para LEER');
  assert.match(bloque, /limpiar_secretos\(/, 'se quitan las claves antes de mandar');
  // 3.61 · la copia en vivo: solo a un repositorio PRIVADO y nunca al de la página ni a uno de Epic
  assert.match(bloque, /r\.get\('private'\) is not True/, 'si el repositorio no es privado, no se sube nada');
  assert.ok(!/limpiar_secretos\(txt\)\n\s+(tg_doc|datos)/.test(bloque), 'lo que sale de Epic pasa por limpiar_md (claves sueltas)');
  const repo = (bloque.match(/COPIA_REPO = CFG\.get\('COPIA_REPO', '([^']+)'\)/) || [])[1] || '';
  assert.match(repo, /\/agendador-/, 'la copia va a un repositorio del agendador'); assert.ok(!/epic-(channels|servidor)|\/agendador$/.test(repo));
  assert.match(bloque, /!= AQUI/, 'no mira dentro de ~/agendador');
});

// 🔢 3.75 · ORDEN DE ALEX (1-dic): «nunca se repite un número de versión»
test('Versión: el mismo número en principal.js, mary.gs y LEEME, y una sola entrada de esa versión en la bitácora', { skip: !fs.existsSync(path.join(RAIZ, 'LEEME.txt')) && 'sin LEEME aquí' }, () => {
  const v = (fs.readFileSync(path.join(RAIZ, 'principal.js'), 'utf8').match(/const VERSION = '(agendador-ia-[\d.]+)'/) || [])[1];
  assert.ok(v, 'principal.js trae VERSION');
  assert.match(fs.readFileSync(path.join(RAIZ, 'LEEME.txt'), 'utf8').split('\n')[0], new RegExp(v.replace(/\./g, '\\.') + '\\b'), 'LEEME.txt (línea 1) con la misma versión');
  const gs = path.join(RAIZ, 'gs', 'mary.gs'); if (fs.existsSync(gs)) assert.ok(fs.readFileSync(gs, 'utf8').includes("MARY_VERSION = '" + v + "'"), 'mary.gs con la misma versión');
  const bit = path.join(RAIZ, '..', 'BITACORA.md');
  if (fs.existsSync(bit)) {
    const n = fs.readFileSync(bit, 'utf8').split('\n').filter((l) => /^### /.test(l) && new RegExp('· ' + v.replace(/\./g, '\\.') + ' ·').test(l)).length;
    assert.equal(n, 1, 'la versión ' + v + ' debe tener UNA sola entrada en la bitácora (' + n + '): si ya se entregó, súbele el número');
  }
});
