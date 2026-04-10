/* admin.js */

window.addEventListener('DOMContentLoaded', function() {
  var cfg = getConfig();
  var el = document.getElementById('sidebar-nombre');
  if (el) el.textContent = cfg.nombre || 'San Martín';
  cargarConfig();
  showSection('hoy');
  poblarFiltroMedico();
  poblarSelectMedicoModal();
});

/* ── NAVEGACIÓN SECCIONES ──────────────── */
function showSection(sec) {
  ['hoy','semana','recordatorios','medicos','configuracion'].forEach(function(s){
    var el = document.getElementById('sec-'+s);
    if (el) el.classList.toggle('hidden', s !== sec);
  });
  document.querySelectorAll('.nav-item').forEach(function(el, i){
    el.classList.remove('active');
  });
  var mapping = ['hoy','semana','recordatorios','medicos','configuracion'];
  var idx = mapping.indexOf(sec);
  var navItems = document.querySelectorAll('.nav-item');
  if (navItems[idx]) navItems[idx].classList.add('active');

  if (sec === 'hoy') renderTurnosHoy();
  if (sec === 'semana') renderSemana();
  if (sec === 'recordatorios') renderRecordatorios();
  if (sec === 'medicos') renderMedicosAdmin();
  return false;
}

/* ── HOY ───────────────────────────────── */
function renderTurnosHoy() {
  var fechaEl = document.getElementById('fecha-hoy');
  var hoy = new Date();
  if (fechaEl) {
    var DIAS = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
    var MESES_L = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    fechaEl.textContent = DIAS[hoy.getDay()] + ' ' + hoy.getDate() + ' de ' + MESES_L[hoy.getMonth()] + ' de ' + hoy.getFullYear();
  }

  var turnos = getTurnos();
  var hoyStr = hoy.getFullYear()+'-'+String(hoy.getMonth()+1).padStart(2,'0')+'-'+String(hoy.getDate()).padStart(2,'0');
  var turnosHoy = turnos.filter(function(t){ return t.fecha.slice(0,10) === hoyStr; });

  var filtroMed = document.getElementById('filtro-medico').value;
  var filtroEst = document.getElementById('filtro-estado').value;
  if (filtroMed) turnosHoy = turnosHoy.filter(function(t){ return t.medicoId == filtroMed; });
  if (filtroEst) turnosHoy = turnosHoy.filter(function(t){ return t.estado === filtroEst; });

  turnosHoy.sort(function(a,b){ return a.fecha.localeCompare(b.fecha); });

  var stats = document.getElementById('stats-hoy');
  var confirmados = turnosHoy.filter(function(t){ return t.estado==='confirmado'; }).length;
  var pendientes = turnosHoy.filter(function(t){ return t.estado==='pendiente'; }).length;
  var cancelados = turnosHoy.filter(function(t){ return t.estado==='cancelado'; }).length;
  stats.innerHTML =
    statCard('Turnos hoy', turnosHoy.length, '') +
    statCard('Confirmados', confirmados, 'color:var(--verde)') +
    statCard('Pendientes', pendientes, 'color:var(--warn)') +
    statCard('Cancelados', cancelados, 'color:var(--danger)');

  var tabla = document.getElementById('tabla-hoy');
  if (turnosHoy.length === 0) {
    tabla.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-2);font-size:14px">No hay turnos para este día con los filtros seleccionados.</div>';
    return;
  }

  var medicos = getMedicos();
  var html = '<div class="tabla-header"><div>Hora</div><div>Paciente</div><div class="col-tel">WhatsApp</div><div>Estado</div><div>Acciones</div></div>';
  turnosHoy.forEach(function(t) {
    var med = medicos.find(function(m){ return m.id === t.medicoId; }) || {};
    var badge = badgeEstado(t.estado);
    var acciones = '';
    if (t.estado === 'pendiente') {
      acciones += '<button class="btn-confirmar-admin" onclick="cambiarEstado('+t.id+',\'confirmado\')">Confirmar</button>';
    }
    if (t.estado !== 'cancelado') {
      acciones += '<button class="btn-cancelar" onclick="cambiarEstado('+t.id+',\'cancelado\')">Cancelar</button>';
    }
    html += '<div class="turno-fila">'+
      '<div class="turno-hora">'+formatHora(t.fecha)+'</div>'+
      '<div><div class="turno-paciente">'+t.paciente+'</div><div style="font-size:12px;color:var(--text-2)">'+((med.nombre)||'')+'</div></div>'+
      '<div class="turno-tel">'+t.tel+'</div>'+
      '<div>'+badge+'</div>'+
      '<div class="acciones">'+acciones+'</div>'+
    '</div>';
  });
  tabla.innerHTML = html;
}

function statCard(label, value, style) {
  return '<div class="stat-card"><div class="stat-label">'+label+'</div><div class="stat-value" style="'+style+'">'+value+'</div></div>';
}

function badgeEstado(estado) {
  var map = { confirmado:'badge-ok', pendiente:'badge-warn', cancelado:'badge-danger', nuevo:'badge-info' };
  var cls = map[estado] || 'badge-info';
  return '<span class="badge '+cls+'">'+estado.charAt(0).toUpperCase()+estado.slice(1)+'</span>';
}

