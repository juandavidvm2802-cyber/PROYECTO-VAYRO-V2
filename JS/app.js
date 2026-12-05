
// ============================================
// VAYRO - Sistema de gestión de citas
// Prototipo frontend con almacenamiento local
// ============================================

const K = 'vayro_db';
const S = 'vayro_sesion';

let mem = null;
let db, me, tab, ed;

// ============================================
// DATOS INICIALES
// ============================================

const seed = {
  u: [
    { n: 'Administrador', e: 'admin@vayro.co', p: 'admin123', r: 'Administrador' },
    { n: 'Laura Gómez', e: 'laura@vayro.co', p: 'laura123', r: 'Especialista', sp: 1 },
    { n: 'Cliente Demo', e: 'cliente@vayro.co', p: 'cliente123', r: 'Cliente' }
  ],

  servicios: [
    { id: 1, nombre: 'Corte de cabello', duracion: 45, precio: 30000, estado: 'Activo' },
    { id: 2, nombre: 'Manicure', duracion: 60, precio: 50000, estado: 'Activo' }
  ],

  especialistas: [
    { id: 1, nombre: 'Laura Gómez', comision: 60, estado: 'Activo' },
    { id: 2, nombre: 'Camilo Ruiz', comision: 50, estado: 'Activo' }
  ],

  citas: [
    { id: 1, cliente: 'Cliente Demo', esp: 1, serv: 2, inicio: '2026-12-07T10:00', estado: 'Atendida' },
    { id: 2, cliente: 'Cliente Demo', esp: 2, serv: 1, inicio: '2026-12-08T15:30', estado: 'Reservada' }
  ],

  cierres: []
};

// ============================================
// CARGA Y ALMACENAMIENTO
// ============================================

function load() {
  let guardado = null;

  try {
    guardado = JSON.parse(localStorage.getItem(K));
  } catch (e) {
    guardado = null;
  }

  db = guardado || JSON.parse(JSON.stringify(seed));

  db.u = db.u || [];
  db.citas = db.citas || [];
  db.servicios = db.servicios || [];
  db.especialistas = db.especialistas || [];
  db.cierres = db.cierres || [];

  // Recuperar cuentas de demostración faltantes
  seed.u.forEach(usuario => {
    if (!db.u.some(u => u.e === usuario.e)) {
      db.u.push({ ...usuario });
    }
  });

  save();
}

function save() {
  mem = db;

  try {
    localStorage.setItem(K, JSON.stringify(db));
  } catch (e) {
    console.error('No se pudieron guardar los datos:', e);
  }
}

function sesion(v) {
  try {
    if (v === undefined) {
      return sessionStorage.getItem(S);
    }

    if (v) {
      sessionStorage.setItem(S, v);
    } else {
      sessionStorage.removeItem(S);
    }
  } catch (e) {
    return mem && mem.ses;
  }
}

// ============================================
// FUNCIONES AUXILIARES
// ============================================

const $ = s => document.querySelector(s);

const h = s => String(s ?? '').replace(/[&<>"]/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;'
}[c]));

const cop = n => '$' + Math.round(n || 0).toLocaleString('es-CO');

const by = (l, id) => db[l].find(x => x.id == id) || {};

load();

// ============================================
// INICIO DE SESIÓN Y REGISTRO
// ============================================

let reg = false;

function modo(m) {
  reg = m == 2;

  $('#t1').className = reg ? '' : 'on';
  $('#t2').className = reg ? 'on' : '';
  $('#rn').style.display = reg ? 'block' : 'none';
  $('#ok').textContent = reg ? 'Crear cuenta' : 'Entrar';
  $('#er').textContent = '';

  $('#e').value = reg ? '' : 'admin@vayro.co';
  $('#p').value = reg ? '' : 'admin123';
}

function enviar() {
  const e = $('#e').value.trim().toLowerCase();
  const p = $('#p').value;

  const er = m => {
    $('#er').textContent = m;
  };

  if (!/^\S+@\S+\.\S+$/.test(e)) {
    return er('Escribe un correo válido');
  }

  // REGISTRO DE CLIENTES
  if (reg) {
    const n = $('#n').value.trim();

    if (!n) return er('Escribe tu nombre');

    if (p.length < 6) {
      return er('La contraseña debe tener mínimo 6 caracteres');
    }

    if (db.u.some(x => x.e === e)) {
      return er('Ese correo ya está registrado');
    }

    db.u.push({
      n,
      e,
      p,
      r: 'Cliente'
    });

    save();
    sesion(e);
    location.href = 'panel.html';
    return;
  }

  // INICIO DE SESIÓN
  const u = db.u.find(x => x.e === e && x.p && x.p === p);

  if (!u) {
    return er('Correo o contraseña incorrectos');
  }

  sesion(e);
  location.href = 'panel.html';
}

