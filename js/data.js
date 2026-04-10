/* data.js — capa de datos compartida entre paciente y admin */

var COLORES = ['#E6F1FB', '#E1F5EE', '#FAECE7', '#EEEDFE', '#FAEEDA'];
var COLORES_TEXT = ['#0C447C', '#085041', '#712B13', '#3C3489', '#633806'];

/* ── MÉDICOS POR DEFECTO ─────────────────── */
var MEDICOS_DEFAULT = [
  {
    id: 1,
    nombre: 'Dra. García',
    especialidad: 'Odontología general',
    dias: ['Lun','Mar','Mié','Jue','Vie'],
    desde: '09:00',
    hasta: '13:00',
    duracion: 30,
    color: 0
  },
  {
    id: 2,
    nombre: 'Dr. Pérez',
    especialidad: 'Clínica general',
    dias: ['Mar','Mié','Jue'],
    desde: '10:00',
    hasta: '17:00',
    duracion: 30,
    color: 1
  },
  {
    id: 3,
    nombre: 'Dra. Romero',
    especialidad: 'Pediatría',
    dias: ['Lun','Mar','Mié'],
    desde: '08:00',
    hasta: '12:00',
    duracion: 30,
    color: 2
  }
];

/* ── TURNOS DE EJEMPLO ───────────────────── */
var HOY = new Date();
function fechaStr(offset, hora) {
  var d = new Date(HOY);
  d.setDate(d.getDate() + offset);
  var y = d.getFullYear();
  var m = String(d.getMonth()+1).padStart(2,'0');
  var dd = String(d.getDate()).padStart(2,'0');
  return y+'-'+m+'-'+dd+'T'+hora;
}

var TURNOS_DEFAULT = [
  { id: 101, medicoId: 1, paciente: 'Juan Rodríguez', tel: '351 555 1234', motivo: 'Control', fecha: fechaStr(0,'09:00'), estado: 'confirmado' },
  { id: 102, medicoId: 2, paciente: 'Ana Martínez',   tel: '351 555 5678', motivo: 'Consulta', fecha: fechaStr(0,'10:30'), estado: 'pendiente' },
  { id: 103, medicoId: 3, paciente: 'Carlos López',   tel: '351 555 9012', motivo: 'Pediatría', fecha: fechaStr(0,'11:00'), estado: 'confirmado' },
  { id: 104, medicoId: 1, paciente: 'Laura Díaz',     tel: '351 555 3456', motivo: '', fecha: fechaStr(0,'14:00'), estado: 'pendiente' },
  { id: 105, medicoId: 2, paciente: 'Martín González',tel: '351 555 7890', motivo: '', fecha: fechaStr(1,'10:00'), estado: 'confirmado' },
  { id: 106, medicoId: 3, paciente: 'Sofía Vera',     tel: '351 555 2345', motivo: 'Fiebre', fecha: fechaStr(1,'09:00'), estado: 'confirmado' },
  { id: 107, medicoId: 1, paciente: 'Roberto Soria',  tel: '351 555 6789', motivo: 'Caries', fecha: fechaStr(2,'09:30'), estado: 'pendiente' },
];

/* ── HELPERS DE STORAGE ──────────────────── */
function getMedicos() {
  try {
    var raw = localStorage.getItem('medicos');
    return raw ? JSON.parse(raw) : MEDICOS_DEFAULT;
  } catch(e) { return MEDICOS_DEFAULT; }
}
function saveMedicos(m) {
  localStorage.setItem('medicos', JSON.stringify(m));
}

function getTurnos() {
  try {
    var raw = localStorage.getItem('turnos');
    return raw ? JSON.parse(raw) : TURNOS_DEFAULT;
  } catch(e) { return TURNOS_DEFAULT; }
}
function saveTurnos(t) {
  localStorage.setItem('turnos', JSON.stringify(t));
}

function getConfig() {
  try {
    var raw = localStorage.getItem('config');
    return raw ? JSON.parse(raw) : {
      nombre: 'San Martín',
      direccion: 'Av. San Martín 1234, Villa María',
      telefono: '',
      mensaje: 'Hola {nombre}! Te recordamos tu turno para mañana con {medico} a las {hora} hs. Si no podés asistir respondé CANCELAR. — Consultorio {consultorio}'
    };
  } catch(e) { return {}; }
}
function saveConfig(c) {
  localStorage.setItem('config', JSON.stringify(c));
}

/* ── UTILIDADES ──────────────────────────── */
function generarId() {
  return Date.now();
}

function iniciales(nombre) {
  return nombre.split(' ').slice(-2).map(function(p){ return p[0]; }).join('').toUpperCase().slice(0,2);
}

var DIAS_SEMANA = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function formatFechaHumana(isoStr) {
  var d = new Date(isoStr);
  return DIAS_SEMANA[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()];
}

function formatHora(isoStr) {
  var d = new Date(isoStr);
  return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
}

function esMismaFecha(isoA, isoB) {
  return isoA.slice(0,10) === isoB.slice(0,10);
}

/* Genera los slots libres de un médico para una fecha dada */
function getSlotsLibres(medico, fechaIso) {
  var d = new Date(fechaIso);
  var diaNombre = DIAS_SEMANA[d.getDay()];
  if (medico.dias.indexOf(diaNombre) === -1) return [];

  var slots = [];
  var [hD, mD] = medico.desde.split(':').map(Number);
  var [hH, mH] = medico.hasta.split(':').map(Number);
  var cur = hD * 60 + mD;
  var fin = hH * 60 + mH;

  while (cur + medico.duracion <= fin) {
    var hStr = String(Math.floor(cur/60)).padStart(2,'0') + ':' + String(cur%60).padStart(2,'0');
    slots.push(hStr);
    cur += medico.duracion;
  }

  // Filtrar los ya tomados
  var turnos = getTurnos();
  var tomados = turnos
    .filter(function(t){ return t.medicoId === medico.id && esMismaFecha(t.fecha, fechaIso) && t.estado !== 'cancelado'; })
    .map(function(t){ return formatHora(t.fecha); });

  return slots.map(function(h){ return { hora: h, libre: tomados.indexOf(h) === -1 }; });
}

/* Días disponibles próximos 14 días para un médico */
function getDiasDisponibles(medico) {
  var dias = [];
  var hoy = new Date();
  for (var i = 1; i <= 14; i++) {
    var d = new Date(hoy);
    d.setDate(d.getDate() + i);
    var diaNombre = DIAS_SEMANA[d.getDay()];
    if (medico.dias.indexOf(diaNombre) === -1) continue;
    var isoFecha = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    var slots = getSlotsLibres(medico, isoFecha+'T00:00');
    var libres = slots.filter(function(s){ return s.libre; }).length;
    if (libres > 0) {
      dias.push({
        iso: isoFecha,
        diaNombre: diaNombre,
        diaNum: d.getDate(),
        mes: MESES[d.getMonth()].slice(0,3),
        fechaHumana: diaNombre + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()],
        libres: libres,
        slots: slots
      });
    }
  }
  return dias;
}

/* Inicializa datos si es primera visita */
(function() {
  if (!localStorage.getItem('medicos')) saveMedicos(MEDICOS_DEFAULT);
  if (!localStorage.getItem('turnos')) saveTurnos(TURNOS_DEFAULT);
})();