function cambiarEstado(id, nuevoEstado) {
  var turnos = getTurnos();
  turnos.forEach(function(t){ if (t.id === id) t.estado = nuevoEstado; });
  saveTurnos(turnos);
  renderTurnosHoy();
  toast('Turno actualizado.');
}

function poblarFiltroMedico() {
  var sel = document.getElementById('filtro-medico');
  if (!sel) return;
  var medicos = getMedicos();
  medicos.forEach(function(m){
    var opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.nombre;
    sel.appendChild(opt);
  });
}

/* ── SEMANA ────────────────────────────── */
function renderSemana() {
  var grid = document.getElementById('semana-grid');
  var turnos = getTurnos();
  var medicos = getMedicos();
  var hoy = new Date();
  var DIAS_N = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  var MESES_C = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  var html = '';
  for (var i = 0; i < 7; i++) {
    var d = new Date(hoy);
    d.setDate(d.getDate() + i);
    var isoD = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    var tDia = turnos.filter(function(t){ return t.fecha.slice(0,10) === isoD && t.estado !== 'cancelado'; });
    tDia.sort(function(a,b){ return a.fecha.localeCompare(b.fecha); });
    var label = (i===0?'Hoy':'') || DIAS_N[d.getDay()]+' '+d.getDate()+' '+MESES_C[d.getMonth()];
    html += '<div class="semana-dia-card">';
    html += '<div class="semana-dia-header">'+label+' <span style="font-weight:400;color:var(--text-2)">('+tDia.length+')</span></div>';
    if (tDia.length === 0) {
      html += '<div class="semana-sin-turnos">Sin turnos</div>';
    } else {
      tDia.forEach(function(t){
        var med = medicos.find(function(m){ return m.id === t.medicoId; }) || {};
        html += '<div class="semana-turno-item">'+
          '<div class="semana-turno-hora">'+formatHora(t.fecha)+'</div>'+
          '<div style="font-size:13px;font-weight:500">'+t.paciente+'</div>'+
          '<div style="font-size:12px;color:var(--text-2)">'+((med.nombre)||'')+'</div>'+
        '</div>';
      });
    }
    html += '</div>';
  }
  grid.innerHTML = html;
}

/* ── RECORDATORIOS ─────────────────────── */
function renderRecordatorios() {
  var tabla = document.getElementById('tabla-recordatorios');
  var turnos = getTurnos();
  var medicos = getMedicos();
  var manana = new Date();
  manana.setDate(manana.getDate() + 1);
  var mananaStr = manana.getFullYear()+'-'+String(manana.getMonth()+1).padStart(2,'0')+'-'+String(manana.getDate()).padStart(2,'0');

  var tManana = turnos.filter(function(t){ return t.fecha.slice(0,10) === mananaStr && t.estado !== 'cancelado'; });

  var html = '<div class="rec-fila rec-header"><div>Paciente</div><div>Turno</div><div>Estado recordatorio</div><div>WhatsApp</div></div>';
  if (tManana.length === 0) {
    html += '<div style="padding:20px;text-align:center;color:var(--text-2);font-size:14px">No hay turnos para mañana.</div>';
  } else {
    tManana.forEach(function(t){
      var med = medicos.find(function(m){ return m.id === t.medicoId; }) || {};
      var rec = t.recordatorio || 'pendiente';
      var badge = rec === 'enviado' ? '<span class="badge badge-ok">Enviado</span>' : '<span class="badge badge-warn">Pendiente</span>';
      html += '<div class="rec-fila">'+
        '<div style="font-weight:500">'+t.paciente+'</div>'+
        '<div style="font-size:13px;color:var(--text-2)">'+((med.nombre)||'')+' · '+formatHora(t.fecha)+'</div>'+
        '<div>'+badge+'</div>'+
        '<div style="font-size:13px;color:var(--text-2)">'+t.tel+'</div>'+
      '</div>';
    });
  }
  tabla.innerHTML = html;
}

function simularRecordatorios() {
  var turnos = getTurnos();
  var manana = new Date();
  manana.setDate(manana.getDate() + 1);
  var mananaStr = manana.getFullYear()+'-'+String(manana.getMonth()+1).padStart(2,'0')+'-'+String(manana.getDate()).padStart(2,'0');
  var enviados = 0;
  turnos.forEach(function(t){
    if (t.fecha.slice(0,10) === mananaStr && t.estado !== 'cancelado' && t.recordatorio !== 'enviado') {
      t.recordatorio = 'enviado';
      enviados++;
    }
  });
  saveTurnos(turnos);
  renderRecordatorios();
  toast('Se simuló el envío de '+enviados+' recordatorio(s).');
}