// ============================================
// CONFIGURACIÓN DEL PANEL
// ============================================

const E = {
  citas: {
    t: 'Citas',
    f: [
      ['cliente', 'Cliente', 'text'],
      ['esp', 'Especialista', 'sel:especialistas'],
      ['serv', 'Servicio', 'sel:servicios'],
      ['inicio', 'Inicio', 'datetime-local'],
      ['estado', 'Estado', 'opt:Reservada,Atendida,Cancelada']
    ]
  },

  servicios: {
    t: 'Servicios',
    f: [
      ['nombre', 'Nombre', 'text'],
      ['duracion', 'Duración (min)', 'number'],
      ['precio', 'Precio (COP)', 'number'],
      ['estado', 'Estado', 'opt:Activo,Inactivo']
    ]
  },

  especialistas: {
    t: 'Especialistas',
    f: [
      ['nombre', 'Nombre', 'text'],
      ['comision', 'Comisión (%)', 'number'],
      ['estado', 'Estado', 'opt:Activo,Inactivo']
    ]
  }
};

const TABS = {
  Administrador: [
    'citas',
    'agenda',
    'servicios',
    'especialistas',
    'comisiones',
    'cierre',
    'recordatorios'
  ],

  Especialista: [
    'citas',
    'agenda',
    'comisiones',
    'recordatorios'
  ],

  Cliente: [
    'citas',
    'agenda'
  ]
};

const TL = {
  citas: 'Citas',
  agenda: 'Agenda',
  servicios: 'Servicios',
  especialistas: 'Especialistas',
  comisiones: 'Comisiones',
  cierre: 'Cierre diario',
  recordatorios: 'Recordatorios'
};

// ============================================
// PANEL PRINCIPAL
// ============================================

function salir() {
  sesion(null);
  location.href = 'index.html';
}

function panel() {
  me = db.u.find(x => x.e === sesion());

  if (!me || !TABS[me.r]) {
    location.href = 'login.html';
    return;
  }

  tab = TABS[me.r][0];

  $('#who').textContent = me.n + ' · ' + me.r;

  $('#av').textContent = me.n
    .split(' ')
    .map(x => x[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  $('#hi').textContent = 'Hola, ' + me.n.split(' ')[0] + '.';

  app();
}

function app() {
  $('#tabs').innerHTML = TABS[me.r].map(t => `
    <button class="tab ${t == tab ? 'on' : ''}"
      onclick="tab='${t}';app()">
      ${TL[t]}
    </button>
  `).join('');

  const vistas = {
    comisiones: com,
    agenda,
    cierre,
    recordatorios: rec
  };

  if (vistas[tab]) {
    vistas[tab]();
  } else {
    list();
  }
}

// ============================================
// PERMISOS
// ============================================

const canNew = () =>
  me.r === 'Administrador' ||
  (me.r === 'Cliente' && tab === 'citas');

const canEdit = () =>
  me.r === 'Administrador';

const canDelete = () =>
  me.r === 'Administrador';

// ============================================
// CONSULTA DE REGISTROS
// ============================================

function rows() {
  let r = db[tab];

  if (tab === 'citas') {
    if (me.r === 'Cliente') {
      r = r.filter(c => c.cliente === me.n);
    }

    if (me.r === 'Especialista') {
      r = r.filter(c => c.esp == me.sp);
    }
  }

  return r;
}

function cell(f, v) {
  if (f[2].startsWith('sel:')) {
    return h(by(f[2].slice(4), v).nombre);
  }

  if (f[2] === 'datetime-local') {
    return h(String(v || '').replace('T', ' · '));
  }

  if (f[0] === 'precio') {
    return cop(v);
  }

  if (f[0] === 'comision') {
    return v + '%';
  }

  if (f[0] === 'estado') {
    return `<span class="pill">${h(v)}</span>`;
  }

  return h(v);
}

// ============================================
// LISTADO DE REGISTROS
// ============================================

function list() {
  const c = E[tab];
  const ef = c.f.find(f => f[0] === 'estado');

  $('#v').innerHTML = `
    <div class="card panel">

      <div class="bar">
        <b style="font-size:20px">${c.t}</b>

        ${canNew() ? `
          <button class="btn" onclick="abrirForm()">
            Nuevo
          </button>
        ` : ''}
      </div>

      <div class="bar">
        <input
          id="q"
          placeholder="Buscar…"
          oninput="filtra()"
          style="margin:0"
        >

        <select
          id="fe"
          onchange="filtra()"
          style="margin:0;max-width:190px"
        >
          <option value="">Todos los estados</option>

          ${ef[2].slice(4).split(',').map(o => `
            <option>${o}</option>
          `).join('')}
        </select>
      </div>

      <div class="tbl">
        <table>

          <tr>
            ${c.f.map(f => `<th>${f[1]}</th>`).join('')}
            <th></th>
          </tr>

          ${rows().map(r => `
            <tr
              data-t="${h(c.f.map(f =>
                cell(f, r[f[0]])
                  .replace(/<[^>]+>/g, '')
              ).join(' ').toLowerCase())}"
              data-e="${h(r.estado)}"
            >

              ${c.f.map(f => `
                <td>${cell(f, r[f[0]])}</td>
              `).join('')}

              <td style="text-align:right;white-space:nowrap">

                ${canEdit() ? `
                  <button
                    class="btn g"
                    onclick="abrirForm(${r.id})"
                  >
                    Editar
                  </button>
                ` : ''}

                ${canDelete() ? `
                  <button
                    class="btn g"
                    onclick="del(${r.id})"
                  >
                    Eliminar
                  </button>
                ` : ''}

              </td>
            </tr>
          `).join('') || `
            <tr>
              <td colspan="9" class="mu">
                Aún no hay registros.
              </td>
            </tr>
          `}

        </table>
      </div>
    </div>
  `;
}

