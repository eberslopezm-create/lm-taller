'use strict';
/* LM Servicios – Taller · app de control de servicios (datos guardados en el dispositivo) */

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const toISO = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const hoy = () => toISO(new Date());
function addMonths(iso, n) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1 + Number(n || 0), d);
  if (dt.getDate() !== d) dt.setDate(0);
  return toISO(dt);
}
function monthsBetween(a, b) {
  const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number);
  let m = (y2 - y1) * 12 + (m2 - m1);
  if (d2 < d1) m--;
  return m;
}
const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 86400000);
const fmtFecha = iso => iso ? iso.split('-').reverse().join('/') : '—';
const num = v => (v === '' || v == null || isNaN(Number(v))) ? null : Number(v);
const fmtKm = (v, u = 'km') => num(v) == null ? '—' : Number(v).toLocaleString('es-GT') + ' ' + u;
const U = v => (v?.unidad === 'mi' ? 'mi' : 'km');
const fmtQ = v => 'Q ' + Number(v || 0).toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nombreArchivo = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ._-]+/g, '').replace(/\s+/g, ' ').trim();

function toast(msg, ms = 2200) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('ver');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('ver'), ms);
}
function modal(html, botones) {
  return new Promise(res => {
    const m = $('#modal'), c = $('#modal-caja');
    c.innerHTML = html + `<div class="fila" style="justify-content:flex-end;margin-top:16px">${botones.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${esc(b.txt)}</button>`).join('')}</div>`;
    m.classList.add('ver');
    $$('button[data-i]', c).forEach(b => b.onclick = () => { m.classList.remove('ver'); res(botones[+b.dataset.i].val); });
  });
}
function confirmar(msg) {
  return modal(`<p style="font-size:17px;margin:0">${esc(msg)}</p>`, [{ txt: 'Cancelar', val: false }, { txt: 'Sí, continuar', cls: 'pri', val: true }]);
}
const ICO = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.6-.3z"/></svg>',
  mas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  buscar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  camara: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  ia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>'
};
const LOGO_SVG = '<svg viewBox="0 0 200 200" aria-hidden="true"><polygon points="100,10 178,55 178,145 100,190 22,145 22,55" fill="#F28C28"/><polygon points="100,26 164,63 164,137 100,174 36,137 36,63" fill="none" stroke="#1B2A41" stroke-width="5"/><text x="100" y="126" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="72" fill="#1B2A41">LM</text></svg>';

/* ---------- Base de datos (IndexedDB, en el dispositivo) ---------- */
const DB_NAME = 'lm-taller', DB_VER = 1, STORES = ['clientes', 'vehiculos', 'servicios', 'archivos', 'ajustes'];
let db;
function abrirDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, DB_VER);
    r.onupgradeneeded = () => { for (const s of STORES) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); };
    r.onsuccess = () => { db = r.result; res(); };
    r.onerror = () => rej(r.error);
  });
}
function req(store, mode, fn) {
  return new Promise((res, rej) => {
    const t = db.transaction(store, mode); const r = fn(t.objectStore(store));
    t.oncomplete = () => res(r ? r.result : undefined);
    t.onerror = t.onabort = () => rej(t.error);
  });
}
const dbAll = s => req(s, 'readonly', st => st.getAll());
const dbGet = (s, id) => req(s, 'readonly', st => st.get(id));
const dbPut = (s, o) => req(s, 'readwrite', st => st.put(o));
const dbDel = (s, id) => req(s, 'readwrite', st => st.delete(id));
const dbClear = s => req(s, 'readwrite', st => st.clear());

const CFG_DEF = {
  id: 'config', negocio: 'Lucas Andres LM', telefono: '+502 5112 3737', direccion: '',
  mesesRecordatorio: 6, diasAviso: 15,
  mensajeWA: 'Hola {cliente}, le saluda {negocio}. Ya se acerca el próximo mantenimiento de su {vehiculo}{placa}. ¿Le gustaría agendar una cita?',
  iaActiva: false, iaKey: '', iaModelo: 'claude-haiku-5-5'
};
const S = { clientes: [], vehiculos: [], servicios: [], cfg: { ...CFG_DEF } };
async function cargar() {
  [S.clientes, S.vehiculos, S.servicios] = await Promise.all(['clientes', 'vehiculos', 'servicios'].map(dbAll));
  S.cfg = { ...CFG_DEF, ...((await dbGet('ajustes', 'config')) || {}) };
}
async function guardar(store, obj) {
  obj.actualizado = new Date().toISOString();
  await dbPut(store, obj);
  const arr = S[store], i = arr.findIndex(x => x.id === obj.id);
  if (i >= 0) arr[i] = obj; else arr.push(obj);
}
async function borrar(store, id) { await dbDel(store, id); S[store] = S[store].filter(x => x.id !== id); }
const cliente = id => S.clientes.find(x => x.id === id);
const vehiculo = id => S.vehiculos.find(x => x.id === id);
const servicio = id => S.servicios.find(x => x.id === id);
const vehiculosDe = cid => S.vehiculos.filter(v => v.clienteId === cid);
const serviciosDe = vid => S.servicios.filter(s => s.vehiculoId === vid).sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || (num(b.km) || 0) - (num(a.km) || 0));
const nombreVeh = v => v ? [v.marca, v.modelo, v.anio].filter(Boolean).join(' ') : '—';

let guardadoT;
function guardarLuego(store, obj) {
  clearTimeout(guardadoT);
  const e = $('#estado-guardado'); if (e) e.textContent = 'Guardando…';
  guardadoT = setTimeout(async () => { await guardar(store, obj); const e2 = $('#estado-guardado'); if (e2) e2.textContent = 'Guardado ✓'; }, 400);
}

/* ---------- Archivos (fotos y documentos) ---------- */
const urlCache = new Map();
async function urlArchivo(id) {
  if (!urlCache.has(id)) { const a = await dbGet('archivos', id); if (!a) return ''; urlCache.set(id, URL.createObjectURL(a.blob)); }
  return urlCache.get(id);
}
function hidratarImgs(root = document) { $$('img[data-archivo]', root).forEach(async im => { im.src = await urlArchivo(im.dataset.archivo); }); }
async function comprimir(file, max = 1600, q = 0.8) {
  try {
    const bmp = await createImageBitmap(file);
    const sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, 'image/jpeg', q));
  } catch { return file; }
}
async function guardarArchivo(blob, nombre) {
  const id = uid(); await dbPut('archivos', { id, blob, tipo: blob.type, nombre: nombre || '' }); return id;
}
async function borrarArchivo(id) { await dbDel('archivos', id); if (urlCache.has(id)) { URL.revokeObjectURL(urlCache.get(id)); urlCache.delete(id); } }

/* ---------- Plan de mantenimiento ---------- */
const PLANTILLAS = {
  Gasolina: [
    ['Cambio de aceite de motor y filtro', 5000, 6],
    ['Revisión y nivelación de fluidos (refrigerante, frenos, dirección, limpiaparabrisas)', 5000, 6],
    ['Revisión de luces y tablero', 5000, 6],
    ['Revisión de frenos (pastillas, discos, zapatas)', 10000, 6],
    ['Revisión de llantas, presión y rotación', 10000, 6],
    ['Revisión de batería y sistema de carga', 10000, 6],
    ['Cambio de filtro de aire de motor', 20000, 12],
    ['Cambio de filtro de cabina (A/C)', 20000, 12],
    ['Revisión de suspensión y dirección', 20000, 12],
    ['Revisión de bandas y mangueras', 20000, 12],
    ['Cambio de líquido de frenos', 40000, 24],
    ['Cambio de filtro de combustible', 40000, 24],
    ['Limpieza de cuerpo de aceleración e inyectores', 40000, 24],
    ['Cambio de bujías', 40000, 36],
    ['Cambio de refrigerante', 60000, 36],
    ['Cambio de aceite de transmisión', 60000, 48],
    ['Cambio de banda o kit de distribución (si aplica)', 100000, 60]
  ],
  'Diésel': [
    ['Cambio de aceite de motor y filtro', 5000, 6],
    ['Drenado de separador de agua (trampa de diésel)', 5000, 6],
    ['Revisión y nivelación de fluidos', 5000, 6],
    ['Revisión de luces y tablero', 5000, 6],
    ['Revisión de frenos (pastillas, discos, zapatas)', 10000, 6],
    ['Revisión de llantas, presión y rotación', 10000, 6],
    ['Revisión de batería y sistema de carga', 10000, 6],
    ['Cambio de filtro de combustible', 20000, 12],
    ['Cambio de filtro de aire de motor', 20000, 12],
    ['Cambio de filtro de cabina (A/C)', 20000, 12],
    ['Revisión de suspensión, dirección y crucetas', 20000, 12],
    ['Revisión de bandas y mangueras', 20000, 12],
    ['Engrase de chasis y componentes', 10000, 6],
    ['Cambio de líquido de frenos', 40000, 24],
    ['Revisión de inyectores y bomba', 60000, 36],
    ['Cambio de refrigerante', 60000, 36],
    ['Cambio de aceite de transmisión y diferencial', 60000, 48],
    ['Cambio de banda o kit de distribución (si aplica)', 100000, 60]
  ]
};
PLANTILLAS['Híbrido'] = PLANTILLAS.Gasolina;
const aMillas = km => Math.round(km * 0.621371 / 500) * 500 || 500;
const aKm = mi => Math.round(mi * 1.609344 / 500) * 500 || 500;
const plantilla = (comb, u = 'km') => (PLANTILLAS[comb] || PLANTILLAS.Gasolina).map(([tarea, km, meses]) => ({ id: uid(), tarea, km: u === 'mi' ? aMillas(km) : km, meses }));

/* Analiza cada tarea del plan para un kilometraje y fecha dados */
function analizarPlan(v, km, fecha, excluirServId) {
  km = num(km);
  const servs = serviciosDe(v.id).filter(s => s.id !== excluirServId && (s.fecha || '') <= fecha);
  return (v.plan || []).map(t => {
    let ult = null;
    for (const s of servs) { if ((s.items || []).some(i => i.planId === t.id && i.estado === 'realizado')) { ult = s; break; } }
    const tk = num(t.km), tm = num(t.meses);
    let estado, detalle, sugerir;
    if (!ult) {
      estado = 'sinregistro'; detalle = 'Sin registro previo';
      sugerir = km != null && tk ? km >= tk - 1000 : (tk ? tk <= 10000 : true);
    } else {
      const dKm = (km != null && num(ult.km) != null) ? km - num(ult.km) : null;
      const dM = monthsBetween(ult.fecha, fecha);
      const venc = (tk && dKm != null && dKm >= tk) || (tm && dM >= tm);
      const prox = (tk && dKm != null && dKm >= tk - 1000) || (tm && dM >= tm - 1);
      estado = venc ? 'vencido' : prox ? 'proximo' : 'aldia';
      sugerir = !!(venc || prox);
      detalle = 'Último: ' + fmtFecha(ult.fecha) + (num(ult.km) != null ? ' · ' + fmtKm(ult.km, U(v)) : '');
    }
    const baseKm = ult ? num(ult.km) : 0;
    return {
      t, ult, estado, detalle, sugerir,
      proxKm: tk && baseKm != null ? baseKm + tk : null,
      proxFecha: tm && ult ? addMonths(ult.fecha, tm) : null
    };
  });
}
const ETQ_PLAN = { vencido: 'Toca ya', proximo: 'Próximo', aldia: 'Al día', sinregistro: 'Sin registro' };
const ESTADOS = { realizado: 'Realizado', atencion: 'Requiere atención', no: 'No realizado', pendiente: 'No revisado' };

/* ---------- Recordatorios ---------- */
function recordatorios() {
  const h = hoy(), out = [];
  for (const v of S.vehiculos) {
    const s = serviciosDe(v.id)[0];
    if (!s || !s.proximaFecha || s.contactadoEl) continue;
    const dias = daysBetween(h, s.proximaFecha);
    if (dias <= Number(S.cfg.diasAviso || 15)) out.push({ v, s, c: cliente(v.clienteId), dias });
  }
  return out.sort((a, b) => a.dias - b.dias);
}
function telWA(tel) { let d = String(tel || '').replace(/\D/g, ''); if (d.length === 8) d = '502' + d; return d; }
function linkWA(tel, texto) { return `https://wa.me/${telWA(tel)}?text=${encodeURIComponent(texto)}`; }
function mensajeRecordatorio(c, v) {
  return (S.cfg.mensajeWA || CFG_DEF.mensajeWA)
    .replaceAll('{cliente}', (c?.nombre || '').split(' ')[0] || '')
    .replaceAll('{negocio}', S.cfg.negocio || '')
    .replaceAll('{vehiculo}', nombreVeh(v))
    .replaceAll('{placa}', v?.placa ? ` (placa ${v.placa})` : '');
}

/* ---------- Router ---------- */
const vista = () => $('#vista');
const pintar = html => { vista().innerHTML = html; hidratarImgs(vista()); };
const rutas = [
  [/^\/?$/, vInicio, 'inicio'],
  [/^\/nuevo$/, vNuevoServicio, 'inicio'],
  [/^\/clientes$/, vClientes, 'clientes'],
  [/^\/cliente\/nuevo$/, p => vClienteForm(null, p), 'clientes'],
  [/^\/cliente\/([^/]+)\/editar$/, (id, p) => vClienteForm(id, p), 'clientes'],
  [/^\/cliente\/([^/]+)$/, vCliente, 'clientes'],
  [/^\/vehiculo\/nuevo\/([^/]+)$/, (cid, p) => vVehiculoForm(null, cid, p), 'clientes'],
  [/^\/vehiculo\/([^/]+)\/editar$/, (id, p) => vVehiculoForm(id, null, p), 'clientes'],
  [/^\/vehiculo\/([^/]+)$/, vVehiculo, 'clientes'],
  [/^\/servicio\/([^/]+)$/, vServicio, 'clientes'],
  [/^\/informe\/([^/]+)$/, vInforme, 'clientes'],
  [/^\/ajustes$/, vAjustes, 'ajustes']
];
let ultimaRuta = '';
async function router() {
  const h = (location.hash || '#/').slice(1);
  const [ruta, qs] = h.split('?');
  const params = Object.fromEntries(new URLSearchParams(qs || ''));
  for (const [re, fn, nav] of rutas) {
    const m = ruta.match(re);
    if (m) {
      $$('nav a').forEach(a => a.classList.toggle('activo', a.dataset.nav === nav));
      const misma = ruta === ultimaRuta; ultimaRuta = ruta;
      const y = window.scrollY;
      await fn(...m.slice(1), params);
      window.scrollTo(0, misma ? y : 0);
      return;
    }
  }
  location.hash = '#/';
}
const ir = h => { location.hash = h; };
const reemplazar = h => { history.replaceState(null, '', h); router(); };

/* ---------- Vista: Inicio ---------- */
function vInicio() {
  const recs = recordatorios();
  const ult = [...S.servicios].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || (b.actualizado || '').localeCompare(a.actualizado || '')).slice(0, 8);
  pintar(`
  <div class="fila entre" style="margin-bottom:16px">
    <h1>Hola, ${esc((S.cfg.negocio || '').split(' ')[0] || 'bienvenido')}</h1>
    <a class="btn pri grande" href="#/nuevo">${ICO.mas} Nuevo servicio</a>
  </div>
  ${!S.clientes.length ? `<div class="card aviso info fila entre"><span>¿Quieres ver cómo funciona? Carga clientes ficticios con historial y recordatorios.</span><button class="btn osc" id="demo">Cargar datos de demostración</button></div>` : ''}
  ${hayDemo() ? `<p class="aviso" style="margin:0 0 16px">Estás viendo <b>datos de demostración</b>. Puedes quitarlos en Ajustes antes de empezar a usar la app de verdad.</p>` : ''}
  <div class="card">
    <label>Buscar cliente, teléfono, placa o vehículo
      <input id="q" type="search" placeholder="Ej.: Carlos, 5555, P123ABC, Corolla" autocomplete="off">
    </label>
    <div id="res" class="lista"></div>
  </div>
  <div class="card">
    <div class="fila entre"><h2>Recordatorios de mantenimiento</h2><span class="chip">${recs.length}</span></div>
    ${recs.length ? recs.map(r => `
      <div class="recordatorio">
        <div class="txt">
          <b>${esc(r.c?.nombre || 'Cliente')}</b>
          <div class="sub">${esc(nombreVeh(r.v))}${r.v.placa ? ' · ' + esc(r.v.placa) : ''} · último servicio ${fmtFecha(r.s.fecha)}</div>
          <span class="chip ${r.dias < 0 ? 'vencido' : 'proximo'}">${r.dias < 0 ? `Vencido hace ${-r.dias} días` : r.dias === 0 ? 'Vence hoy' : `En ${r.dias} días`} (${fmtFecha(r.s.proximaFecha)})</span>
        </div>
        <div class="fila">
          ${r.c?.telefono ? `<a class="btn wa chico" target="_blank" rel="noopener" href="${esc(linkWA(r.c.telefono, mensajeRecordatorio(r.c, r.v)))}" data-contacto="${r.s.id}">${ICO.wa} WhatsApp</a>` : '<span class="sub">Sin teléfono</span>'}
          <button class="btn chico" data-hecho="${r.s.id}">Ya lo contacté</button>
          <button class="btn chico" data-posponer="${r.s.id}">Posponer 1 mes</button>
        </div>
      </div>`).join('') : '<p class="vacio">No hay mantenimientos por vencer. Todo al día.</p>'}
  </div>
  <div class="card">
    <h2 style="margin-bottom:6px">Últimos servicios</h2>
    <div class="lista">${ult.length ? ult.map(itemServicio).join('') : '<p class="vacio">Aún no hay servicios. Toca <b>Nuevo servicio</b> para empezar.</p>'}</div>
  </div>`);
  const bd = $('#demo'); if (bd) bd.onclick = async () => { bd.disabled = true; await cargarDemo(); toast('Datos de demostración cargados'); vInicio(); };
  const q = $('#q'), res = $('#res');
  q.oninput = () => { res.innerHTML = q.value.trim() ? resultadosBusqueda(q.value) : ''; };
  $$('[data-hecho]').forEach(b => b.onclick = async () => { const s = servicio(b.dataset.hecho); s.contactadoEl = hoy(); await guardar('servicios', s); toast('Marcado como contactado'); vInicio(); });
  $$('[data-posponer]').forEach(b => b.onclick = async () => { const s = servicio(b.dataset.posponer); s.proximaFecha = addMonths(hoy() > s.proximaFecha ? hoy() : s.proximaFecha, 1); await guardar('servicios', s); toast('Recordatorio pospuesto al ' + fmtFecha(s.proximaFecha)); vInicio(); });
  $$('[data-contacto]').forEach(a => a.addEventListener('click', async () => {
    const s = servicio(a.dataset.contacto);
    setTimeout(async () => { if (await modal('<h2>¿Se envió el mensaje?</h2><p class="sub">Si lo marcas como contactado, el recordatorio se quita de la lista.</p>', [{ txt: 'Todavía no', val: false }, { txt: 'Sí, contactado', cls: 'pri', val: true }])) { s.contactadoEl = hoy(); await guardar('servicios', s); vInicio(); } }, 600);
  }));
}
function itemServicio(s) {
  const v = vehiculo(s.vehiculoId), c = cliente(s.clienteId);
  const n = (s.items || []).filter(i => i.estado === 'realizado').length + (s.extras || []).length;
  if (s.historico) return `<a class="item" href="#/servicio/${s.id}"><div class="txt"><b>${esc(nombreVeh(v))}${v?.placa ? ' · ' + esc(v.placa) : ''}</b><div class="sub">${esc(c?.nombre || '')} · ${fmtFecha(s.fecha)} · ${fmtKm(s.km, U(v))} · ${n} tarea(s)</div></div><span class="chip sinregistro">Registro anterior</span></a>`;
  return `<a class="item" href="#/servicio/${s.id}"><div class="txt"><b>${esc(nombreVeh(v))}${v?.placa ? ' · ' + esc(v.placa) : ''}</b><div class="sub">${esc(c?.nombre || '')} · ${fmtFecha(s.fecha)} · ${fmtKm(s.km, U(v))} · ${n} trabajo${n === 1 ? '' : 's'}</div></div><span class="chip">Ver</span></a>`;
}
function resultadosBusqueda(q) {
  const t = q.toLowerCase().trim();
  const cs = S.clientes.filter(c => (c.nombre || '').toLowerCase().includes(t) || (c.telefono || '').replace(/\D/g, '').includes(t.replace(/\D/g, '') || '¬'));
  const vs = S.vehiculos.filter(v => [v.placa, v.marca, v.modelo, v.anio].join(' ').toLowerCase().includes(t));
  if (!cs.length && !vs.length) return '<p class="vacio">Sin resultados.</p>';
  return cs.slice(0, 8).map(c => `<a class="item" href="#/cliente/${c.id}"><div class="txt"><b>${esc(c.nombre)}</b><div class="sub">Cliente · ${esc(c.telefono || 'sin teléfono')} · ${vehiculosDe(c.id).length} vehículo(s)</div></div></a>`).join('')
    + vs.slice(0, 8).map(v => `<a class="item" href="#/vehiculo/${v.id}"><div class="txt"><b>${esc(nombreVeh(v))}${v.placa ? ' · ' + esc(v.placa) : ''}</b><div class="sub">Vehículo de ${esc(cliente(v.clienteId)?.nombre || '')}</div></div></a>`).join('');
}

