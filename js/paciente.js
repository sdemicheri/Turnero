/* paciente.js */

var stepActual = 1;
var medicoSelId = null;
var diaSelIso = null;
var diaSelFechaHumana = null;
var horaSelStr = null;

/* ── INIT ──────────────────────────────── */
window.addEventListener('DOMContentLoaded', function() {
  var cfg = getConfig();
  var el = document.getElementById('nombre-consultorio');
  if (el) el.textContent = cfg.nombre || 'San Martín';
  renderMedicos();
});

/* ── RENDER MÉDICOS ───────────────────── */
function renderMedicos() {
  var medicos = getMedicos();
  var grid = document.getElementById('lista-medicos');
  if (!grid) return;
  grid.innerHTML = '';
  medicos.forEach(function(m) {
    var div = document.createElement('div');
    div.className = 'medico-card';
    div.dataset.id = m.id;
    div.onclick = function() { selMedico(m.id); };
    var diasStr = m.dias.join(', ');
    div.innerHTML =
      '<div class="medico-avatar" style="background:'+COLORES[m.color]+';color:'+COLORES_TEXT[m.color]+'">'+ iniciales(m.nombre) +'</div>'+
      '<div class="medico-info">'+
        '<div class="nombre">'+m.nombre+'</div>'+
        '<div class="especialidad">'+m.especialidad+'</div>'+
        '<div class="horario">'+diasStr+' · '+m.desde+' a '+m.hasta+'</div>'+
      '</div>'+
      '<div class="check-sel">✓</div>';
    grid.appendChild(div);
  });
}

function selMedico(id) {
  medicoSelId = id;
  diaSelIso = null;
  horaSelStr = null;
  document.querySelectorAll('.medico-card').forEach(function(c) {
    c.classList.toggle('selected', parseInt(c.dataset.id) === id);
  });
  document.getElementById('btn-1-2').disabled = false;
}

/* ── PASO 2: DÍAS ─────────────────────── */
function renderDias() {
  var medicos = getMedicos();
  var medico = medicos.find(function(m){ return m.id === medicoSelId; });
  if (!medico) return;

  var dias = getDiasDisponibles(medico);
  var grid = document.getElementById('dias-grid');
  grid.innerHTML = '';

  if (dias.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-2);font-size:14px">No hay días disponibles en los próximos 14 días.</p>';
    return;
  }

  dias.forEach(function(d) {
    var btn = document.createElement('div');
    btn.className = 'dia-btn';
    btn.innerHTML =
      '<div class="d-nombre">'+d.diaNombre+'</div>'+
      '<div class="d-num">'+d.diaNum+'</div>'+
      '<div class="d-libres">'+d.libres+' libres</div>';
    btn.onclick = function() { selDia(d, btn); };
    grid.appendChild(btn);
  });

  document.getElementById('horarios-section').classList.add('hidden');
  document.getElementById('btn-2-3').disabled = true;
}

function selDia(diaObj, btnEl) {
  diaSelIso = diaObj.iso;
  diaSelFechaHumana = diaObj.fechaHumana;
  horaSelStr = null;

  document.querySelectorAll('.dia-btn').forEach(function(b){ b.classList.remove('selected'); });
  btnEl.classList.add('selected');

  renderSlots(diaObj);
  document.getElementById('horarios-section').classList.remove('hidden');
  document.getElementById('btn-2-3').disabled = true;
}

function renderSlots(diaObj) {
  var label = document.getElementById('horarios-label');
  label.textContent = 'Horarios — ' + diaObj.fechaHumana;

  var grid = document.getElementById('slots-grid');
  grid.innerHTML = '';

  diaObj.slots.forEach(function(s) {
    var div = document.createElement('div');
    div.className = 'slot' + (s.libre ? '' : ' ocupado');
    div.textContent = s.hora;
    if (s.libre) {
      div.onclick = function() { selSlot(s.hora, div); };
    }
    grid.appendChild(div);
  });
}

function selSlot(hora, elDiv) {
  horaSelStr = hora;
  document.querySelectorAll('.slot:not(.ocupado)').forEach(function(s){ s.classList.remove('selected'); });
  elDiv.classList.add('selected');
  document.getElementById('btn-2-3').disabled = false;
}

/* ── PASO 3: RESUMEN ──────────────────── */
function renderResumen() {
  var medicos = getMedicos();
  var medico = medicos.find(function(m){ return m.id === medicoSelId; });
  var el = document.getElementById('resumen-turno');
  el.innerHTML =
    '<strong>'+medico.nombre+'</strong> — '+medico.especialidad+'<br>'+
    diaSelFechaHumana + ' a las <strong>' + horaSelStr + ' hs</strong>';
}

/* ── CONFIRMAR TURNO ──────────────────── */
function confirmarTurno() {
  var nombre = document.getElementById('inp-nombre').value.trim();
  var tel = document.getElementById('inp-tel').value.trim();
  if (!nombre || !tel) {
    alert('Por favor completá tu nombre y WhatsApp.');
    return;
  }
  var motivo = document.getElementById('inp-motivo').value.trim();

  var fechaISO = diaSelIso + 'T' + horaSelStr;
  var turnos = getTurnos();
  var nuevo = {
    id: generarId(),
    medicoId: medicoSelId,
    paciente: nombre,
    tel: tel,
    motivo: motivo,
    fecha: fechaISO,
    estado: 'pendiente'
  };
  turnos.push(nuevo);
  saveTurnos(turnos);

  var medicos = getMedicos();
  var medico = medicos.find(function(m){ return m.id === medicoSelId; });

  var detalle = document.getElementById('confirmacion-detalle');
  detalle.innerHTML =
    '<strong>'+nombre+'</strong><br>'+
    medico.nombre+' — '+medico.especialidad+'<br>'+
    diaSelFechaHumana+' a las <strong>'+horaSelStr+' hs</strong>';

  goStep(4);
}

function nuevoTurno() {
  medicoSelId = null;
  diaSelIso = null;
  horaSelStr = null;
  document.getElementById('inp-nombre').value = '';
  document.getElementById('inp-tel').value = '';
  document.getElementById('inp-motivo').value = '';
  document.querySelectorAll('.medico-card').forEach(function(c){ c.classList.remove('selected'); });
  document.getElementById('btn-1-2').disabled = true;
  goStep(1);
}

/* ── NAVEGACIÓN ───────────────────────── */
function goStep(n) {
  if (n === 2) renderDias();
  if (n === 3) renderResumen();

  [1,2,3,4].forEach(function(i){
    var el = document.getElementById('step'+i);
    if (el) el.classList.toggle('hidden', i !== n);
  });

  ['step-ind-1','step-ind-2','step-ind-3'].forEach(function(id, i){
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('active','done');
    if (i+1 < n) el.classList.add('done');
    else if (i+1 === n) el.classList.add('active');
  });

  stepActual = n;
  window.scrollTo({top: 0, behavior: 'smooth'});
}