// ============================================
// FORMULARIO DE CREACIÓN Y EDICIÓN
// ============================================

function abrirForm(id) {
  if (id && !canEdit()) {
    return toast('No tienes permiso para editar registros');
  }

  if (!id && !canNew()) {
    return toast('No tienes permiso para crear registros');
  }

  ed = id || null;

  const c = E[tab];
  const r = id ? db[tab].find(x => x.id == id) : {};

  const inp = f => {
    let v = r[f[0]] ?? '';

    if (!id && f[0] === 'cliente' && me.r === 'Cliente') {
      v = me.n;
    }

    if (!id && f[0] === 'estado') {
      v = 'Reservada';
    }

    const k = f[2];

    const dis =
      (me.r === 'Cliente' && f[0] === 'cliente')
        ? 'disabled'
        : '';

    if (k.startsWith('sel:')) {
      return `
        <select id="f_${f[0]}" ${dis}>
          ${db[k.slice(4)].filter(o => o.estado !== 'Inactivo').map(o => `
            <option
              value="${o.id}"
              ${o.id == v ? 'selected' : ''}
            >
              ${h(o.nombre)}
            </option>
          `).join('')}
        </select>
      `;
    }

    if (k.startsWith('opt:')) {
      const opciones = k.slice(4).split(',');

      return `
        <select id="f_${f[0]}">
          ${opciones.map(o => `
            <option ${o === v ? 'selected' : ''}>
              ${o}
            </option>
          `).join('')}
        </select>
      `;
    }

    return `
      <input
        id="f_${f[0]}"
        type="${k}"
        value="${h(v)}"
        ${dis}
      >
    `;
  };

  const m = document.createElement('div');
  m.className = 'mod';
  m.id = 'mod';

  m.innerHTML = `
    <div class="card">

      <h2 style="margin:0 0 12px">
        ${id ? 'Editar' : 'Nuevo'} ·
        ${c.t.slice(0, -1).toLowerCase()}
      </h2>

      ${c.f.map(f => `
        <label>${f[1]}</label>
        ${inp(f)}
      `).join('')}

      <p class="err" id="er"></p>

      <div style="display:flex;gap:8px;justify-content:flex-end">

        <button
          class="btn s"
          onclick="$('#mod').remove()"
        >
          Cancelar
        </button>

        <button
          class="btn"
          onclick="guardar()"
        >
          Guardar
        </button>

      </div>
    </div>
  `;

  document.body.append(m);
}

// ============================================
// GUARDAR REGISTROS
// ============================================