/* ── PROFESIONALES ─────────────────────── */
function renderMedicosAdmin() {
  var medicos = getMedicos();
  var lista = document.getElementById('lista-medicos-admin');
  if (!lista) return;
  if (medicos.length === 0) {
    lista.innerHTML = '<p style="color:var(--text-2)">No hay profesionales cargados.</p>';
    return;
  }
  lista.innerHTML = medicos.map(function(m){
    return '<div class="medico-admin-card">'+
      '<div class="medico-avatar" style="background:'+COLORES[m.color]+';color:'+COLORES_TEXT[m.color]+';width:48px;height:48px;flex-shrink:0">'+iniciales(m.nombre)+'</div>'+
      '<div class="medico-admin-info">'+
        '<div class="medico-admin-nombre">'+m.nombre+'</div>'+
        '<div class="medico-admin-esp">'+m.especialidad+'</div>'+
        '<div class="medico-admin-horario">'+m.dias.join(', ')+' · '+m.desde+' a '+m.hasta+' · cada '+m.duracion+' min</div>'+
      '</div>'+
      '<button class="btn-eliminar" onclick="eliminarMedico('+m.id+')">Eliminar</button>'+
    '</div>';
  }).join('');
}

function eliminarMedico(id) {
  if (!confirm('¿Eliminar este profesional? Se borrarán sus turnos futuros.')) return;
  var medicos = getMedicos().filter(function(m){ return m.id !== id; });
  saveMedicos(medicos);
  renderMedicosAdmin();
  toast('Profesional eliminado.');
}

function abrirModalMedico() {
  document.getElementById('modal-medico').classList.remove('hidden');
}

function guardarMedico() {
  var nombre = document.getElementById('med-nombre').value.trim();
  var esp = document.getElementById('med-esp').value.trim();
  var dias = Array.from(document.querySelectorAll('input[name="dias-med"]:checked')).map(function(c){ return c.value; });
  var desde = document.getElementById('med-desde').value;
  var hasta = document.getElementById('med-hasta').value;
  var dur = parseInt(document.getElementById('med-duracion').value);

  if (!nombre || !esp || dias.length === 0) {
    alert('Completá nombre, especialidad y al menos un día.');
    return;
  }

  var medicos = getMedicos();
  var colorIdx = medicos.length % COLORES.length;
  var nuevo = { id: generarId(), nombre: nombre, especialidad: esp, dias: dias, desde: desde, hasta: hasta, duracion: dur, color: colorIdx };
  medicos.push(nuevo);
  saveMedicos(medicos);
  cerrarModal('modal-medico');
  renderMedicosAdmin();
  poblarSelectMedicoModal();
  toast('Profesional agregado.');
}

/* ── NUEVO TURNO MANUAL ────────────────── */
function poblarSelectMedicoModal() {
  var sel = document.getElementById('modal-medico-sel') || document.getElementById('modal-medico');
  if (!sel) return;
  var medicos = getMedicos();
  sel.innerHTML = medicos.map(function(m){
    return '<option value="'+m.id+'">'+m.nombre+' — '+m.especialidad+'</option>';
  }).join('');
}

function abrirModalNuevoTurno() {
  var sel = document.getElementById('modal-medico');
  if (sel) {
    var medicos = getMedicos();
    sel.innerHTML = medicos.map(function(m){
      return '<option value="'+m.id+'">'+m.nombre+'</option>';
    }).join('');
  }
  document.getElementById('modal-turno').classList.remove('hidden');
}

function guardarNuevoTurno() {
  var medicoId = parseInt(document.getElementById('modal-medico').value);
  var nombre = document.getElementById('modal-nombre').value.trim();
  var tel = document.getElementById('modal-tel').value.trim();
  var fecha = document.getElementById('modal-fecha').value;
  var motivo = document.getElementById('modal-motivo').value.trim();

  if (!nombre || !tel || !fecha) {
    alert('Completá todos los campos obligatorios.');
    return;
  }

  var turnos = getTurnos();
  turnos.push({ id: generarId(), medicoId: medicoId, paciente: nombre, tel: tel, motivo: motivo, fecha: fecha, estado: 'confirmado' });
  saveTurnos(turnos);
  cerrarModal('modal-turno');
  renderTurnosHoy();
  toast('Turno registrado.');
}

/* ── CONFIGURACIÓN ─────────────────────── */
function cargarConfig() {
  var cfg = getConfig();
  var set = function(id, val) { var el=document.getElementById(id); if(el) el.value=val||''; };
  set('cfg-nombre', cfg.nombre);
  set('cfg-direccion', cfg.direccion);
  set('cfg-telefono', cfg.telefono);
  set('cfg-mensaje', cfg.mensaje);
}

function guardarConfig() {
  var get = function(id){ var el=document.getElementById(id); return el?el.value.trim():''; };
  var cfg = { nombre: get('cfg-nombre'), direccion: get('cfg-direccion'), telefono: get('cfg-telefono'), mensaje: get('cfg-mensaje') };
  saveConfig(cfg);
  var el = document.getElementById('sidebar-nombre');
  if (el) el.textContent = cfg.nombre || 'Consultorio';
  toast('Configuración guardada.');
}

/* ── MODALES / TOAST ───────────────────── */
function cerrarModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(function(){ el.classList.add('hidden'); }, 3000);
}

window.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.add('hidden');
  }
});