/* ---------- Vista: Nuevo servicio (elegir cliente) ---------- */
function vNuevoServicio() {
  pintar(`
  <h1 style="margin-bottom:6px">Nuevo servicio</h1>
  <p class="sub" style="margin-top:0">Paso 1 de 3 · ¿Para qué cliente es?</p>
  <div class="card">
    <div class="fila"><label style="flex:1">Buscar cliente<input id="q" type="search" placeholder="Nombre o teléfono" autocomplete="off"></label>
    <a class="btn osc" href="#/cliente/nuevo?sig=servicio" style="align-self:flex-end">${ICO.mas} Cliente nuevo</a></div>
    <div id="lista" class="lista" style="margin-top:8px"></div>
  </div>`);
  const pintarLista = () => {
    const t = $('#q').value.toLowerCase().trim();
    const cs = S.clientes.filter(c => !t || (c.nombre || '').toLowerCase().includes(t) || (c.telefono || '').includes(t)).sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
    $('#lista').innerHTML = cs.length ? cs.map(c => `<a class="item" href="#/cliente/${c.id}?sig=servicio"><div class="txt"><b>${esc(c.nombre)}</b><div class="sub">${esc(c.telefono || '')} · ${vehiculosDe(c.id).map(nombreVeh).map(esc).join(', ') || 'sin vehículos'}</div></div><span class="chip">Elegir</span></a>`).join('') : '<p class="vacio">No hay clientes con ese nombre. Crea uno nuevo.</p>';
  };
  $('#q').oninput = pintarLista; pintarLista();
}

/* ---------- Vista: Clientes ---------- */
function vClientes() {
  pintar(`
  <div class="fila entre" style="margin-bottom:14px"><h1>Clientes</h1><a class="btn pri" href="#/cliente/nuevo">${ICO.mas} Nuevo cliente</a></div>
  <div class="card">
    <label>Buscar<input id="q" type="search" placeholder="Nombre o teléfono" autocomplete="off"></label>
    <div id="lista" class="lista" style="margin-top:8px"></div>
  </div>`);
  const pintarLista = () => {
    const t = $('#q').value.toLowerCase().trim();
    const cs = S.clientes.filter(c => !t || (c.nombre || '').toLowerCase().includes(t) || (c.telefono || '').includes(t)).sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
    $('#lista').innerHTML = cs.length ? cs.map(c => {
      const vs = vehiculosDe(c.id); const ns = S.servicios.filter(s => s.clienteId === c.id).length;
      return `<a class="item" href="#/cliente/${c.id}"><div class="txt"><b>${esc(c.nombre)}</b><div class="sub">${esc(c.telefono || 'sin teléfono')} · ${vs.length} vehículo(s) · ${ns} servicio(s)</div></div></a>`;
    }).join('') : '<p class="vacio">Aún no hay clientes.</p>';
  };
  $('#q').oninput = pintarLista; pintarLista();
}
function vClienteForm(id, params = {}) {
  const c = id ? cliente(id) : { id: uid(), nombre: '', telefono: '', correo: '', notas: '' };
  if (!c) return ir('#/clientes');
  pintar(`
  <h1 style="margin-bottom:14px">${id ? 'Editar cliente' : 'Nuevo cliente'}</h1>
  <form class="card col" id="f">
    <label>Nombre completo *<input name="nombre" required value="${esc(c.nombre)}" autocomplete="off"></label>
    <div class="grid2">
      <label>Teléfono / WhatsApp<input name="telefono" type="tel" inputmode="tel" value="${esc(c.telefono)}" placeholder="5555 5555"></label>
      <label>Correo (opcional)<input name="correo" type="email" value="${esc(c.correo)}"></label>
    </div>
    <label>Notas<textarea name="notas" placeholder="Dirección, referencias, forma de pago…">${esc(c.notas)}</textarea></label>
    <div class="fila"><button class="btn pri" type="submit">Guardar cliente</button><a class="btn" href="${id ? '#/cliente/' + id : '#/clientes'}">Cancelar</a></div>
  </form>`);
  $('#f').onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target);
    Object.assign(c, Object.fromEntries(fd)); c.nombre = c.nombre.trim();
    if (!c.creado) c.creado = new Date().toISOString();
    await guardar('clientes', c); toast('Cliente guardado');
    if (!id && params.sig === 'servicio') reemplazar('#/vehiculo/nuevo/' + c.id + '?sig=servicio');
    else reemplazar('#/cliente/' + c.id);
  };
}
function vCliente(id, params = {}) {
  const c = cliente(id); if (!c) return ir('#/clientes');
  const vs = vehiculosDe(id);
  const srv = S.servicios.filter(s => s.clienteId === id).sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  pintar(`
  ${params.sig === 'servicio' ? `<p class="sub" style="margin:0 0 6px">Nuevo servicio · Paso 2 de 3 · Elige el vehículo</p>` : ''}
  <div class="card">
    <div class="fila entre">
      <div><h1>${esc(c.nombre)}</h1><div class="sub">${esc(c.telefono || 'Sin teléfono')}${c.correo ? ' · ' + esc(c.correo) : ''}</div>${c.notas ? `<p class="sub">${esc(c.notas)}</p>` : ''}</div>
      <div class="fila">
        ${c.telefono ? `<a class="btn wa" target="_blank" rel="noopener" href="${esc(linkWA(c.telefono, `Hola ${c.nombre.split(' ')[0]}, le saluda ${S.cfg.negocio}.`))}">${ICO.wa} WhatsApp</a>` : ''}
        <a class="btn" href="#/cliente/${id}/editar">Editar</a>
      </div>
    </div>
  </div>
  <div class="fila entre" style="margin:6px 0 10px"><h2>Vehículos</h2><a class="btn osc" href="#/vehiculo/nuevo/${id}${params.sig ? '?sig=servicio' : ''}">${ICO.mas} Agregar vehículo</a></div>
  <div class="grid2" style="margin-bottom:16px">
    ${vs.length ? vs.map(v => { const u = serviciosDe(v.id)[0]; return `
      <div class="card" style="margin:0">
        <h3>${esc(nombreVeh(v))}</h3>
        <div class="sub">${v.placa ? 'Placa ' + esc(v.placa) + ' · ' : ''}${fmtKm(v.km, U(v))}</div>
        <div class="sub" style="margin:4px 0 12px">${u ? 'Último servicio: ' + fmtFecha(u.fecha) : 'Sin servicios aún'}</div>
        <div class="fila"><button class="btn pri" data-nuevo="${v.id}">${ICO.mas} Nuevo servicio</button><a class="btn" href="#/vehiculo/${v.id}">Ver vehículo</a></div>
      </div>`; }).join('') : '<div class="card vacio" style="margin:0">Este cliente no tiene vehículos. Agrega uno.</div>'}
  </div>
  <div class="card"><h2 style="margin-bottom:6px">Historial de servicios</h2><div class="lista">${srv.length ? srv.map(itemServicio).join('') : '<p class="vacio">Sin servicios registrados.</p>'}</div></div>
  ${!vs.length && !srv.length ? `<button class="btn peligro" id="del">Eliminar cliente</button>` : ''}`);
  $$('[data-nuevo]').forEach(b => b.onclick = () => nuevoServicio(b.dataset.nuevo));
  const del = $('#del'); if (del) del.onclick = async () => { if (await confirmar('¿Eliminar este cliente?')) { await borrar('clientes', id); ir('#/clientes'); } };
}