function guardar() {
  const c = E[tab];
  const o = {};

  c.f.forEach(f => {
    const el = $('#f_' + f[0]);

    let v = el.value.trim();

    if (f[2] === 'number') {
      v = Number(v);
    }

    if (f[2].startsWith('sel:')) {
      v = Number(v);
    }

    o[f[0]] = v;
  });

  const er = m => {
    $('#er').textContent = m;
  };

  // El cliente siempre queda asociado a su propia cuenta
  if (tab === 'citas' && me.r === 'Cliente') {
    o.cliente = me.n;
    o.estado = 'Reservada';
  }

  // El estado solo puede modificarlo el administrador
  if (tab === 'citas' && me.r !== 'Administrador') {
    const anterior = ed
      ? db.citas.find(x => x.id == ed)
      : null;

    o.estado = anterior ? anterior.estado : 'Reservada';
  }

  if (tab === 'servicios') {
    if (!o.nombre) {
      return er('Falta el nombre');
    }

    if (!(o.duracion > 0)) {
      return er('La duración debe ser mayor que cero');
    }

    if (!(o.precio >= 0)) {
      return er('El precio no puede ser negativo');
    }
  }

  if (tab === 'especialistas') {
    if (!o.nombre) {
      return er('Falta el nombre');
    }

    if (!(o.comision >= 0 && o.comision <= 100)) {
      return er('La comisión debe estar entre 0 y 100');
    }
  }

  if (tab === 'citas') {
    if (!o.cliente || !o.inicio || !o.esp || !o.serv) {
      return er('Completa todos los campos');
    }

    const servicio = by('servicios', o.serv);

    if (!servicio.id || servicio.estado === 'Inactivo') {
      return er('Selecciona un servicio activo');
    }

    const especialista = by('especialistas', o.esp);

    if (!especialista.id || especialista.estado === 'Inactivo') {
      return er('Selecciona un especialista activo');
    }

    const d = servicio.duracion || 0;
    const s = +new Date(o.inicio);
    const f = s + d * 60000;

    if (!Number.isFinite(s)) {
      return er('La fecha de la cita no es válida');
    }

    if (o.estado !== 'Cancelada' && db.citas.some(x => {
      if (x.id == ed || x.esp != o.esp || x.estado === 'Cancelada') {
        return false;
      }

      const inicioExistente = +new Date(x.inicio);
      const finExistente =
        inicioExistente +
        (by('servicios', x.serv).duracion || 0) * 60000;

      return s < finExistente && inicioExistente < f;
    })) {
      return er('Ese especialista ya tiene una cita que se cruza con ese horario');
    }
  }

  if (ed) {
    const registro = db[tab].find(x => x.id == ed);

    if (!registro) {
      return er('No se encontró el registro');
    }

    Object.assign(registro, o);
  } else {
    o.id = Math.max(0, ...db[tab].map(x => x.id || 0)) + 1;
    db[tab].push(o);
  }

  save();

  $('#mod').remove();

  toast(ed ? 'Cambios guardados' : 'Registro creado');

  ed = null;
  list();
}

// ============================================
// ELIMINAR REGISTROS
// ============================================

function del(id) {
  if (!canDelete()) {
    return toast('No tienes permiso para eliminar registros');
  }

  if (!confirm('¿Eliminar este registro?')) {
    return;
  }

  db[tab] = db[tab].filter(x => x.id != id);

  save();

  toast('Registro eliminado');

  list();
}

// ============================================
// COMISIONES
// ============================================