/* ---------- Vista: Vehículo ---------- */
function vVehiculoForm(id, cid, params = {}) {
  const v = id ? vehiculo(id) : { id: uid(), clienteId: cid, marca: '', modelo: '', anio: '', motor: '', combustible: 'Gasolina', transmision: 'Manual', placa: '', color: '', vin: '', km: '' };
  if (!v || !cliente(v.clienteId)) return ir('#/clientes');
  const anioAct = new Date().getFullYear();
  pintar(`
  ${params.sig === 'servicio' ? `<p class="sub" style="margin:0 0 6px">Nuevo servicio · Paso 2 de 3 · Datos del vehículo</p>` : ''}
  <h1 style="margin-bottom:4px">${id ? 'Editar vehículo' : 'Nuevo vehículo'}</h1>
  <p class="sub" style="margin-top:0">Cliente: ${esc(cliente(v.clienteId).nombre)}</p>
  <form class="card col" id="f">
    <div class="grid2">
      <label>Marca *<input name="marca" required value="${esc(v.marca)}" placeholder="Toyota" list="marcas" autocomplete="off"></label>
      <label>Modelo *<input name="modelo" required value="${esc(v.modelo)}" placeholder="Corolla" autocomplete="off"></label>
      <label>Año<input name="anio" type="number" inputmode="numeric" min="1950" max="${anioAct + 1}" value="${esc(v.anio)}"></label>
      <label>Motor<input name="motor" value="${esc(v.motor)}" placeholder="1.8L 4 cil."></label>
      <label>Combustible<select name="combustible">${['Gasolina', 'Diésel', 'Híbrido'].map(o => `<option ${v.combustible === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
      <label>Transmisión<select name="transmision">${['Manual', 'Automática', 'CVT'].map(o => `<option ${v.transmision === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
      <label>Placa<input name="placa" value="${esc(v.placa)}" placeholder="P123ABC" style="text-transform:uppercase"></label>
      <label>Color<input name="color" value="${esc(v.color)}"></label>
      <label>Odómetro actual<input name="km" type="number" inputmode="numeric" min="0" value="${esc(v.km)}"></label>
      <label>El odómetro marca<select name="unidad"><option value="km" ${U(v) === 'km' ? 'selected' : ''}>Kilómetros (km)</option><option value="mi" ${U(v) === 'mi' ? 'selected' : ''}>Millas (mi)</option></select></label>
      <label>VIN / chasis (opcional)<input name="vin" value="${esc(v.vin)}" style="text-transform:uppercase"></label>
    </div>
    ${id ? '' : `<p class="aviso info" style="margin:0">Al guardar, la app crea el <b>plan de mantenimiento base</b> según el tipo de combustible. Después lo puedes ajustar con el manual del fabricante${S.cfg.iaActiva ? ' o generarlo con IA' : ''}.</p>`}
    <div class="fila"><button class="btn pri" type="submit">${id ? 'Guardar cambios' : params.sig === 'servicio' ? 'Guardar y empezar servicio' : 'Guardar vehículo'}</button><a class="btn" href="${id ? '#/vehiculo/' + id : '#/cliente/' + v.clienteId}">Cancelar</a></div>
    ${id && !serviciosDe(id).length ? '<button type="button" class="btn peligro" id="del" style="align-self:flex-start">Eliminar vehículo</button>' : ''}
  </form>
  <datalist id="marcas">${['Toyota', 'Nissan', 'Mazda', 'Honda', 'Mitsubishi', 'Hyundai', 'Kia', 'Suzuki', 'Chevrolet', 'Ford', 'Isuzu', 'Volkswagen', 'BMW', 'Mercedes-Benz', 'Jeep', 'Subaru'].map(m => `<option value="${m}">`).join('')}</datalist>`);
  $('#f').onsubmit = async e => {
    e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target));
    fd.placa = (fd.placa || '').toUpperCase().trim(); fd.vin = (fd.vin || '').toUpperCase().trim();
    const nuevo = !id; const unidadAntes = U(v); Object.assign(v, fd);
    if (!nuevo && unidadAntes !== U(v) && (v.plan || []).length) {
      v.plan.forEach(t => { if (num(t.km)) t.km = U(v) === 'mi' ? aMillas(t.km) : aKm(t.km); });
      toast(`Intervalos del plan convertidos a ${U(v) === 'mi' ? 'millas' : 'kilómetros'}`, 3500);
    }
    if (nuevo) { v.plan = plantilla(v.combustible, U(v)); v.planOrigen = 'Plantilla base ' + v.combustible; v.enlaces = []; v.documentos = []; v.creado = new Date().toISOString(); }
    await guardar('vehiculos', v); toast('Vehículo guardado');
    if (nuevo && params.sig === 'servicio') {
      const q = await modal('<h2>¿Qué quieres registrar?</h2><p class="sub">Si el vehículo ya tuvo mantenimientos antes, regístralos primero: así la app sabe cuándo toca el próximo.</p>',
        [{ txt: 'Mantenimiento anterior', val: 'hist' }, { txt: 'Servicio de hoy', cls: 'pri', val: 'hoy' }]);
      if (q === 'hist') nuevoHistorico(v.id, true); else nuevoServicio(v.id, true);
    }
    else reemplazar('#/vehiculo/' + v.id + (nuevo ? '?tab=plan&nuevo=1' : ''));
  };
  const del = $('#del'); if (del) del.onclick = async () => { if (await confirmar('¿Eliminar este vehículo?')) { await borrar('vehiculos', id); ir('#/cliente/' + v.clienteId); } };
}

let tabVeh = 'plan';
function vVehiculo(id, params = {}) {
  const v = vehiculo(id); if (!v) return ir('#/clientes');
  const c = cliente(v.clienteId);
  if (params.tab) tabVeh = params.tab;
  const servs = serviciosDe(id);
  const an = analizarPlan(v, v.km, hoy());
  const nTocan = an.filter(a => a.estado === 'vencido' || a.estado === 'proximo').length;
  const iaOk = !!(S.cfg.iaActiva && S.cfg.iaKey);
  const tabs = { plan: 'Plan de mantenimiento', historial: `Historial (${servs.length})`, ayuda: 'Ayuda técnica' };
  let cuerpo = '';
  if (tabVeh === 'plan') cuerpo = `
    ${params.nuevo ? '<p class="aviso" style="margin-top:0">Se creó el plan base. Revisa los intervalos con el manual del fabricante y ajústalos si hace falta.</p>' : ''}
    ${!servs.length ? `<div class="aviso info fila entre" style="margin-bottom:12px"><span>¿Este vehículo ya tuvo mantenimientos? Regístralos para que la app calcule cuándo toca el próximo.</span><button class="btn chico osc" id="hist2">${ICO.mas} Registrar mantenimiento anterior</button></div>` : ''}
    <div class="fila entre" style="margin-bottom:8px">
      <div><h2>Plan de mantenimiento</h2><div class="sub">Origen: ${esc(v.planOrigen || 'Plantilla base')} · estado calculado a ${fmtKm(v.km, U(v))} y hoy</div></div>
      <div class="fila">
        <a class="btn chico" target="_blank" rel="noopener" href="${esc(urlBusqueda(v, 'plan de mantenimiento programa de servicio fabricante'))}">${ICO.buscar} Buscar plan oficial</a>
        <button class="btn chico osc" id="ia" ${S.cfg.iaActiva && S.cfg.iaKey ? '' : 'disabled title="Actívalo en Ajustes"'}>${ICO.ia} Generar con IA</button>
      </div>
    </div>
    <div class="aviso info" style="margin-bottom:12px">
      ${v.planOficial ? `<div class="fila entre"><div><b>Plan oficial cargado:</b> ${esc(v.planOficial.nombre)}<div class="sub" style="color:inherit">Ábrelo y ajusta los intervalos de la tabla según el documento${iaOk ? ', o deja que la IA lo lea por ti' : ''}.</div></div>
        <div class="fila"><button class="btn chico" id="verplan">${ICO.doc} Ver PDF</button>${iaOk ? `<button class="btn chico osc" id="iapdf">${ICO.ia} Llenar plan desde el PDF</button>` : ''}<button class="btn chico" id="quitarplan" aria-label="Quitar PDF del plan oficial">${ICO.x}</button></div></div>`
      : `<div class="fila entre"><span>¿Descargaste el plan oficial del fabricante? Cárgalo aquí para tenerlo a mano en este vehículo.</span>
        <label class="btn chico osc" style="flex-direction:row">${ICO.mas} Cargar PDF del plan oficial<input type="file" id="planpdf" accept="application/pdf,image/*" hidden></label></div>`}
    </div>
    ${iaOk ? '' : '<p class="sub" style="margin-top:0">Con la IA activada en Ajustes, la app puede leer el PDF y llenar el plan automáticamente.</p>'}
    <div class="scroll"><table class="tabla">
      <thead><tr><th>Tarea</th><th style="width:110px">Cada (${U(v)})</th><th style="width:96px">Cada (meses)</th><th style="width:150px">Estado</th><th style="width:44px"></th></tr></thead>
      <tbody>${an.map((a, i) => `<tr>
        <td><input data-plan="${i}" data-campo="tarea" value="${esc(a.t.tarea)}" aria-label="Tarea"></td>
        <td><input data-plan="${i}" data-campo="km" type="number" inputmode="numeric" value="${esc(a.t.km)}" aria-label="Intervalo en ${U(v)}"></td>
        <td><input data-plan="${i}" data-campo="meses" type="number" inputmode="numeric" value="${esc(a.t.meses)}" aria-label="Intervalo en meses"></td>
        <td><span class="chip ${a.estado}">${ETQ_PLAN[a.estado]}</span><div class="sub" style="font-size:12px">${esc(a.detalle)}</div></td>
        <td><button class="btn chico" data-quitar="${i}" aria-label="Quitar tarea">${ICO.x}</button></td></tr>`).join('')}</tbody>
    </table></div>
    <div class="fila" style="margin-top:12px"><button class="btn" id="agregar">${ICO.mas} Agregar tarea</button><button class="btn" id="restablecer">Restablecer plantilla base</button><span id="estado-guardado" class="estado-guardado"></span></div>`;
  else if (tabVeh === 'historial') cuerpo = `<h2 style="margin-bottom:6px">Historial de servicios</h2><div class="lista">${servs.length ? servs.map(itemServicio).join('') : '<p class="vacio">Sin servicios registrados.</p>'}</div>`;
  else cuerpo = vistaAyuda(v);

  pintar(`
  <div class="card">
    <div class="fila entre">
      <div>
        <h1>${esc(nombreVeh(v))}</h1>
        <div class="sub">${v.placa ? 'Placa <b>' + esc(v.placa) + '</b> · ' : ''}${fmtKm(v.km, U(v))} · ${esc(v.combustible || '')} · ${esc(v.transmision || '')}${v.motor ? ' · ' + esc(v.motor) : ''}${v.color ? ' · ' + esc(v.color) : ''}</div>
        <div class="sub">Dueño: <a href="#/cliente/${c?.id}">${esc(c?.nombre || '')}</a></div>
        ${nTocan ? `<span class="chip proximo" style="margin-top:6px">${nTocan} tarea(s) del plan tocan pronto</span>` : ''}
      </div>
      <div class="fila"><button class="btn pri grande" id="nuevo">${ICO.mas} Nuevo servicio</button><button class="btn" id="hist">Registrar mantenimiento anterior</button><a class="btn" href="#/vehiculo/${id}/editar">Editar</a></div>
    </div>
  </div>
  <div class="tabs" role="tablist">${Object.entries(tabs).map(([k, t]) => `<button role="tab" aria-selected="${k === tabVeh}" class="${k === tabVeh ? 'activo' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>
  <div class="card">${cuerpo}</div>`);

  $('#nuevo').onclick = () => nuevoServicio(id);
  $('#hist').onclick = () => nuevoHistorico(id);
  const h2 = $('#hist2'); if (h2) h2.onclick = () => nuevoHistorico(id);
  $$('[data-tab]').forEach(b => b.onclick = () => { tabVeh = b.dataset.tab; reemplazar('#/vehiculo/' + id); });
  if (tabVeh === 'plan') {
    $$('[data-plan]').forEach(inp => inp.oninput = () => {
      const t = v.plan[+inp.dataset.plan]; const k = inp.dataset.campo;
      t[k] = k === 'tarea' ? inp.value : (inp.value === '' ? '' : Number(inp.value));
      guardarLuego('vehiculos', v);
    });
    $$('[data-quitar]').forEach(b => b.onclick = async () => { const i = +b.dataset.quitar; if (!await confirmar(`¿Quitar "${v.plan[i].tarea}" del plan?`)) return; v.plan.splice(i, 1); await guardar('vehiculos', v); vVehiculo(id); });
    $('#agregar').onclick = async () => { v.plan.push({ id: uid(), tarea: 'Nueva tarea', km: 10000, meses: 12 }); await guardar('vehiculos', v); vVehiculo(id); $$('[data-campo="tarea"]').at(-1)?.select(); };
    $('#restablecer').onclick = async () => { if (!await confirmar('Se reemplazará el plan actual por la plantilla base. El historial no se pierde, pero las tareas quitadas o editadas volverán al valor base. ¿Continuar?')) return; v.plan = plantilla(v.combustible, U(v)); v.planOrigen = 'Plantilla base ' + v.combustible; await guardar('vehiculos', v); vVehiculo(id); };
    $('#ia').onclick = () => planConIA(v);
    const pp = $('#planpdf'); if (pp) pp.onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      const idA = await guardarArchivo(f, f.name); v.planOficial = { id: idA, nombre: f.name }; await guardar('vehiculos', v); toast('Plan oficial guardado'); vVehiculo(id);
    };
    const vp = $('#verplan'); if (vp) vp.onclick = async () => {
      const u = await urlArchivo(v.planOficial.id); let w = null; try { w = u && window.open(u, '_blank'); } catch { }
      if (!w) { const a = await dbGet('archivos', v.planOficial.id); if (a) descargar(a.blob, v.planOficial.nombre); }
    };
    const ip = $('#iapdf'); if (ip) ip.onclick = async () => { const a = await dbGet('archivos', v.planOficial.id); if (a) planConIA(v, a); };
    const qp = $('#quitarplan'); if (qp) qp.onclick = async () => { if (!await confirmar('¿Quitar el PDF del plan oficial? Las tareas del plan no cambian.')) return; await borrarArchivo(v.planOficial.id); delete v.planOficial; await guardar('vehiculos', v); vVehiculo(id); };
  }
  if (tabVeh === 'ayuda') conectarAyuda(v);
}

/* Ayuda técnica: búsquedas armadas, enlaces y documentos guardados */
function urlBusqueda(v, extra) { return 'https://www.google.com/search?q=' + encodeURIComponent([v.marca, v.modelo, v.anio, v.motor, extra].filter(Boolean).join(' ')); }
const BUSQUEDAS = [
  ['Manual de reparación', 'manual de taller reparación pdf'],
  ['Diagrama eléctrico', 'diagrama eléctrico'],
  ['Fallas comunes', 'fallas comunes problemas solución'],
  ['Plan de mantenimiento', 'plan de mantenimiento fabricante'],
  ['Torques de apriete', 'torque specs especificaciones apriete'],
  ['Capacidades de fluidos', 'capacidad aceite refrigerante transmisión'],
  ['Ubicación de fusibles', 'caja de fusibles diagrama'],
  ['Códigos OBD2', 'código OBD2']
];
function vistaAyuda(v) {
  return `
  <h2>Ayuda técnica</h2>
  <p class="sub">Búsquedas armadas con los datos del vehículo. Se abren en el navegador.</p>
  <div class="fila" style="margin-bottom:12px">${BUSQUEDAS.map(([t, q]) => `<a class="btn chico" target="_blank" rel="noopener" href="${esc(urlBusqueda(v, q))}">${ICO.buscar} ${t}</a>`).join('')}
    <a class="btn chico" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(nombreVeh(v) + ' reparación')}">${ICO.buscar} Videos</a></div>
  <div class="fila"><label style="flex:1">Buscar una falla o pieza específica<input id="qlibre" placeholder="Ej.: no enciende luz de check engine P0420"></label><a class="btn osc" id="blibre" target="_blank" rel="noopener" style="align-self:flex-end">${ICO.buscar} Buscar</a></div>
  <h3 style="margin-top:22px">Enlaces guardados</h3>
  <div class="lista">${(v.enlaces || []).map((e, i) => `<div class="item"><div class="txt"><a href="${esc(e.url)}" target="_blank" rel="noopener"><b>${esc(e.titulo || e.url)}</b></a><div class="sub" style="overflow-wrap:anywhere">${esc(e.url)}</div></div><button class="btn chico" data-quitarenlace="${i}" aria-label="Quitar enlace">${ICO.x}</button></div>`).join('') || '<p class="sub">Guarda aquí los enlaces útiles para no volver a buscarlos.</p>'}</div>
  <div class="grid2" style="margin-top:8px"><label>Título<input id="etit" placeholder="Diagrama de arranque"></label><label>Enlace (URL)<input id="eurl" type="url" inputmode="url" placeholder="https://…"></label></div>
  <button class="btn" id="eadd" style="margin-top:8px">${ICO.mas} Guardar enlace</button>
  <h3 style="margin-top:22px">Documentos guardados (PDF, imágenes)</h3>
  <div class="lista">${(v.documentos || []).map((d, i) => `<div class="item"><div class="txt"><b>${esc(d.nombre)}</b></div><button class="btn chico" data-abrirdoc="${d.id}">${ICO.doc} Abrir</button><button class="btn chico" data-quitardoc="${i}" aria-label="Quitar documento">${ICO.x}</button></div>`).join('') || '<p class="sub">Puedes guardar manuales o diagramas descargados para verlos sin internet.</p>'}</div>
  <label class="btn" style="margin-top:8px;display:inline-flex;flex-direction:row">${ICO.mas} Agregar documento<input id="docin" type="file" accept="application/pdf,image/*" multiple hidden></label>`;
}
function conectarAyuda(v) {
  const act = () => { $('#blibre').href = urlBusqueda(v, $('#qlibre').value.trim() || 'manual'); };
  $('#qlibre').oninput = act; act();
  $('#eadd').onclick = async () => {
    let url = $('#eurl').value.trim(); if (!url) return toast('Escribe el enlace');
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    v.enlaces = v.enlaces || []; v.enlaces.push({ titulo: $('#etit').value.trim(), url }); await guardar('vehiculos', v); vVehiculo(v.id);
  };
  $$('[data-quitarenlace]').forEach(b => b.onclick = async () => { v.enlaces.splice(+b.dataset.quitarenlace, 1); await guardar('vehiculos', v); vVehiculo(v.id); });
  $('#docin').onchange = async e => {
    v.documentos = v.documentos || [];
    for (const f of e.target.files) { const id = await guardarArchivo(f, f.name); v.documentos.push({ id, nombre: f.name }); }
    await guardar('vehiculos', v); toast('Documento guardado'); vVehiculo(v.id);
  };
  $$('[data-abrirdoc]').forEach(b => b.onclick = async () => {
    const u = await urlArchivo(b.dataset.abrirdoc); let w = null; try { w = u && window.open(u, '_blank'); } catch { }
    if (!w) { const a = await dbGet('archivos', b.dataset.abrirdoc); if (a) descargar(a.blob, a.nombre || 'documento.pdf'); }
  });
  $$('[data-quitardoc]').forEach(b => b.onclick = async () => { const i = +b.dataset.quitardoc; if (!await confirmar('¿Quitar este documento?')) return; await borrarArchivo(v.documentos[i].id); v.documentos.splice(i, 1); await guardar('vehiculos', v); vVehiculo(v.id); });
}

/* Plan con IA (opcional, se activa en Ajustes) */
async function generarPlanIA(v, archivo) {
  const unidad = U(v) === 'mi' ? 'millas' : 'kilómetros';
  const datos = `${nombreVeh(v)}, motor ${v.motor || 'no especificado'}, combustible ${v.combustible}, transmisión ${v.transmision}`;
  const formato = `Responde SOLO con un arreglo JSON, sin ningún otro texto, de objetos con esta forma: {"tarea": "descripción corta en español", "km": intervalo en ${unidad} (número, 0 si no aplica), "meses": intervalo en meses (número, 0 si no aplica)}. Máximo 25 tareas.`;
  let content;
  if (archivo) {
    const b64 = (await blobADataURL(archivo.blob)).split(',')[1];
    const esPDF = (archivo.tipo || archivo.blob.type || '').includes('pdf');
    content = [
      esPDF ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: b64 } }
        : { type: 'image', source: { type: 'base64', media_type: archivo.blob.type || 'image/jpeg', data: b64 } },
      { type: 'text', text: `El documento adjunto es el plan de mantenimiento oficial del fabricante para este vehículo: ${datos}. Extrae las tareas de mantenimiento preventivo con sus intervalos tal como aparecen en el documento (si el documento trae condiciones normales y severas, usa las de uso severo). Si los intervalos están en otra unidad, conviértelos a ${unidad}. ${formato}` }
    ];
  } else {
    content = `Eres un asesor técnico automotriz. Indica el plan de mantenimiento preventivo recomendado por el fabricante para este vehículo: ${datos}. Considera uso en Guatemala (calor, polvo, tráfico: condiciones severas). ${formato}`;
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': S.cfg.iaKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: S.cfg.iaModelo || CFG_DEF.iaModelo, max_tokens: 4000, messages: [{ role: 'user', content }] })
  });
  if (!r.ok) { let m = ''; try { m = (await r.json()).error?.message || ''; } catch { } throw new Error(`Error ${r.status}${m ? ': ' + m : ''}`); }
  const j = await r.json();
  const txt = (j.content || []).map(c => c.text || '').join('');
  const m = txt.match(/\[[\s\S]*\]/); if (!m) throw new Error('La respuesta no trae un plan reconocible.');
  return JSON.parse(m[0]).filter(x => x && x.tarea).map(x => ({ id: uid(), tarea: String(x.tarea), km: Number(x.km) || 0, meses: Number(x.meses) || 0 }));
}
async function planConIA(v, archivo) {
  if (!navigator.onLine) return toast('Se necesita internet para usar la IA');
  toast(archivo ? 'La IA está leyendo el PDF…' : 'Consultando a la IA…', 30000);
  let plan;
  try { plan = await generarPlanIA(v, archivo); } catch (e) { toast('No se pudo generar: ' + e.message, 5000); return; }
  toast('Plan recibido', 1500);
  const html = `<h2>${archivo ? 'Plan leído del PDF' : 'Plan sugerido por IA'}</h2><p class="aviso" style="font-size:14px">Revísalo antes de guardarlo: la IA puede equivocarse en algún intervalo.</p>
    <table class="tabla"><thead><tr><th>Tarea</th><th>${U(v)}</th><th>meses</th></tr></thead><tbody>${plan.map(t => `<tr><td>${esc(t.tarea)}</td><td>${t.km ? t.km.toLocaleString('es-GT') : '—'}</td><td>${t.meses || '—'}</td></tr>`).join('')}</tbody></table>`;
  const r = await modal(html, [{ txt: 'Cancelar', val: null }, { txt: 'Agregar solo las nuevas', val: 'agregar' }, { txt: 'Reemplazar plan', cls: 'pri', val: 'reemplazar' }]);
  if (!r) return;
  if (r === 'reemplazar') v.plan = plan;
  else { const ex = new Set(v.plan.map(t => t.tarea.toLowerCase())); v.plan.push(...plan.filter(t => !ex.has(t.tarea.toLowerCase()))); }
  v.planOrigen = (archivo ? 'PDF oficial leído con IA' : 'IA') + ' (' + fmtFecha(hoy()) + '), revisado'; await guardar('vehiculos', v); toast('Plan actualizado'); vVehiculo(v.id);
}

/* ---------- Servicio ---------- */
const SECCIONES = {
  checklist: 'Check-list de mantenimiento', trabajos: 'Reparaciones y otros trabajos', costos: 'Costos y total',
  recomendaciones: 'Recomendaciones', obsGenerales: 'Observaciones generales', proximo: 'Próximo mantenimiento',
  fotos: 'Fotos', cuenta: 'Datos para depósito'
};
function secciones(s) {
  const def = { checklist: true, trabajos: true, costos: s.mostrarPrecios !== false, recomendaciones: true, obsGenerales: true, proximo: true, fotos: true, cuenta: false };
  return { ...def, ...(s.secciones || {}) };
}
function arrastreDe(prev) {
  if (!prev) return null;
  const items = (prev.items || []).filter(i => i.estado !== 'realizado').map(i => ({ planId: i.planId, tarea: i.tarea, estado: i.estado, nota: i.nota || '' }));
  const obs = [prev.observaciones, prev.obsGenerales].filter(x => (x || '').trim()).join('\n\n');
  if (!items.length && !obs) return null;
  return { servicioId: prev.id, fecha: prev.fecha, km: prev.km, items, obs };
}
const leerMonto = txt => {
  let t = String(txt || '').replace(/[^\d.,]/g, '');
  if (t.includes('.') && t.includes(',')) t = t.replace(/,/g, '');
  else if (t.includes(',')) t = t.replace(',', '.');
  const n = parseFloat(t); return isNaN(n) ? '' : Math.round(n * 100) / 100;
};
async function nuevoServicio(vid, reemplazarRuta) {
  const v = vehiculo(vid); const f = hoy();
  const previo = arrastreDe(serviciosDe(vid)[0]);
  const items = analizarPlan(v, v.km, f).filter(a => a.sugerir).map(a => ({ planId: a.t.id, tarea: a.t.tarea, estado: 'pendiente', nota: '' }));
  // Lo que quedó sin hacer o con "requiere atención" en el servicio anterior va primero, con su nota
  if (previo) for (const p of [...previo.items].reverse()) {
    if (!(v.plan || []).some(t => t.id === p.planId)) continue;
    const notaPrev = `${ESTADOS[p.estado]} el ${fmtFecha(previo.fecha)}${p.nota ? ': ' + p.nota : ''}`;
    const i = items.findIndex(x => x.planId === p.planId);
    if (i >= 0) { const [it] = items.splice(i, 1); it.notaPrev = notaPrev; items.unshift(it); }
    else items.unshift({ planId: p.planId, tarea: p.tarea, estado: 'pendiente', nota: '', notaPrev });
  }
  const meses = Number(S.cfg.mesesRecordatorio) || 6;
  const s = {
    id: uid(), vehiculoId: vid, clienteId: v.clienteId, fecha: f, km: v.km ?? '', items, previo,
    extras: [], costos: [], fotos: [], observaciones: '', obsGenerales: '', meses, proximaFecha: addMonths(f, meses),
    secciones: {}, cuentasSel: null, creado: new Date().toISOString()
  };
  await guardar('servicios', s);
  const h = '#/servicio/' + s.id + '?nuevo=1';
  if (reemplazarRuta) reemplazar(h); else ir(h);
}
const ETQ_FOTO = ['Factura', 'Pieza dañada', 'Pieza nueva', 'Antes', 'Después', 'Otro'];
function vServicio(id, params = {}) {
  const s = servicio(id); if (!s) return ir('#/');
  if (s.historico) return vHistorico(s, params);
  const v = vehiculo(s.vehiculoId), c = cliente(s.clienteId);
  if (!v) return ir('#/');
  const u = U(v);
  const an = analizarPlan(v, s.km, s.fecha, s.id);
  const enLista = new Set(s.items.map(i => i.planId));
  const otras = an.filter(a => !enLista.has(a.t.id));
  const total = (s.costos || []).reduce((t, x) => t + (Number(x.monto) || 0), 0);
  const hechos = s.items.filter(i => i.estado !== 'pendiente').length;
  const pv = s.previo;
  pintar(`
  ${params.nuevo ? `<p class="sub" style="margin:0 0 6px">Nuevo servicio · Paso 3 de 3 · Registra el trabajo</p>` : ''}
  <div class="card">
    <h1>Servicio · ${esc(nombreVeh(v))}</h1>
    <div class="sub">${v.placa ? 'Placa ' + esc(v.placa) + ' · ' : ''}<a href="#/cliente/${c?.id}">${esc(c?.nombre || '')}</a> · <a href="#/vehiculo/${v.id}">ver vehículo</a></div>
    <div class="grid2" style="margin-top:12px">
      <label>Fecha<input type="date" id="fecha" value="${esc(s.fecha)}"></label>
      <label>Odómetro al ingresar (${u})<input type="number" inputmode="numeric" id="km" value="${esc(s.km)}" placeholder="Ej.: 125000"></label>
    </div>
  </div>

  ${pv ? `<div class="card" style="border-color:#f3c08c;background:#fff8f0">
    <h2>Pendientes del servicio anterior</h2>
    <div class="sub">Servicio del ${fmtFecha(pv.fecha)} · ${fmtKm(pv.km, u)}</div>
    ${pv.items.length ? `<ul style="margin:10px 0 0;padding-left:20px">${pv.items.map(p => `<li style="margin-bottom:4px"><b>${esc(p.tarea)}</b> — <span class="est-${p.estado}">${ESTADOS[p.estado]}</span>${p.nota ? ': ' + esc(p.nota) : ''}</li>`).join('')}</ul>
      <p class="sub" style="margin:8px 0 0">Estas tareas aparecen primero en el check-list.</p>` : ''}
    ${pv.obs ? `<p style="margin:10px 0 0;white-space:pre-line"><b>Notas que se dejaron:</b> ${esc(pv.obs)}</p>` : ''}
  </div>` : ''}

  <div class="card">
    <div class="fila entre"><div><h2>Check-list del plan de mantenimiento</h2><div class="sub">${hechos} de ${s.items.length} revisadas · sugeridas por ${u === 'mi' ? 'millaje' : 'kilometraje'} y fecha</div></div>
      <button class="btn chico" id="resug">Actualizar sugerencias</button></div>
    <div style="margin-top:12px">
    ${s.items.length ? s.items.map((it, i) => { const a = an.find(x => x.t.id === it.planId); return `
      <div class="check ${it.estado}">
        <div class="fila entre"><div style="flex:1;min-width:200px"><b>${esc(it.tarea)}</b>${a ? ` <span class="chip ${a.estado}">${ETQ_PLAN[a.estado]}</span><div class="sub" style="font-size:13px">${esc(a.detalle)}</div>` : ''}
          ${it.notaPrev ? `<div style="font-size:13px;color:var(--warn);font-weight:600;margin-top:2px">Servicio anterior: ${esc(it.notaPrev)}</div>` : ''}</div>
          <button class="btn chico" data-quitaritem="${i}" aria-label="Quitar del check-list">${ICO.x}</button></div>
        <div class="seg" role="group" aria-label="Estado">
          ${['realizado', 'atencion', 'no'].map(e => `<button class="${e} ${it.estado === e ? 'on' : ''}" data-estado="${i}" data-val="${e}" aria-pressed="${it.estado === e}">${{ realizado: '✓ Realizado', atencion: '! Requiere atención', no: '— No realizado' }[e]}</button>`).join('')}
        </div>
        <input data-nota="${i}" value="${esc(it.nota)}" placeholder="Nota (opcional): marca de aceite, medida de pastillas, etc.">
      </div>`; }).join('') : '<p class="vacio">No hay tareas sugeridas. Puedes agregar del plan abajo.</p>'}
    </div>
    ${otras.length ? `<label style="margin-top:6px">Agregar otra tarea del plan<select id="addplan"><option value="">Elegir…</option>${otras.map(a => `<option value="${a.t.id}">${esc(a.t.tarea)} (${ETQ_PLAN[a.estado]})</option>`).join('')}</select></label>` : ''}
  </div>

  <div class="card">
    <h2>Reparaciones y otros trabajos</h2>
    <div class="col" style="margin-top:10px">
    ${(s.extras || []).map((x, i) => `<div class="fila"><select data-extipo="${i}" style="width:170px" aria-label="Tipo de trabajo">${['Reparación', 'Mantenimiento', 'Diagnóstico', 'Revisión'].map(o => `<option ${x.tipo === o ? 'selected' : ''}>${o}</option>`).join('')}</select>
      <input data-exdesc="${i}" value="${esc(x.desc)}" placeholder="Ej.: Cambio de bomba de agua" style="flex:1;min-width:200px" aria-label="Descripción"><button class="btn chico" data-quitarex="${i}" aria-label="Quitar trabajo">${ICO.x}</button></div>`).join('')}
    </div>
    <button class="btn" id="addex" style="margin-top:10px">${ICO.mas} Agregar trabajo</button>
  </div>

  <div class="card">
    <div class="fila entre"><h2>Costos</h2><b style="font-size:19px" id="total">Total: ${fmtQ(total)}</b></div>
    <div class="col" style="margin-top:10px">
    ${(s.costos || []).map((x, i) => `<div class="fila"><select data-cotipo="${i}" style="width:160px" aria-label="Tipo de costo">${['Repuesto', 'Mano de obra', 'Otro'].map(o => `<option ${x.tipo === o ? 'selected' : ''}>${o}</option>`).join('')}</select>
      <input data-coconc="${i}" value="${esc(x.concepto)}" placeholder="Concepto" style="flex:1;min-width:180px" aria-label="Concepto">
      <input data-comonto="${i}" type="text" inputmode="decimal" value="${x.monto === '' || x.monto == null ? '' : esc(x.monto)}" placeholder="Q 0.00" style="width:130px;text-align:right" aria-label="Monto en quetzales">
      <button class="btn chico" data-quitarco="${i}" aria-label="Quitar costo">${ICO.x}</button></div>`).join('')}
    </div>
    <div class="fila" style="margin-top:10px"><button class="btn" data-addco="Repuesto">${ICO.mas} Repuesto</button><button class="btn" data-addco="Mano de obra">${ICO.mas} Mano de obra</button></div>
  </div>

  <div class="card">
    <h2>Fotos</h2><p class="sub" style="margin-top:4px">Facturas, piezas dañadas y piezas nuevas.</p>
    <div class="fotos">${(s.fotos || []).map((f, i) => `<div class="foto"><img data-archivo="${f.id}" alt="${esc(f.etiqueta)}"><div class="pie">
      <select data-fotoetq="${i}" aria-label="Tipo de foto">${ETQ_FOTO.map(o => `<option ${f.etiqueta === o ? 'selected' : ''}>${o}</option>`).join('')}</select>
      <input data-fotodesc="${i}" value="${esc(f.desc || '')}" placeholder="Descripción" style="min-height:38px;padding:6px 8px;font-size:14px" aria-label="Descripción de la foto">
      <button class="btn chico peligro" data-quitarfoto="${i}">Quitar</button></div></div>`).join('')}</div>
    <div class="fila" style="margin-top:12px">
      <label class="btn osc" style="flex-direction:row">${ICO.camara} Tomar foto<input type="file" accept="image/*" capture="environment" id="foto-cam" hidden></label>
      <label class="btn" style="flex-direction:row">${ICO.mas} Desde galería<input type="file" accept="image/*" multiple id="foto-gal" hidden></label>
    </div>
  </div>

  <div class="card">
    <h2>Recomendaciones para el cliente</h2>
    <p class="sub" style="margin-top:4px">Lo puntual: piezas por cambiar pronto, cuidados, próximos pasos.</p>
    <textarea id="obs" placeholder="Ej.: Cambiar pastillas traseras en la próxima visita.">${esc(s.observaciones)}</textarea>
  </div>

  <div class="card">
    <h2>Observaciones generales</h2>
    <p class="sub" style="margin-top:4px">Espacio libre para detallar el trabajo: diagnóstico, cómo se encontró el vehículo, pruebas realizadas, etc.</p>
    <textarea id="obsg" style="min-height:220px" placeholder="Escribe con todo el detalle que necesites…">${esc(s.obsGenerales || '')}</textarea>
  </div>

  <div class="card">
    <h2>Próximo mantenimiento</h2>
    <div class="grid2" style="margin-top:10px">
      <label>Recordar en (meses)<input type="number" inputmode="numeric" min="1" max="36" id="meses" value="${esc(s.meses)}"></label>
      <label>Fecha del recordatorio<input type="date" id="proxf" value="${esc(s.proximaFecha)}"></label>
    </div>
    ${s.contactadoEl ? `<p class="sub">Cliente contactado el ${fmtFecha(s.contactadoEl)}. <button class="btn chico" id="reactivar">Volver a recordar</button></p>` : ''}
  </div>
  <button class="btn peligro" id="delserv">Eliminar servicio</button>

  <div class="barra-acciones">
    <span id="estado-guardado" class="estado-guardado">Guardado ✓</span>
    <a class="btn pri grande" href="#/informe/${s.id}">${ICO.doc} Ver informe</a>
  </div>`);

  const save = () => guardarLuego('servicios', s);
  const redraw = async () => { await guardar('servicios', s); vServicio(id, params); };
  $('#fecha').onchange = e => { s.fecha = e.target.value; s.proximaFecha = addMonths(s.fecha, s.meses); redraw(); };
  $('#km').onchange = async e => {
    s.km = e.target.value === '' ? '' : Number(e.target.value);
    if (num(s.km) != null && (num(v.km) == null || s.km > num(v.km))) { v.km = s.km; await guardar('vehiculos', v); }
    redraw();
  };
  $('#resug').onclick = async () => {
    const nuevas = analizarPlan(v, s.km, s.fecha, s.id).filter(a => a.sugerir && !s.items.some(i => i.planId === a.t.id));
    s.items.push(...nuevas.map(a => ({ planId: a.t.id, tarea: a.t.tarea, estado: 'pendiente', nota: '' })));
    toast(nuevas.length ? `Se agregaron ${nuevas.length} tarea(s)` : 'No hay nuevas sugerencias'); redraw();
  };
  $$('[data-estado]').forEach(b => b.onclick = () => { const it = s.items[+b.dataset.estado]; it.estado = it.estado === b.dataset.val ? 'pendiente' : b.dataset.val; redraw(); });
  $$('[data-nota]').forEach(inp => inp.oninput = () => { s.items[+inp.dataset.nota].nota = inp.value; save(); });
  $$('[data-quitaritem]').forEach(b => b.onclick = () => { s.items.splice(+b.dataset.quitaritem, 1); redraw(); });
  const ap = $('#addplan'); if (ap) ap.onchange = () => { const a = an.find(x => x.t.id === ap.value); if (a) { s.items.push({ planId: a.t.id, tarea: a.t.tarea, estado: 'pendiente', nota: '' }); redraw(); } };
  $('#addex').onclick = () => { s.extras.push({ tipo: 'Reparación', desc: '' }); redraw().then(() => $$('[data-exdesc]').at(-1)?.focus()); };
  $$('[data-extipo]').forEach(x => x.onchange = () => { s.extras[+x.dataset.extipo].tipo = x.value; save(); });
  $$('[data-exdesc]').forEach(x => x.oninput = () => { s.extras[+x.dataset.exdesc].desc = x.value; save(); });
  $$('[data-quitarex]').forEach(b => b.onclick = () => { s.extras.splice(+b.dataset.quitarex, 1); redraw(); });
  $$('[data-addco]').forEach(b => b.onclick = () => { s.costos.push({ tipo: b.dataset.addco, concepto: '', monto: '' }); redraw().then(() => $$('[data-coconc]').at(-1)?.focus()); });
  $$('[data-cotipo]').forEach(x => x.onchange = () => { s.costos[+x.dataset.cotipo].tipo = x.value; save(); });
  $$('[data-coconc]').forEach(x => x.oninput = () => { s.costos[+x.dataset.coconc].concepto = x.value; save(); });
  const recalcular = () => { $('#total').textContent = 'Total: ' + fmtQ((s.costos || []).reduce((t, x) => t + (Number(x.monto) || 0), 0)); };
  $$('[data-comonto]').forEach(x => {
    x.oninput = () => { s.costos[+x.dataset.comonto].monto = leerMonto(x.value); recalcular(); save(); };
    x.onchange = () => { const m = s.costos[+x.dataset.comonto].monto; x.value = m === '' ? '' : m.toFixed(2); };
  });
  $$('[data-quitarco]').forEach(b => b.onclick = () => { s.costos.splice(+b.dataset.quitarco, 1); redraw(); });
  const subir = async files => {
    if (!files.length) return; toast('Guardando foto(s)…');
    for (const f of files) { const blob = await comprimir(f); const fid = await guardarArchivo(blob, f.name); s.fotos.push({ id: fid, etiqueta: 'Pieza dañada', desc: '' }); }
    toast('Foto(s) agregadas'); redraw();
  };
  $('#foto-cam').onchange = e => subir([...e.target.files]);
  $('#foto-gal').onchange = e => subir([...e.target.files]);
  $$('[data-fotoetq]').forEach(x => x.onchange = () => { s.fotos[+x.dataset.fotoetq].etiqueta = x.value; save(); });
  $$('[data-fotodesc]').forEach(x => x.oninput = () => { s.fotos[+x.dataset.fotodesc].desc = x.value; save(); });
  $$('[data-quitarfoto]').forEach(b => b.onclick = async () => { if (!await confirmar('¿Quitar esta foto?')) return; const [f] = s.fotos.splice(+b.dataset.quitarfoto, 1); await borrarArchivo(f.id); redraw(); });
  $('#obs').oninput = e => { s.observaciones = e.target.value; save(); };
  $('#obsg').oninput = e => { s.obsGenerales = e.target.value; save(); };
  $('#meses').onchange = e => { s.meses = Number(e.target.value) || 6; s.proximaFecha = addMonths(s.fecha, s.meses); s.contactadoEl = ''; redraw(); };
  $('#proxf').onchange = e => { s.proximaFecha = e.target.value; s.contactadoEl = ''; save(); };
  const re = $('#reactivar'); if (re) re.onclick = () => { s.contactadoEl = ''; redraw(); };
  $('#delserv').onclick = async () => {
    if (!await confirmar('¿Eliminar este servicio y sus fotos? No se puede deshacer.')) return;
    for (const f of s.fotos || []) await borrarArchivo(f.id);
    await borrar('servicios', id); toast('Servicio eliminado'); reemplazar('#/vehiculo/' + v.id);
  };
}


/* ---------- Mantenimientos anteriores (historial) ---------- */
async function nuevoHistorico(vid, reemplazarRuta) {
  const v = vehiculo(vid);
  const meses = Number(S.cfg.mesesRecordatorio) || 6;
  const fecha = addMonths(hoy(), -meses);
  const s = { id: uid(), vehiculoId: vid, clienteId: v.clienteId, historico: true, fecha, km: '', items: [], extras: [], costos: [], fotos: [],
    observaciones: '', obsGenerales: '', meses, proximaFecha: addMonths(fecha, meses), secciones: {}, creado: new Date().toISOString() };
  await guardar('servicios', s);
  const h = '#/servicio/' + s.id + '?nuevo=1';
  if (reemplazarRuta) reemplazar(h); else ir(h);
}
function vHistorico(s, params = {}) {
  const v = vehiculo(s.vehiculoId), c = cliente(s.clienteId); if (!v) return ir('#/');
  const u = U(v), hechos = new Set(s.items.filter(i => i.estado === 'realizado').map(i => i.planId));
  pintar(`
  <div class="card">
    <h1>Registrar mantenimiento anterior</h1>
    <div class="sub">${esc(nombreVeh(v))}${v.placa ? ' · Placa ' + esc(v.placa) : ''} · <a href="#/cliente/${c?.id}">${esc(c?.nombre || '')}</a></div>
    <p class="sub" style="margin:8px 0 0">Anota lo que se le hizo al vehículo en una fecha pasada. La app lo usa para saber cuándo toca cada tarea del plan y cuándo recordarle al cliente.</p>
    <div class="grid2" style="margin-top:12px">
      <label>Fecha del mantenimiento<input type="date" id="fecha" max="${hoy()}" value="${esc(s.fecha)}"></label>
      <label>Odómetro en esa fecha (${u})<input type="number" inputmode="numeric" id="km" value="${esc(s.km)}" placeholder="Ej.: 120000"></label>
    </div>
  </div>
  <div class="card">
    <div class="fila entre"><div><h2>¿Qué se le hizo?</h2><div class="sub">Marca las tareas del plan que se realizaron ese día.</div></div>
      <div class="fila"><button class="btn chico" id="todas">Marcar todas</button><button class="btn chico" id="ninguna">Quitar todas</button></div></div>
    <div class="grid2" style="margin-top:12px">
      ${(v.plan || []).map(t => `<label style="flex-direction:row;align-items:center;gap:10px;font-size:15px;color:var(--txt);font-weight:400;border:1px solid var(--line);border-radius:10px;padding:10px;min-height:52px;${hechos.has(t.id) ? 'background:#f4fbf7;border-color:#9fd3b5' : ''}">
        <input type="checkbox" data-tarea="${t.id}" ${hechos.has(t.id) ? 'checked' : ''} style="width:24px;height:24px;min-height:24px;flex:none"> ${esc(t.tarea)}</label>`).join('')}
    </div>
  </div>
  <div class="card">
    <h2>Otros trabajos o notas (opcional)</h2>
    <textarea id="obsg" style="margin-top:10px" placeholder="Ej.: Se cambió la bomba de agua. Taller anterior: …">${esc(s.obsGenerales || '')}</textarea>
  </div>
  <div class="card">
    <h2>Próximo mantenimiento</h2>
    <div class="grid2" style="margin-top:10px">
      <label>Recordar a los (meses)<input type="number" inputmode="numeric" min="1" max="36" id="meses" value="${esc(s.meses)}"></label>
      <label>Le toca el<input type="date" id="proxf" value="${esc(s.proximaFecha)}"></label>
    </div>
    <p class="sub" id="aviso-prox" style="margin:8px 0 0"></p>
  </div>
  <button class="btn peligro" id="delserv">Eliminar este registro</button>
  <div class="barra-acciones">
    <span id="estado-guardado" class="estado-guardado">Guardado ✓</span>
    <button class="btn pri grande" id="listo">Guardar y ver el plan</button>
    <button class="btn grande" id="otro">Guardar y agregar otro</button>
  </div>`);
  const avisoProx = () => {
    const d = daysBetween(hoy(), s.proximaFecha);
    $('#aviso-prox').textContent = d < 0 ? `Ese mantenimiento ya venció hace ${-d} días: aparecerá en los recordatorios de Inicio.`
      : d === 0 ? 'Le toca hoy: aparecerá en los recordatorios de Inicio.' : `Faltan ${d} días. Aparecerá en Inicio ${S.cfg.diasAviso || 15} días antes.`;
  };
  avisoProx();
  const save = () => guardarLuego('servicios', s);
  const marcar = () => {
    s.items = (v.plan || []).filter(t => $(`[data-tarea="${t.id}"]`)?.checked).map(t => ({ planId: t.id, tarea: t.tarea, estado: 'realizado', nota: '' }));
    save();
  };
  $$('[data-tarea]').forEach(x => x.onchange = () => { marcar(); const l = x.closest('label'); l.style.background = x.checked ? '#f4fbf7' : ''; l.style.borderColor = x.checked ? '#9fd3b5' : ''; });
  $('#todas').onclick = () => { $$('[data-tarea]').forEach(x => x.checked = true); marcar(); vHistorico(s, params); };
  $('#ninguna').onclick = () => { $$('[data-tarea]').forEach(x => x.checked = false); marcar(); vHistorico(s, params); };
  $('#fecha').onchange = e => {
    if (e.target.value > hoy()) { e.target.value = hoy(); toast('La fecha no puede ser futura'); }
    s.fecha = e.target.value; s.proximaFecha = addMonths(s.fecha, s.meses); $('#proxf').value = s.proximaFecha; avisoProx(); save();
  };
  $('#km').onchange = e => { s.km = e.target.value === '' ? '' : Number(e.target.value); save(); };
  $('#meses').onchange = e => { s.meses = Number(e.target.value) || 6; s.proximaFecha = addMonths(s.fecha, s.meses); $('#proxf').value = s.proximaFecha; avisoProx(); save(); };
  $('#proxf').onchange = e => { s.proximaFecha = e.target.value; avisoProx(); save(); };
  $('#obsg').oninput = e => { s.obsGenerales = e.target.value; save(); };
  const terminar = async () => {
    clearTimeout(guardadoT); marcar(); await guardar('servicios', s);
    if (num(s.km) != null && (num(v.km) == null || s.km > num(v.km))) { v.km = s.km; await guardar('vehiculos', v); }
    if (!s.items.length && !(s.obsGenerales || '').trim()) toast('Registro guardado sin tareas marcadas', 3000);
    else toast('Mantenimiento anterior guardado', 2500);
  };
  $('#listo').onclick = async () => { await terminar(); tabVeh = 'plan'; reemplazar('#/vehiculo/' + v.id); };
  $('#otro').onclick = async () => { await terminar(); nuevoHistorico(v.id, true); };
  $('#delserv').onclick = async () => { if (!await confirmar('¿Eliminar este registro?')) return; await borrar('servicios', s.id); reemplazar('#/vehiculo/' + v.id); };
}

/* ---------- Informe ---------- */
function datosInforme(s) {
  const v = vehiculo(s.vehiculoId), c = cliente(s.clienteId);
  const items = s.items.filter(i => i.estado !== 'pendiente');
  const an = analizarPlan(v, s.km, s.fecha);
  const pend = an.filter(a => (a.estado === 'vencido' || (a.estado === 'sinregistro' && a.sugerir)) && !items.some(i => i.planId === a.t.id && i.estado === 'realizado'));
  const prox = an.filter(a => !pend.includes(a) && (a.proxKm || a.proxFecha))
    .sort((a, b) => (a.proxKm ?? 9e9) - (b.proxKm ?? 9e9) || (a.proxFecha || '').localeCompare(b.proxFecha || '')).slice(0, 6);
  const total = (s.costos || []).reduce((t, x) => t + (Number(x.monto) || 0), 0);
  const sec = secciones(s);
  const cuentas = (S.cfg.cuentas || []).filter(k => !s.cuentasSel || s.cuentasSel.includes(k.id));
  const extras = (s.extras || []).filter(x => x.desc);
  const ver = {
    checklist: sec.checklist && items.length > 0, trabajos: sec.trabajos && extras.length > 0, costos: sec.costos && (s.costos || []).length > 0,
    recomendaciones: sec.recomendaciones && !!(s.observaciones || '').trim(), obsGenerales: sec.obsGenerales && !!(s.obsGenerales || '').trim(),
    proximo: sec.proximo, fotos: sec.fotos && (s.fotos || []).length > 0, cuenta: sec.cuenta && cuentas.length > 0
  };
  return { v, c, u: U(v), items, extras, pend, prox, total, sec, ver, cuentas };
}
const lineaCuenta = k => [k.banco, k.tipo ? 'cuenta ' + k.tipo.toLowerCase() : '', k.numero ? 'No. ' + k.numero : '', k.titular ? 'a nombre de ' + k.titular : ''].filter(Boolean).join(' · ');
const textoProx = (a, u) => `${a.t.tarea} — ${a.proxKm ? 'a los ' + fmtKm(a.proxKm, u) : ''}${a.proxKm && a.proxFecha ? ' o ' : ''}${a.proxFecha ? 'en ' + fmtFecha(a.proxFecha) : ''}`;
function vInforme(id) {
  const s = servicio(id); if (!s) return ir('#/');
  const { v, c, u, items, extras, pend, prox, total, sec, ver, cuentas } = datosInforme(s);
  const cfg = S.cfg, todasCuentas = cfg.cuentas || [];
  const chk = (k, txt, extra = '') => `<label style="flex-direction:row;align-items:center;gap:10px;font-size:15px;color:var(--txt);font-weight:600"><input type="checkbox" data-sec="${k}" ${sec[k] ? 'checked' : ''} style="width:24px;min-height:24px;height:24px;flex:none"> ${txt}${extra}</label>`;
  const vacio = { checklist: !items.length, trabajos: !extras.length, costos: !(s.costos || []).length, recomendaciones: !(s.observaciones || '').trim(), obsGenerales: !(s.obsGenerales || '').trim(), fotos: !(s.fotos || []).length, proximo: false, cuenta: !todasCuentas.length };
  pintar(`
  <div class="fila entre no-imprimir" style="margin-bottom:12px">
    <a class="btn" href="#/servicio/${id}">← Volver al servicio</a>
  </div>
  <div class="card no-imprimir">
    <h2 style="margin-bottom:10px">Qué incluir en el informe</h2>
    <div class="grid2">${Object.entries(SECCIONES).map(([k, t]) => chk(k, t, vacio[k] ? ` <span class="sub" style="font-weight:400">(${k === 'cuenta' ? 'agrega una cuenta en Ajustes' : 'vacío'})</span>` : '')).join('')}</div>
    ${sec.cuenta && todasCuentas.length > 1 ? `<div style="margin-top:12px"><div class="sub" style="margin-bottom:6px">Cuentas a mostrar:</div><div class="col">${todasCuentas.map(k => `<label style="flex-direction:row;align-items:center;gap:10px;font-size:15px;color:var(--txt)"><input type="checkbox" data-cuenta="${k.id}" ${!s.cuentasSel || s.cuentasSel.includes(k.id) ? 'checked' : ''} style="width:22px;min-height:22px;height:22px;flex:none"> ${esc(lineaCuenta(k))}</label>`).join('')}</div></div>` : ''}
  </div>
  <div class="informe">
    <div class="inf-cab">${LOGO_SVG}<div><h2 style="color:#fff">${esc(cfg.negocio)}</h2><div style="font-size:14px">${esc(cfg.telefono)}${cfg.direccion ? ' · ' + esc(cfg.direccion) : ''}</div><div style="color:var(--org);font-size:12px;letter-spacing:2px;font-weight:600">MECÁNICA AUTOMOTRIZ</div></div>
      <div class="der"><b style="font-family:Oswald;font-size:18px;letter-spacing:1px">INFORME DE SERVICIO</b><div style="font-size:14px">Fecha: ${fmtFecha(s.fecha)}</div></div></div>
    <div class="inf-cuerpo">
      <div class="grid2">
        <div><div class="sub">Cliente</div><b>${esc(c?.nombre || '')}</b><div class="sub">${esc(c?.telefono || '')}</div></div>
        <div><div class="sub">Vehículo</div><b>${esc(nombreVeh(v))}</b><div class="sub">${v.placa ? 'Placa ' + esc(v.placa) + ' · ' : ''}Odómetro: ${fmtKm(s.km, u)}</div></div>
      </div>
      ${ver.checklist ? `<div class="inf-sec"><h3>Mantenimiento preventivo – check-list</h3><div class="scroll"><table class="tabla"><thead><tr><th>Tarea</th><th>Estado</th><th>Nota</th></tr></thead><tbody>
        ${items.map(i => `<tr><td>${esc(i.tarea)}</td><td class="est-${i.estado}">${ESTADOS[i.estado]}</td><td>${esc(i.nota)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      ${ver.trabajos ? `<div class="inf-sec"><h3>Reparaciones y otros trabajos</h3><ul>${extras.map(x => `<li><b>${esc(x.tipo)}:</b> ${esc(x.desc)}</li>`).join('')}</ul></div>` : ''}
      ${ver.costos ? `<div class="inf-sec"><h3>Costos</h3><table class="tabla"><thead><tr><th>Concepto</th><th>Tipo</th><th style="text-align:right">Monto</th></tr></thead><tbody>
        ${s.costos.map(x => `<tr><td>${esc(x.concepto)}</td><td>${esc(x.tipo)}</td><td style="text-align:right;white-space:nowrap">${fmtQ(x.monto)}</td></tr>`).join('')}
        <tr><td colspan="2" style="text-align:right"><b>Total</b></td><td style="text-align:right;white-space:nowrap"><b>${fmtQ(total)}</b></td></tr></tbody></table></div>` : ''}
      ${ver.recomendaciones ? `<div class="inf-sec"><h3>Recomendaciones</h3><p style="white-space:pre-line;margin:0">${esc(s.observaciones)}</p></div>` : ''}
      ${ver.obsGenerales ? `<div class="inf-sec"><h3>Observaciones generales</h3><p style="white-space:pre-line;margin:0">${esc(s.obsGenerales)}</p></div>` : ''}
      ${ver.proximo ? `<div class="inf-sec"><h3>Próximo mantenimiento</h3>
        <p style="margin:0 0 8px">Le recomendamos su servicio antes del <b>${fmtFecha(s.proximaFecha)}</b>.</p>
        ${pend.length ? `<p style="margin:6px 0 4px"><b>Pendientes recomendados lo antes posible:</b></p><ul style="margin:0">${pend.map(a => `<li>${esc(a.t.tarea)}</li>`).join('')}</ul>` : ''}
        ${prox.length ? `<p style="margin:10px 0 4px"><b>Siguientes según el plan:</b></p><ul style="margin:0">${prox.map(a => `<li>${esc(textoProx(a, u))}</li>`).join('')}</ul>` : ''}
      </div>` : ''}
      ${ver.cuenta ? `<div class="inf-sec"><h3>Datos para depósito</h3>${cuentas.map(k => `<p style="margin:0 0 4px">${esc(lineaCuenta(k))}</p>`).join('')}</div>` : ''}
      ${ver.fotos ? `<div class="inf-sec"><h3>Fotos</h3><div class="fotos">${s.fotos.map(f => `<div class="foto"><img data-archivo="${f.id}" alt="${esc(f.etiqueta)}" style="height:150px"><div class="pie"><b style="font-size:14px">${esc(f.etiqueta)}</b>${f.desc ? `<span class="sub">${esc(f.desc)}</span>` : ''}</div></div>`).join('')}</div></div>` : ''}
    </div>
  </div>
  <div class="barra-acciones">
    <button class="btn wa grande" id="compartir">${ICO.wa} Compartir PDF</button>
    <button class="btn grande" id="descargar">${ICO.doc} Descargar PDF</button>
  </div>`);
  $$('[data-sec]').forEach(x => x.onchange = async () => { s.secciones = { ...secciones(s), [x.dataset.sec]: x.checked }; delete s.mostrarPrecios; await guardar('servicios', s); vInforme(id); });
  $$('[data-cuenta]').forEach(x => x.onchange = async () => { s.cuentasSel = $$('[data-cuenta]').filter(e => e.checked).map(e => e.dataset.cuenta); await guardar('servicios', s); vInforme(id); });
  $('#compartir').onclick = () => entregarPDF(s, true);
  $('#descargar').onclick = () => entregarPDF(s, false);
}

let logoCache;
async function logoPNG() {
  if (logoCache) return logoCache;
  try { await document.fonts.load('700 150px Oswald'); } catch { }
  const c = document.createElement('canvas'); c.width = c.height = 400; const x = c.getContext('2d'); const k = 2;
  const hex = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a * k, b * k) : x.moveTo(a * k, b * k)); x.closePath(); };
  hex([[100, 10], [178, 55], [178, 145], [100, 190], [22, 145], [22, 55]]); x.fillStyle = '#F28C28'; x.fill();
  hex([[100, 26], [164, 63], [164, 137], [100, 174], [36, 137], [36, 63]]); x.strokeStyle = '#1B2A41'; x.lineWidth = 10; x.stroke();
  x.fillStyle = '#1B2A41'; x.font = '700 150px Oswald, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LM', 200, 206);
  return (logoCache = c.toDataURL('image/png'));
}
const blobADataURL = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
const dimsImagen = src => new Promise(r => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.onerror = () => r([4, 3]); i.src = src; });

async function construirPDF(s) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'letter' });
  const W = 215.9, H = 279.4, M = 14, AN = W - 2 * M;
  const NAVY = [27, 42, 65], ORG = [242, 140, 40], GRIS = [95, 100, 112], OK = [30, 123, 74], WARN = [184, 94, 10];
  const { v, c, u, items, extras, pend, prox, total, ver, cuentas } = datosInforme(s); const cfg = S.cfg;
  let y = 0;
  const nuevaPag = () => { doc.addPage(); y = M; };
  const asegurar = h => { if (y + h > H - 16) nuevaPag(); };
  const fuente = (est = 'normal', tam = 10, col = [30, 36, 51]) => { doc.setFont('helvetica', est); doc.setFontSize(tam); doc.setTextColor(...col); };
  const titulo = t => { asegurar(18); y += 5; fuente('bold', 12, NAVY); doc.text(t, M, y); doc.setDrawColor(205, 209, 216); doc.setLineWidth(0.3); doc.line(M, y + 2.2, M + AN, y + 2.2); y += 6.5; };
  const parrafo = txt => { fuente('normal', 10); for (const l of doc.splitTextToSize(txt, AN)) { asegurar(5); doc.text(l, M, y + 3); y += 4.8; } y += 3; };

  // Encabezado
  doc.setFillColor(...NAVY); doc.rect(0, 0, W, 32, 'F');
  doc.addImage(await logoPNG(), 'PNG', M, 4, 24, 24);
  fuente('bold', 16, [255, 255, 255]); doc.text(cfg.negocio || '', M + 29, 13);
  fuente('normal', 10, [255, 255, 255]); doc.text([cfg.telefono, cfg.direccion].filter(Boolean).join('  ·  '), M + 29, 19.5);
  fuente('bold', 8.5, ORG); doc.text('MECÁNICA AUTOMOTRIZ', M + 29, 25.5, { charSpace: 0.6 });
  fuente('bold', 13, [255, 255, 255]); doc.text('INFORME DE SERVICIO', W - M, 13, { align: 'right' });
  fuente('normal', 10, [255, 255, 255]); doc.text('Fecha: ' + fmtFecha(s.fecha), W - M, 19.5, { align: 'right' });
  y = 40;

  // Cliente / vehículo
  doc.setDrawColor(225, 222, 216); doc.setLineWidth(0.2); doc.setFillColor(248, 247, 244); doc.roundedRect(M, y, AN, 22, 2, 2, 'FD');
  const mitad = M + AN / 2;
  fuente('normal', 8.5, GRIS); doc.text('CLIENTE', M + 4, y + 6); doc.text('VEHÍCULO', mitad + 2, y + 6);
  fuente('bold', 11); doc.text(doc.splitTextToSize(c?.nombre || '', AN / 2 - 8)[0] || '', M + 4, y + 12); doc.text(doc.splitTextToSize(nombreVeh(v), AN / 2 - 6)[0], mitad + 2, y + 12);
  fuente('normal', 9.5, GRIS); doc.text(c?.telefono || '', M + 4, y + 18);
  doc.text([v.placa ? 'Placa ' + v.placa : '', 'Odómetro: ' + fmtKm(s.km, u)].filter(Boolean).join('  ·  '), mitad + 2, y + 18);
  y += 26;

  const tabla = (cols, filas, colores) => {
    const pad = 2, lh = 4.4;
    const encabezado = () => { asegurar(9); doc.setFillColor(...NAVY); doc.rect(M, y, AN, 7, 'F'); fuente('bold', 9, [255, 255, 255]); let x = M; cols.forEach(cl => { doc.text(cl.t, cl.der ? x + cl.w - pad : x + pad, y + 4.8, cl.der ? { align: 'right' } : undefined); x += cl.w; }); y += 7; };
    encabezado();
    filas.forEach((f, fi) => {
      fuente('normal', 9.5);
      const lineas = f.map((txt, i) => doc.splitTextToSize(String(txt ?? ''), cols[i].w - 2 * pad));
      const h = Math.max(...lineas.map(l => l.length)) * lh + 3;
      if (y + h > H - 16) { nuevaPag(); encabezado(); }
      if (fi % 2) { doc.setFillColor(248, 247, 244); doc.rect(M, y, AN, h, 'F'); }
      let x = M;
      lineas.forEach((l, i) => {
        const col = colores?.[fi]?.[i]; fuente(col || f.negrita ? 'bold' : 'normal', 9.5, col || [30, 36, 51]);
        doc.text(l, cols[i].der ? x + cols[i].w - pad : x + pad, y + 4.6, cols[i].der ? { align: 'right' } : undefined); x += cols[i].w;
      });
      y += h; doc.setDrawColor(230, 228, 222); doc.setLineWidth(0.2); doc.line(M, y, M + AN, y);
    });
    y += 4;
  };
  const colEstado = { realizado: OK, atencion: WARN, no: GRIS, pendiente: GRIS };

  if (ver.checklist) {
    titulo('Mantenimiento preventivo – check-list');
    tabla([{ t: 'Tarea', w: AN * 0.47 }, { t: 'Estado', w: AN * 0.2 }, { t: 'Nota', w: AN * 0.33 }],
      items.map(i => [i.tarea, ESTADOS[i.estado], i.nota]), items.map(i => [null, colEstado[i.estado], null]));
  }
  if (ver.trabajos) { titulo('Reparaciones y otros trabajos'); tabla([{ t: 'Tipo', w: AN * 0.22 }, { t: 'Descripción', w: AN * 0.78 }], extras.map(x => [x.tipo, x.desc])); }
  if (ver.costos) {
    titulo('Costos');
    const filas = s.costos.map(x => [x.concepto, x.tipo, fmtQ(x.monto)]); const tot = ['', 'TOTAL', fmtQ(total)]; tot.negrita = true; filas.push(tot);
    tabla([{ t: 'Concepto', w: AN * 0.55 }, { t: 'Tipo', w: AN * 0.2 }, { t: 'Monto', w: AN * 0.25, der: true }], filas);
  }
  if (ver.recomendaciones) { titulo('Recomendaciones'); parrafo(s.observaciones); }
  if (ver.obsGenerales) { titulo('Observaciones generales'); parrafo(s.obsGenerales); }
  if (ver.proximo) {
    titulo('Próximo mantenimiento'); fuente('normal', 10);
    const frase = 'Le recomendamos su servicio antes del '; doc.text(frase, M, y + 3); const anchoFrase = doc.getTextWidth(frase);
    fuente('bold', 10); doc.text(fmtFecha(s.proximaFecha) + '.', M + anchoFrase + 1.2, y + 3); y += 8;
    const lista = (cab, arr) => { if (!arr.length) return; asegurar(8); fuente('bold', 10); doc.text(cab, M, y + 3); y += 6; fuente('normal', 9.5); for (const t of arr) { const ls = doc.splitTextToSize('•  ' + t, AN - 4); asegurar(ls.length * 4.6); doc.text(ls, M + 2, y + 3); y += ls.length * 4.6; } y += 3; };
    lista('Pendientes recomendados lo antes posible:', pend.map(a => a.t.tarea));
    lista('Siguientes según el plan:', prox.map(a => textoProx(a, u)));
  }
  if (ver.cuenta) {
    titulo('Datos para depósito');
    for (const k of cuentas) { const ls = doc.splitTextToSize(lineaCuenta(k), AN); asegurar(ls.length * 5 + 2); fuente('normal', 10.5); doc.text(ls, M, y + 3); y += ls.length * 5 + 1.5; }
    y += 3;
  }
  if (ver.fotos) {
    titulo('Fotos');
    const anchoF = (AN - 6) / 2, altoMax = 72; let colF = 0, altoFila = 0;
    for (const f of s.fotos) {
      const a = await dbGet('archivos', f.id); if (!a) continue;
      const src = await blobADataURL(a.blob); const [iw, ih] = await dimsImagen(src);
      let w = anchoF, h = w * ih / iw; if (h > altoMax) { h = altoMax; w = h * iw / ih; }
      const bloque = altoMax + 12;
      if (colF === 0) asegurar(bloque);
      const x0 = M + colF * (anchoF + 6);
      doc.setFillColor(240, 239, 235); doc.rect(x0, y, anchoF, altoMax, 'F');
      doc.addImage(src, a.blob.type.includes('png') ? 'PNG' : 'JPEG', x0 + (anchoF - w) / 2, y + (altoMax - h) / 2, w, h, undefined, 'MEDIUM');
      fuente('bold', 9.5, NAVY); doc.text(f.etiqueta || '', x0, y + altoMax + 5);
      if (f.desc) { fuente('normal', 9, GRIS); doc.text(doc.splitTextToSize(f.desc, anchoF)[0], x0, y + altoMax + 9.5); }
      altoFila = bloque;
      if (++colF === 2) { colF = 0; y += altoFila; }
    }
    if (colF) y += altoFila;
  }
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p); fuente('normal', 8, GRIS);
    doc.text(`${cfg.negocio} · ${cfg.telefono}`, M, H - 8); doc.text(`Página ${p} de ${n}`, W - M, H - 8, { align: 'right' });
  }
  return doc.output('blob');
}

async function entregarPDF(s, compartir) {
  const b = compartir ? $('#compartir') : $('#descargar'); const txt = b.innerHTML; b.disabled = true; b.textContent = 'Generando…';
  try {
    const v = vehiculo(s.vehiculoId), c = cliente(s.clienteId);
    const blob = await construirPDF(s);
    const nombre = nombreArchivo(`Informe ${v.placa || v.modelo || ''} ${s.fecha}`) + '.pdf';
    const file = new File([blob], nombre, { type: 'application/pdf' });
    if (compartir && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: nombre, text: `Informe de servicio de su ${nombreVeh(v)} – ${S.cfg.negocio}` }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    descargar(blob, nombre);
    if (compartir) toast('Se descargó el PDF. Adjúntalo en WhatsApp' + (c?.telefono ? ' al ' + c.telefono : ''), 4000);
  } catch (e) { console.error(e); toast('No se pudo generar el PDF: ' + e.message, 5000); }
  finally { b.disabled = false; b.innerHTML = txt; }
}
async function descargar(blob, nombre) {
  if (window.claude?.use) {
    try { const dl = await window.claude.use('downloads'); if (dl) { await dl.save({ filename: nombre, data: blob }); return; } }
    catch (e) { if (e?.code === 'declined') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

/* ---------- Ajustes y respaldo ---------- */
let eventoInstalar = null, ajustesT;
function guardarAjustesLuego() { clearTimeout(ajustesT); ajustesT = setTimeout(async () => { await dbPut('ajustes', S.cfg); const e = $('#estado-guardado'); if (e) e.textContent = 'Guardado ✓'; }, 400); }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); eventoInstalar = e; const b = $('#instalar'); if (b) b.hidden = false; });
async function vAjustes() {
  const cfg = S.cfg;
  let uso = '';
  try { const e = await navigator.storage?.estimate?.(); if (e) uso = `Espacio usado: ${(e.usage / 1048576).toFixed(1)} MB de ${(e.quota / 1048576 / 1024).toFixed(1)} GB disponibles.`; } catch { }
  const persist = await navigator.storage?.persisted?.().catch(() => false);
  pintar(`
  <h1 style="margin-bottom:14px">Ajustes</h1>
  <form class="card col" id="f">
    <h2>Datos del negocio (aparecen en el informe)</h2>
    <div class="grid2">
      <label>Nombre<input name="negocio" value="${esc(cfg.negocio)}"></label>
      <label>Teléfono<input name="telefono" value="${esc(cfg.telefono)}"></label>
    </div>
    <label>Dirección (opcional)<input name="direccion" value="${esc(cfg.direccion)}"></label>
    <h2 style="margin-top:10px">Recordatorios</h2>
    <div class="grid2">
      <label>Meses para el próximo mantenimiento (por defecto)<input name="mesesRecordatorio" type="number" min="1" max="36" value="${esc(cfg.mesesRecordatorio)}"></label>
      <label>Avisar con cuántos días de anticipación<input name="diasAviso" type="number" min="0" max="90" value="${esc(cfg.diasAviso)}"></label>
    </div>
    <label>Mensaje de WhatsApp para recordatorios<textarea name="mensajeWA">${esc(cfg.mensajeWA)}</textarea></label>
    <p class="sub" style="margin:0">Puedes usar: {cliente} {negocio} {vehiculo} {placa}</p>
    <h2 style="margin-top:10px">Plan de mantenimiento con IA (opcional)</h2>
    <p class="sub" style="margin:0">Permite pedir a la IA (Claude, de Anthropic) el plan recomendado para cada vehículo. Requiere internet y una clave de API de console.anthropic.com; cada consulta cuesta centavos de dólar. La clave se guarda solo en esta tablet.</p>
    <label style="flex-direction:row;align-items:center;gap:10px;color:var(--txt);font-size:15px"><input type="checkbox" name="iaActiva" ${cfg.iaActiva ? 'checked' : ''} style="width:24px;height:24px;min-height:24px"> Activar generación de plan con IA</label>
    <div class="grid2">
      <label>Clave de API<input name="iaKey" type="password" autocomplete="off" value="${esc(cfg.iaKey)}" placeholder="sk-ant-…"></label>
      <label>Modelo<input name="iaModelo" value="${esc(cfg.iaModelo)}"></label>
    </div>
    <div class="fila"><button class="btn pri" type="submit">Guardar ajustes</button></div>
  </form>
  <div class="card col">
    <h2>Cuentas para depósito</h2>
    <p class="sub" style="margin:0">Aparecen en el informe solo cuando marcas la sección "Datos para depósito".</p>
    <div class="col" id="cuentas">${(cfg.cuentas || []).map((k, i) => `<div class="fila" style="border:1px solid var(--line);border-radius:12px;padding:10px">
      <label style="flex:1;min-width:140px">Banco<input data-cta="${i}" data-campo="banco" value="${esc(k.banco)}" placeholder="Banco Industrial"></label>
      <label style="width:150px">Tipo<select data-cta="${i}" data-campo="tipo">${['Monetaria', 'Ahorro'].map(o => `<option ${k.tipo === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
      <label style="flex:1;min-width:140px">Número de cuenta<input data-cta="${i}" data-campo="numero" value="${esc(k.numero)}" inputmode="numeric"></label>
      <label style="flex:1;min-width:160px">A nombre de<input data-cta="${i}" data-campo="titular" value="${esc(k.titular)}"></label>
      <button class="btn chico" data-quitarcta="${i}" style="align-self:flex-end" aria-label="Quitar cuenta">${ICO.x}</button></div>`).join('') || '<p class="sub" style="margin:0">Aún no hay cuentas.</p>'}</div>
    <div class="fila"><button class="btn" id="addcta">${ICO.mas} Agregar cuenta</button><span id="estado-guardado" class="estado-guardado"></span></div>
  </div>
  <div class="card col">
    <h2>Respaldo de datos</h2>
    <p class="aviso" style="margin:0">Todos los datos viven <b>solo en esta tablet</b>. Haz un respaldo cada semana y guárdalo en Google Drive o envíatelo por WhatsApp. Si se borran los datos del navegador o se pierde la tablet, el respaldo es la única forma de recuperarlos.</p>
    <p class="sub" style="margin:0">${S.clientes.length} clientes · ${S.vehiculos.length} vehículos · ${S.servicios.length} servicios. ${uso} ${persist ? 'Almacenamiento protegido ✓' : ''}</p>
    <p class="sub" style="margin:0">Último respaldo: ${cfg.ultimoRespaldo ? fmtFecha(cfg.ultimoRespaldo) : 'nunca'}</p>
    <div class="fila">
      <button class="btn osc" id="exp">Crear respaldo</button>
      <label class="btn" style="flex-direction:row">Restaurar desde respaldo<input type="file" id="imp" accept="application/json,.json" hidden></label>
    </div>
  </div>
  <div class="card col">
    <h2>Datos de demostración</h2>
    <p class="sub" style="margin:0">Clientes, vehículos y servicios ficticios (marcados con "demo") para probar el historial y los recordatorios. Quítalos antes de usar la app con clientes reales.</p>
    <div class="fila">${hayDemo() ? '<button class="btn peligro" id="quitardemo">Quitar datos de demostración</button>' : '<button class="btn" id="cargardemo">Cargar datos de demostración</button>'}</div>
  </div>
  <div class="card col">
    <h2>Instalar en la tablet</h2>
    <p class="sub" style="margin:0">En Chrome: menú ⋮ → <b>Agregar a la pantalla principal</b> o <b>Instalar app</b>. Queda como un ícono y funciona sin internet.</p>
    <button class="btn pri" id="instalar" ${eventoInstalar ? '' : 'hidden'}>Instalar app</button>
  </div>
  <p class="sub" style="text-align:center">LM Taller · versión 1.0</p>`);
  $('#f').onsubmit = async e => {
    e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target));
    Object.assign(cfg, fd, { iaActiva: !!fd.iaActiva, mesesRecordatorio: Number(fd.mesesRecordatorio) || 6, diasAviso: Number(fd.diasAviso) || 0 });
    await dbPut('ajustes', cfg); toast('Ajustes guardados');
  };
  const cd = $('#cargardemo'); if (cd) cd.onclick = async () => { cd.disabled = true; await cargarDemo(); toast('Datos de demostración cargados'); ir('#/'); };
  const qd = $('#quitardemo'); if (qd) qd.onclick = async () => { if (!await confirmar('¿Quitar todos los clientes, vehículos y servicios de demostración? Tus datos reales no se tocan.')) return; await quitarDemo(); toast('Datos de demostración eliminados'); vAjustes(); };
  $('#addcta').onclick = async () => { cfg.cuentas = cfg.cuentas || []; cfg.cuentas.push({ id: uid(), banco: '', tipo: 'Monetaria', numero: '', titular: cfg.negocio || '' }); await dbPut('ajustes', cfg); vAjustes(); };
  $$('[data-cta]').forEach(x => { const f = () => { cfg.cuentas[+x.dataset.cta][x.dataset.campo] = x.value.trim(); guardarAjustesLuego(); }; x.oninput = f; x.onchange = f; });
  $$('[data-quitarcta]').forEach(b => b.onclick = async () => { if (!await confirmar('¿Quitar esta cuenta?')) return; cfg.cuentas.splice(+b.dataset.quitarcta, 1); await dbPut('ajustes', cfg); vAjustes(); });
  $('#exp').onclick = () => exportar();
  $('#imp').onchange = e => e.target.files[0] && importar(e.target.files[0]);
  $('#instalar').onclick = async () => { if (eventoInstalar) { eventoInstalar.prompt(); await eventoInstalar.userChoice; eventoInstalar = null; $('#instalar').hidden = true; } };
}
async function exportar() {
  toast('Preparando respaldo…', 10000);
  const archivos = [];
  for (const a of await dbAll('archivos')) archivos.push({ id: a.id, tipo: a.tipo, nombre: a.nombre, data: await blobADataURL(a.blob) });
  const datos = { app: 'lm-taller', version: 1, fecha: new Date().toISOString(), clientes: S.clientes, vehiculos: S.vehiculos, servicios: S.servicios, ajustes: { ...S.cfg, iaKey: '' }, archivos };
  const blob = new Blob([JSON.stringify(datos)], { type: 'application/json' });
  const nombre = `respaldo-lm-taller-${hoy()}.json`;
  const file = new File([blob], nombre, { type: 'application/json' });
  S.cfg.ultimoRespaldo = hoy(); await dbPut('ajustes', S.cfg);
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: nombre }); toast('Respaldo listo'); vAjustes(); return; } catch (e) { if (e.name === 'AbortError') { vAjustes(); return; } }
  }
  descargar(blob, nombre); toast('Respaldo descargado'); vAjustes();
}
async function importar(file) {
  let d; try { d = JSON.parse(await file.text()); } catch { return toast('El archivo no es un respaldo válido'); }
  if (d.app !== 'lm-taller') return toast('El archivo no es un respaldo de esta app');
  const ok = await modal(`<h2>Restaurar respaldo</h2><p>Respaldo del <b>${fmtFecha((d.fecha || '').slice(0, 10))}</b>: ${d.clientes?.length || 0} clientes, ${d.vehiculos?.length || 0} vehículos, ${d.servicios?.length || 0} servicios.</p><p class="aviso">Esto <b>reemplaza</b> todos los datos actuales de la tablet.</p>`, [{ txt: 'Cancelar', val: false }, { txt: 'Reemplazar datos', cls: 'pri', val: true }]);
  if (!ok) return;
  toast('Restaurando…', 20000);
  for (const s of STORES) await dbClear(s);
  for (const st of ['clientes', 'vehiculos', 'servicios']) for (const o of d[st] || []) await dbPut(st, o);
  for (const a of d.archivos || []) { const blob = await (await fetch(a.data)).blob(); await dbPut('archivos', { id: a.id, blob, tipo: a.tipo, nombre: a.nombre }); }
  const iaKey = S.cfg.iaKey;
  await dbPut('ajustes', { ...CFG_DEF, ...(d.ajustes || {}), iaKey, id: 'config' });
  urlCache.clear(); await cargar(); toast('Datos restaurados'); ir('#/');
}