function com() {
  const r = db.citas
    .filter(c =>
      c.estado === 'Atendida' &&
      (me.r === 'Administrador' || c.esp == me.sp)
    )
    .map(c => {
      const s = by('servicios', c.serv);
      const e = by('especialistas', c.esp);

      const v = s.precio * e.comision / 100;

      return {
        c,
        s,
        e,
        v,
        n: s.precio - v
      };
    });

  const T = k => r.reduce((a, x) => a + x[k], 0);

  const g = {};

  r.forEach(x => {
    const a = g[x.e.id] = g[x.e.id] || {
      n: x.e.nombre,
      v: 0,
      w: 0
    };

    a.v += x.v;
    a.w += x.n;
  });

  const G = Object.values(g);

  const mx = Math.max(
    1,
    ...G.map(a => a.v + a.w)
  );

  $('#v').innerHTML = `
    <div class="stat">

      <div class="card">
        <span class="mu">Atenciones</span>
        <b>${r.length}</b>
      </div>

      <div class="card">
        <span class="mu">Comisiones</span>
        <b>${cop(T('v'))}</b>
      </div>

      <div class="card">
        <span class="mu">Parte del negocio</span>
        <b>${cop(T('n'))}</b>
      </div>

    </div>

    ${G.length ? `
      <div class="card panel" style="margin-bottom:16px">

        <b style="font-size:20px">
          Ingresos por especialista
        </b>

        <p class="lg">
          Morado oscuro: comisión ·
          Morado claro: parte del negocio
        </p>

        ${G.map(a => `
          <div class="bc">
            <span>${h(a.n)}</span>

            <div class="bt">
              <i style="width:${a.v / mx * 100}%"></i>
              <u style="width:${a.w / mx * 100}%"></u>
            </div>

            <b>${cop(a.v + a.w)}</b>
          </div>
        `).join('')}

      </div>
    ` : ''}

    <div class="card panel">

      <div class="bar">
        <b style="font-size:20px">
          Comisiones por atención
        </b>
      </div>

      <div class="tbl">
        <table>

          <tr>
            <th>Fecha</th>
            <th>Especialista</th>
            <th>Servicio</th>
            <th>Base</th>
            <th>%</th>
            <th>Comisión</th>
            <th>Estado</th>
          </tr>

          ${r.map(x => `
            <tr>
              <td>${h(x.c.inicio.slice(0, 10))}</td>
              <td>${h(x.e.nombre)}</td>
              <td>${h(x.s.nombre)}</td>
              <td>${cop(x.s.precio)}</td>
              <td>${x.e.comision}%</td>
              <td><b>${cop(x.v)}</b></td>
              <td>
                <span class="pill">
                  ${x.c.cierre ? 'Cerrada' : 'Pendiente'}
                </span>
              </td>
            </tr>
          `).join('') || `
            <tr>
              <td colspan="7" class="mu">
                Sin atenciones todavía.
              </td>
            </tr>
          `}

        </table>
      </div>
    </div>
  `;
}

// ============================================
// NOTIFICACIONES
// ============================================

function toast(m) {
  const t = document.createElement('div');

  t.className = 'toast';
  t.textContent = m;

  document.body.append(t);

  setTimeout(() => t.remove(), 2600);
}

// ============================================
// FILTROS
// ============================================

function filtra() {
  const q = $('#q').value.toLowerCase();
  const e = $('#fe').value;

  document.querySelectorAll('#v tr[data-t]').forEach(r => {
    r.hidden = !(
      r.dataset.t.includes(q) &&
      (!e || r.dataset.e == e)
    );
  });
}

function citasVis() {
  let r = db.citas;

  if (me.r === 'Cliente') {
    r = r.filter(c => c.cliente === me.n);
  }

  if (me.r === 'Especialista') {
    r = r.filter(c => c.esp == me.sp);
  }

  return r;
}

// ============================================
// AGENDA SEMANAL
// ============================================

let wo = null;
let fa = '';

const lun = d => {
  d = new Date(d);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};

const iso = d =>
  d.getFullYear() + '-' +
  String(d.getMonth() + 1).padStart(2, '0') + '-' +
  String(d.getDate()).padStart(2, '0');

function agenda() {
  if (wo === null) {
    const f = citasVis()
      .filter(c =>
        c.estado !== 'Cancelada' &&
        new Date(c.inicio) >= lun(new Date())
      )
      .sort((a, b) => a.inicio < b.inicio ? -1 : 1)[0];

    wo = f
      ? Math.round((lun(f.inicio) - lun(new Date())) / 604800000)
      : 0;
  }

  const s = lun(new Date());

  s.setDate(s.getDate() + wo * 7);

  const ds = [...Array(7)].map((_, i) => {
    const d = new Date(s);
    d.setDate(s.getDate() + i);
    return d;
  });

  const vis = citasVis().filter(c =>
    !fa || c.esp == fa
  );

  const f = d => d.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short'
  });

  $('#v').innerHTML = `
    <div class="card panel">

      <div class="bar">

        <button
          class="btn s"
          onclick="wo--;agenda()"
        >
          ←
        </button>

        <b>${f(ds[0])} – ${f(ds[6])}</b>

        <button
          class="btn s"
          onclick="wo++;agenda()"
        >
          →
        </button>

      </div>

      ${me.r === 'Administrador' ? `
        <select
          onchange="fa=this.value;agenda()"
          style="max-width:260px"
        >
          <option value="">Todos los especialistas</option>

          ${db.especialistas.map(e => `
            <option
              value="${e.id}"
              ${e.id == fa ? 'selected' : ''}
            >
              ${h(e.nombre)}
            </option>
          `).join('')}

        </select>
      ` : ''}

      <div class="week">

        ${ds.map(d => {
          const cs = vis
            .filter(c => c.inicio.slice(0, 10) === iso(d))
            .sort((a, b) => a.inicio < b.inicio ? -1 : 1);

          return `
            <div class="day">

              <b>
                ${d.toLocaleDateString('es-CO', {
                  weekday: 'short',
                  day: 'numeric'
                })}
              </b>

              ${cs.map(c => `
                <div class="ev ${c.estado}">
                  <b>${c.inicio.slice(11, 16)}</b>

                  ${h(by('servicios', c.serv).nombre)}

                  <br>

                  <small>
                    ${h(by('especialistas', c.esp).nombre)}
                  </small>
                </div>
              `).join('') || `
                <small class="mu">Libre</small>
              `}

            </div>
          `;
        }).join('')}

      </div>
    </div>
  `;
}

// ============================================
// CIERRE DIARIO
// ============================================

let fc = '';

const pendDia = () =>
  db.citas.filter(c =>
    c.estado === 'Atendida' &&
    !c.cierre &&
    c.inicio.slice(0, 10) === fc
  );

const calc = c => {
  const s = by('servicios', c.serv);
  const e = by('especialistas', c.esp);

  return {
    b: s.precio,
    v: s.precio * e.comision / 100
  };
};

function cierre() {
  fc = fc ||
    db.citas
      .filter(c => c.estado === 'Atendida' && !c.cierre)
      .map(c => c.inicio.slice(0, 10))
      .sort()[0] ||
    iso(new Date());

  const p = pendDia();

  const T = p.reduce((a, c) => ({
    b: a.b + calc(c).b,
    v: a.v + calc(c).v
  }), {
    b: 0,
    v: 0
  });

  const ya = db.cierres.some(x => x.fecha === fc);

  $('#v').innerHTML = `
    <div class="card panel">

      <div class="bar">

        <b style="font-size:20px">
          Cierre diario
        </b>

        <input
          type="date"
          value="${fc}"
          onchange="fc=this.value;cierre()"
          style="width:auto;margin:0"
        >

      </div>

      <div class="stat">

        <div class="card">
          <span class="mu">Atenciones</span>
          <b>${p.length}</b>
        </div>

        <div class="card">
          <span class="mu">Ventas</span>
          <b>${cop(T.b)}</b>
        </div>

        <div class="card">
          <span class="mu">Comisiones</span>
          <b>${cop(T.v)}</b>
        </div>

        <div class="card">
          <span class="mu">Negocio</span>
          <b>${cop(T.b - T.v)}</b>
        </div>

      </div>

      ${ya
        ? '<p class="mu">Este día ya está cerrado.</p>'
        : p.length
          ? '<button class="btn" onclick="cerrar()">Cerrar día</button>'
          : '<p class="mu">No hay atenciones por cerrar en esa fecha.</p>'
      }

    </div>

    <div class="card panel" style="margin-top:16px">

      <b style="font-size:20px">
        Cierres hechos
      </b>

      <div class="tbl">
        <table>

          <tr>
            <th>Fecha</th>
            <th>Atenciones</th>
            <th>Ventas</th>
            <th>Comisiones</th>
            <th>Negocio</th>
          </tr>

          ${db.cierres.map(x => `
            <tr>
              <td>${h(x.fecha)}</td>
              <td>${x.n}</td>
              <td>${cop(x.b)}</td>
              <td>${cop(x.v)}</td>
              <td>${cop(x.b - x.v)}</td>
            </tr>
          `).join('') || `
            <tr>
              <td colspan="5" class="mu">
                Todavía no hay cierres.
              </td>
            </tr>
          `}

        </table>
      </div>
    </div>
  `;
}