/* ---------- Datos de demostración (ficticios) ---------- */
const sumarDias = (iso, n) => { const d = new Date(iso + 'T00:00'); d.setDate(d.getDate() + n); return toISO(d); };
const DEMO = [
  { nombre: 'Carlos Pérez (demo)', tel: '5555 0101', vehs: [
    { marca: 'Toyota', modelo: 'Corolla', anio: 2015, motor: '1.8L', comb: 'Gasolina', trans: 'Automática', placa: 'P123ABC', color: 'Gris', servs: [
      { dias: 370, km: 36800, meses: 6, ok: [0, 1, 2, 3, 4, 5, 6, 7], at: [], ex: [], co: [['Aceite 10W-30 y filtro', 'Repuesto', 380], ['Filtros de aire y cabina', 'Repuesto', 260], ['Servicio de mantenimiento', 'Mano de obra', 250]], obs: '' },
      { dias: 185, km: 42100, meses: 6, ok: [0, 1, 2, 4], at: [[3, 'Pastillas delanteras al 20 %']], ex: [['Reparación', 'Cambio de pastillas de freno delanteras']], co: [['Aceite 10W-30 y filtro', 'Repuesto', 380], ['Pastillas delanteras', 'Repuesto', 420], ['Servicio y frenos', 'Mano de obra', 350]], obs: 'Se cambiaron pastillas delanteras. Discos en buen estado.' }] }] },
  { nombre: 'María López (demo)', tel: '5555 0202', vehs: [
    { marca: 'Nissan', modelo: 'Frontier', anio: 2018, motor: '2.5L turbo diésel', comb: 'Diésel', trans: 'Manual', placa: 'P456DEF', color: 'Blanco', servs: [
      { dias: 176, km: 81000, meses: 6, ok: [0, 1, 2, 3, 7, 8, 12], at: [[10, 'Bujes de barra estabilizadora con juego']], ex: [['Reparación', 'Cambio de amortiguadores traseros']], co: [['Aceite 15W-40 y filtro', 'Repuesto', 520], ['Filtro de combustible y aire', 'Repuesto', 460], ['Amortiguadores traseros (par)', 'Repuesto', 1100], ['Mantenimiento y amortiguadores', 'Mano de obra', 600]], obs: 'Revisar bujes de la barra estabilizadora en la próxima visita.' }] }] },
  { nombre: 'José Ramírez (demo)', tel: '5555 0303', vehs: [
    { marca: 'Honda', modelo: 'Civic', anio: 2012, motor: '1.8L', comb: 'Gasolina', trans: 'Manual', placa: 'P789GHJ', color: 'Negro', unidad: 'mi', servs: [
      { dias: 400, km: 74800, meses: 6, ok: [0, 1, 2, 3, 4, 5, 13, 14], at: [], ex: [], co: [['Aceite, filtro y bujías', 'Repuesto', 640], ['Refrigerante', 'Repuesto', 180], ['Mantenimiento mayor', 'Mano de obra', 450]], obs: '' },
      { dias: 212, km: 78300, meses: 6, ok: [0, 1, 2], at: [[9, 'Banda de accesorios con grietas']], ex: [['Reparación', 'Reparación de fuga en radiador']], co: [['Aceite y filtro', 'Repuesto', 350], ['Radiador (reparación)', 'Repuesto', 300], ['Mano de obra', 'Mano de obra', 300]], obs: 'Se recomienda cambiar la banda de accesorios pronto.' }] }] },
  { nombre: 'Ana Morales (demo)', tel: '5555 0404', vehs: [
    { marca: 'Mazda', modelo: '3', anio: 2020, motor: '2.0L', comb: 'Gasolina', trans: 'Automática', placa: 'P321JKL', color: 'Rojo', servs: [
      { dias: 80, km: 22000, meses: 6, ok: [0, 1, 2, 3, 4, 6, 7], at: [], ex: [], co: [['Aceite 0W-20 y filtro', 'Repuesto', 420], ['Servicio', 'Mano de obra', 250]], obs: '' }] },
    { marca: 'Hyundai', modelo: 'Tucson', anio: 2017, motor: '2.0L', comb: 'Gasolina', trans: 'Automática', placa: 'P654MNP', color: 'Azul', servs: [
      { dias: 172, km: 67300, meses: 6, ok: [0, 1, 2, 3, 4, 5], at: [[5, 'Batería con 3 años de uso']], ex: [], co: [['Aceite y filtro', 'Repuesto', 400], ['Servicio', 'Mano de obra', 250]], obs: 'Considerar cambio de batería en los próximos meses.' }] }] },
  { nombre: 'Pedro Castillo (demo)', tel: '5555 0505', contactado: true, vehs: [
    { marca: 'Mitsubishi', modelo: 'L200', anio: 2016, motor: '2.5L diésel', comb: 'Diésel', trans: 'Manual', placa: 'C987QRS', color: 'Plata', servs: [
      { dias: 130, km: 150200, meses: 4, ok: [0, 1, 2, 4, 5, 12], at: [], ex: [['Diagnóstico', 'Revisión de ruido en suspensión delantera']], co: [['Aceite y filtro', 'Repuesto', 480], ['Servicio', 'Mano de obra', 300]], obs: '' }] }] },
  { nombre: 'Lucía Hernández (demo)', tel: '5555 0606', vehs: [
    { marca: 'Kia', modelo: 'Rio', anio: 2019, motor: '1.4L', comb: 'Gasolina', trans: 'Manual', placa: 'P147STU', color: 'Blanco', servs: [
      { dias: 30, km: 54000, meses: 6, ok: [0, 1, 2, 3, 4, 10, 11], at: [], ex: [['Reparación', 'Cambio de bomba de agua']], co: [['Bomba de agua', 'Repuesto', 650], ['Aceite, filtro y líquido de frenos', 'Repuesto', 450], ['Reparación y servicio', 'Mano de obra', 500]], obs: '' }] }] }
];
async function cargarDemo() {
  const h = hoy();
  for (const dc of DEMO) {
    const c = { id: uid(), nombre: dc.nombre, telefono: dc.tel, correo: '', notas: 'Cliente ficticio para pruebas', demo: true, creado: new Date().toISOString() };
    await guardar('clientes', c);
    for (const dv of dc.vehs) {
      const v = { id: uid(), clienteId: c.id, marca: dv.marca, modelo: dv.modelo, anio: dv.anio, motor: dv.motor, combustible: dv.comb, transmision: dv.trans, placa: dv.placa, color: dv.color, unidad: dv.unidad || 'km', vin: '', km: dv.servs.at(-1).km, plan: plantilla(dv.comb, dv.unidad || 'km'), planOrigen: 'Plantilla base ' + dv.comb, enlaces: [], documentos: [], demo: true };
      await guardar('vehiculos', v);
      for (const ds of dv.servs) {
        const fecha = sumarDias(h, -ds.dias);
        const items = [...ds.ok.map(i => [i, 'realizado', '']), ...ds.at.map(([i, n]) => [i, 'atencion', n])]
          .filter(([i]) => v.plan[i]).map(([i, e, n]) => ({ planId: v.plan[i].id, tarea: v.plan[i].tarea, estado: e, nota: n }));
        const sv = { id: uid(), vehiculoId: v.id, clienteId: c.id, fecha, km: ds.km, items, extras: ds.ex.map(([tipo, desc]) => ({ tipo, desc })),
          costos: ds.co.map(([concepto, tipo, monto]) => ({ concepto, tipo, monto })), fotos: [], observaciones: ds.obs, meses: ds.meses,
          proximaFecha: addMonths(fecha, ds.meses), obsGenerales: '', secciones: {}, demo: true, creado: new Date().toISOString() };
        if (dc.contactado && ds === dv.servs.at(-1)) sv.contactadoEl = sumarDias(h, -3);
        sv.previo = arrastreDe(serviciosDe(v.id)[0]);
        await guardar('servicios', sv);
      }
    }
  }
}
async function quitarDemo() {
  for (const sv of S.servicios.filter(x => x.demo)) { for (const f of sv.fotos || []) await borrarArchivo(f.id); await borrar('servicios', sv.id); }
  for (const v of S.vehiculos.filter(x => x.demo)) await borrar('vehiculos', v.id);
  for (const c of S.clientes.filter(x => x.demo)) await borrar('clientes', c.id);
}
const hayDemo = () => S.clientes.some(c => c.demo);

/* Evita que la rueda del mouse cambie números sin querer */
document.addEventListener('wheel', () => { const a = document.activeElement; if (a && a.type === 'number') a.blur(); }, { passive: true });

/* ---------- Inicio de la app ---------- */
(async () => {
  try { await abrirDB(); await cargar(); }
  catch (e) { vista().innerHTML = `<div class="card aviso">No se pudo abrir la base de datos del dispositivo: ${esc(e.message)}</div>`; return; }
  try { if (navigator.storage?.persist) await navigator.storage.persist(); } catch { }
  window.addEventListener('hashchange', router);
  router();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => { });
  }
})();