function cerrar() {
  if (db.cierres.some(x => x.fecha === fc)) {
    return toast('Ese día ya estaba cerrado');
  }

  const p = pendDia();

  const T = p.reduce((a, c) => ({
    b: a.b + calc(c).b,
    v: a.v + calc(c).v
  }), {
    b: 0,
    v: 0
  });

  const id = Math.max(
    0,
    ...db.cierres.map(x => x.id || 0)
  ) + 1;

  db.cierres.push({
    id,
    fecha: fc,
    n: p.length,
    b: T.b,
    v: T.v
  });

  p.forEach(c => {
    c.cierre = id;
  });

  save();

  toast('Día cerrado');

  cierre();
}

// ============================================
// RECORDATORIOS
// ============================================

function rec() {
  const r = citasVis()
    .filter(c => c.estado === 'Reservada')
    .sort((a, b) => a.inicio < b.inicio ? -1 : 1);

  $('#v').innerHTML = `
    <div class="card panel">

      <div class="bar">
        <b style="font-size:20px">
          Recordatorios
        </b>
      </div>

      <div class="tbl">
        <table>

          <tr>
            <th>Cliente</th>
            <th>Servicio</th>
            <th>Cuándo</th>
            <th>Estado</th>
            <th></th>
          </tr>

          ${r.map(c => `
            <tr>

              <td>${h(c.cliente)}</td>

              <td>
                ${h(by('servicios', c.serv).nombre)}
              </td>

              <td>
                ${h(c.inicio.replace('T', ' · '))}
              </td>

              <td>
                <span class="pill">
                  ${c.av ? 'Avisado' : 'Por avisar'}
                </span>
              </td>

              <td style="text-align:right">

                ${me.r === 'Administrador' ? `
                  <button
                    class="btn g"
                    onclick="avisar(${c.id})"
                  >
                    ${c.av ? 'Desmarcar' : 'Marcar avisado'}
                  </button>
                ` : ''}

              </td>

            </tr>
          `).join('') || `
            <tr>
              <td colspan="5" class="mu">
                No hay citas reservadas.
              </td>
            </tr>
          `}

        </table>
      </div>
    </div>
  `;
}

function avisar(id) {
  if (me.r !== 'Administrador') {
    return toast('No tienes permiso para modificar recordatorios');
  }

  const c = db.citas.find(x => x.id == id);

  if (!c) return;

  c.av = !c.av;

  save();

  toast(c.av ? 'Cliente avisado' : 'Aviso desmarcado');

  rec();
}

// ============================================
// INICIALIZACIÓN AUTOMÁTICA
// ============================================

if (document.body.dataset.page === 'panel') {
  panel();
}

if (
  document.body.dataset.page === 'login' &&
  sesion() &&
  db.u.some(x => x.e === sesion())
) {
  location.href = 'panel.html';
}

// ============================================
// INICIO DE SESIÓN CON GOOGLE
// ============================================

// Pega aquí tu Client ID de Google
const GOOGLE_CLIENT_ID = '';

const G_SVG = '<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';

function googleInit() {
  const box = $('#g-btn');

  if (!box) return;

  box.innerHTML =
    '<button class="btn gbtn" onclick="googleFalta()">' +
    G_SVG +
    'Continuar con Google</button>';

  if (!GOOGLE_CLIENT_ID || !window.google || !google.accounts) {
    return;
  }

  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: googleOk
  });

  box.innerHTML = '';

  google.accounts.id.renderButton(box, {
    theme: 'outline',
    size: 'large',
    shape: 'pill',
    text: 'continue_with',
    width: 320
  });
}

function googleFalta() {
  $('#er').textContent = GOOGLE_CLIENT_ID
    ? 'No cargó Google. Revisa el internet y abre la página con http://localhost (no con doble clic).'
    : 'Falta poner tu Client ID de Google en JS/app.js';
}

function googleOk(r) {
  try {
    const p = JSON.parse(
      decodeURIComponent(
        escape(
          atob(
            r.credential
              .split('.')[1]
              .replace(/-/g, '+')
              .replace(/_/g, '/')
          )
        )
      )
    );

    if (!p.email || p.email_verified === false) {
      return $('#er').textContent = 'Google no verificó ese correo';
    }

    const e = p.email.toLowerCase();

    let u = db.u.find(x => x.e === e);

    if (!u) {
      u = {
        n: p.name || e,
        e,
        p: '',
        r: 'Cliente'
      };

      db.u.push(u);

      save();
    }

    sesion(e);

    location.href = 'panel.html';

  } catch (x) {
    $('#er').textContent = 'No se pudo iniciar con Google';
  }
}

if (document.body.dataset.page === 'login') {
  window.addEventListener('load', googleInit);
}
