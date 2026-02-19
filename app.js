// Sistema de Seguimiento Estudiantil para Docentes
// Almacenamiento local usando localStorage

// Datos globales
let appData = {
    docente: null,
    colegios: [],
    cursos: [],
    estudiantes: [],
    asistencias: {},
    calificaciones: {},
    columnas: {},
    cuatrimestres: {
        1: { inicio: '', fin: '' },
        2: { inicio: '', fin: '' },
        3: { inicio: '', fin: '' }
    }
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initNavigation();
    initModals();
    initEventListeners();
    updateUI();
    initDatePicker();
});

// Cargar datos del localStorage
function loadData() {
    const savedData = localStorage.getItem('sisDocData');
    if (savedData) {
        appData = JSON.parse(savedData);
    }
}

// Guardar datos en localStorage
function saveData() {
    localStorage.setItem('sisDocData', JSON.stringify(appData));
}

// Navegación
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const sectionId = this.dataset.section;

            // Actualizar navegación activa
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            // Mostrar sección correspondiente
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(sectionId).classList.add('active');

            // Actualizar contenido de la sección
            updateSectionContent(sectionId);
        });
    });
}

// Actualizar contenido de sección
function updateSectionContent(sectionId) {
    switch(sectionId) {
        case 'colegios':
            renderColegios();
            break;
        case 'cursos':
            renderCursos();
            updateColegiosSelect('filtroColegiosCursos');
            break;
        case 'horario':
            updateColegiosSelect('filtroColegioHorario');
            renderHorario();
            break;
        case 'estudiantes':
            updateColegiosSelect('filtroColegioEstudiantes');
            break;
        case 'asistencia':
            updateColegiosSelect('filtroColegioAsistencia');
            break;
        case 'calificaciones':
            updateColegiosSelect('filtroColegioCalificaciones');
            break;
        case 'cuatrimestres':
            loadCuatrimestresConfig();
            break;
        case 'reportes':
            updateColegiosSelect('filtroColegioReportes');
            break;
    }
}

// Inicializar modales
function initModals() {
    // Modal Colegio
    document.getElementById('btnNuevoColegio').addEventListener('click', () => openModal('modalColegio'));
    document.getElementById('cerrarModalColegio').addEventListener('click', () => closeModal('modalColegio'));
    document.getElementById('cancelarColegio').addEventListener('click', () => closeModal('modalColegio'));
    document.getElementById('guardarColegio').addEventListener('click', guardarColegio);

    // Modal Curso
    document.getElementById('btnNuevoCurso').addEventListener('click', () => {
        updateColegiosSelect('colegioCurso');
        openModal('modalCurso');
    });
    document.getElementById('cerrarModalCurso').addEventListener('click', () => closeModal('modalCurso'));
    document.getElementById('cancelarCurso').addEventListener('click', () => closeModal('modalCurso'));
    document.getElementById('guardarCurso').addEventListener('click', guardarCurso);

    // Modal Estudiante
    document.getElementById('btnNuevoEstudiante').addEventListener('click', () => {
        updateColegiosSelect('colegioEstudiante');
        openModal('modalEstudiante');
    });
    document.getElementById('cerrarModalEstudiante').addEventListener('click', () => closeModal('modalEstudiante'));
    document.getElementById('cancelarEstudiante').addEventListener('click', () => closeModal('modalEstudiante'));
    document.getElementById('guardarEstudiante').addEventListener('click', guardarEstudiante);

    // Modal Columna
    document.getElementById('btnNuevaColumna').addEventListener('click', () => openModal('modalColumna'));
    document.getElementById('cerrarModalColumna').addEventListener('click', () => closeModal('modalColumna'));
    document.getElementById('cancelarColumna').addEventListener('click', () => closeModal('modalColumna'));
    document.getElementById('guardarColumna').addEventListener('click', guardarColumna);
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Event Listeners
function initEventListeners() {
    // Guardar docente
    document.getElementById('guardarDocente').addEventListener('click', guardarDocente);

    // Filtros de cursos
    document.getElementById('filtroColegiosCursos').addEventListener('change', renderCursos);
    document.getElementById('filtroTurnoCursos').addEventListener('change', renderCursos);

    // Filtros de horario
    document.getElementById('filtroColegioHorario').addEventListener('change', renderHorario);
    document.getElementById('filtroTurnoHorario').addEventListener('change', renderHorario);

    // Filtros de estudiantes
    document.getElementById('filtroColegioEstudiantes').addEventListener('change', function() {
        updateCursosSelect('filtroCursoEstudiantes', this.value);
    });
    document.getElementById('filtroCursoEstudiantes').addEventListener('change', renderEstudiantes);

    // Selects en modal estudiante
    document.getElementById('colegioEstudiante').addEventListener('change', function() {
        updateCursosSelect('cursoEstudiante', this.value);
    });

    // Filtros de asistencia
    document.getElementById('filtroColegioAsistencia').addEventListener('change', function() {
        updateCursosSelect('filtroCursoAsistencia', this.value);
    });
    document.getElementById('filtroCursoAsistencia').addEventListener('change', renderAsistencia);
    document.getElementById('fechaAsistencia').addEventListener('change', renderAsistencia);
    document.getElementById('guardarAsistencia').addEventListener('click', guardarAsistencia);
    document.getElementById('btnDescargarAsistencia').addEventListener('click', descargarAsistenciaPDF);

    // Filtros de calificaciones
    document.getElementById('filtroColegioCalificaciones').addEventListener('change', function() {
        updateCursosSelect('filtroCursoCalificaciones', this.value);
    });
    document.getElementById('filtroCursoCalificaciones').addEventListener('change', renderCalificaciones);
    document.getElementById('filtroCuatrimestreCalificaciones').addEventListener('change', renderCalificaciones);
    document.getElementById('guardarCalificaciones').addEventListener('click', guardarCalificaciones);
    document.getElementById('btnDescargarCalificaciones').addEventListener('click', descargarCalificacionesPDF);

    // Cuatrimestres
    document.getElementById('guardarCuatrimestres').addEventListener('click', guardarCuatrimestres);

    // Reportes
    document.getElementById('filtroColegioReportes').addEventListener('change', function() {
        updateCursosSelect('filtroCursoReportes', this.value);
    });
    document.getElementById('filtroCursoReportes').addEventListener('change', renderPlanillaFinal);
    document.getElementById('btnGenerarPlanillaFinal').addEventListener('click', generarPlanillaFinalPDF);
    document.getElementById('btnGenerarResumenAsistencia').addEventListener('click', generarResumenAsistenciaPDF);
}

// Inicializar fecha por defecto
function initDatePicker() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fechaAsistencia').value = today;
}

// Actualizar UI
function updateUI() {
    // Actualizar info del docente
    if (appData.docente) {
        document.getElementById('docenteInfo').querySelector('.docente-name').textContent = appData.docente;
        document.getElementById('nombreDocente').value = appData.docente;
    }

    // Actualizar estadísticas
    document.getElementById('totalColegios').textContent = appData.colegios.length;
    document.getElementById('totalCursos').textContent = appData.cursos.length;
    document.getElementById('totalEstudiantes').textContent = appData.estudiantes.length;

    const materias = [...new Set(appData.cursos.map(c => c.materia))];
    document.getElementById('totalMaterias').textContent = materias.length;
}

// ==================== DOCENTE ====================
function guardarDocente() {
    const nombre = document.getElementById('nombreDocente').value.trim();
    if (!nombre) {
        showToast('Por favor ingrese el nombre del docente', 'error');
        return;
    }
    appData.docente = nombre;
    saveData();
    updateUI();
    showToast('Datos del docente guardados', 'success');
}

// ==================== COLEGIOS ====================
function renderColegios() {
    const grid = document.getElementById('colegiosGrid');

    if (appData.colegios.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/>
                </svg>
                <p>No hay colegios registrados. Agregue su primer colegio.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = appData.colegios.map((colegio, index) => `
        <div class="colegio-card">
            <h3>${colegio.nombre}</h3>
            <p><strong>Dirección:</strong> ${colegio.direccion || 'No especificada'}</p>
            <p><strong>Teléfono:</strong> ${colegio.telefono || 'No especificado'}</p>
            <div class="card-actions">
                <button class="btn btn-danger btn-small" onclick="eliminarColegio(${index})">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function guardarColegio() {
    const nombre = document.getElementById('nombreColegio').value.trim();
    const direccion = document.getElementById('direccionColegio').value.trim();
    const telefono = document.getElementById('telefonoColegio').value.trim();

    if (!nombre) {
        showToast('Por favor ingrese el nombre del colegio', 'error');
        return;
    }

    appData.colegios.push({
        id: Date.now(),
        nombre,
        direccion,
        telefono
    });

    saveData();
    closeModal('modalColegio');
    renderColegios();
    updateUI();

    // Limpiar formulario
    document.getElementById('nombreColegio').value = '';
    document.getElementById('direccionColegio').value = '';
    document.getElementById('telefonoColegio').value = '';

    showToast('Colegio agregado correctamente', 'success');
}

function eliminarColegio(index) {
    if (confirm('¿Está seguro de eliminar este colegio? Se eliminarán también todos los cursos y estudiantes asociados.')) {
        const colegioId = appData.colegios[index].id;

        // Eliminar cursos asociados
        appData.cursos = appData.cursos.filter(c => c.colegioId !== colegioId);

        // Eliminar estudiantes asociados
        appData.estudiantes = appData.estudiantes.filter(e => e.colegioId !== colegioId);

        // Eliminar colegio
        appData.colegios.splice(index, 1);

        saveData();
        renderColegios();
        updateUI();
        showToast('Colegio eliminado', 'success');
    }
}

// ==================== CURSOS ====================
function renderCursos() {
    const grid = document.getElementById('cursosGrid');
    const filtroColegioId = document.getElementById('filtroColegiosCursos').value;
    const filtroTurno = document.getElementById('filtroTurnoCursos').value;

    let cursosFiltrados = appData.cursos;

    if (filtroColegioId) {
        cursosFiltrados = cursosFiltrados.filter(c => c.colegioId == filtroColegioId);
    }

    if (filtroTurno) {
        cursosFiltrados = cursosFiltrados.filter(c => c.turno === filtroTurno);
    }

    if (cursosFiltrados.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/>
                </svg>
                <p>No hay cursos registrados. Agregue su primer curso.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = cursosFiltrados.map((curso, index) => {
        const colegio = appData.colegios.find(c => c.id === curso.colegioId);
        const turnoClass = curso.turno === 'Mañana' ? 'turno-manana' :
                          curso.turno === 'Tarde' ? 'turno-tarde' : 'turno-nocturno';

        return `
            <div class="curso-card ${turnoClass}">
                <h3>${getAnioText(curso.anio)} ${getDivisionText(curso.division)}</h3>
                <div class="curso-info">
                    <span><strong>Colegio:</strong> ${colegio ? colegio.nombre : 'N/A'}</span>
                    <span><strong>Materia:</strong> ${curso.materia}</span>
                    <span class="turno-badge ${turnoClass}">${curso.turno}</span>
                </div>
                <div class="card-actions">
                    <button class="btn btn-danger btn-small" onclick="eliminarCurso('${curso.id}')">Eliminar</button>
                </div>
            </div>
        `;
    }).join('');
}

function guardarCurso() {
    const colegioId = parseInt(document.getElementById('colegioCurso').value);
    const anio = document.getElementById('anioCurso').value;
    const division = document.getElementById('divisionCurso').value;
    const turno = document.getElementById('turnoCurso').value;
    const materia = document.getElementById('materiaCurso').value.trim();

    if (!colegioId || !materia) {
        showToast('Por favor complete todos los campos', 'error');
        return;
    }

    appData.cursos.push({
        id: Date.now().toString(),
        colegioId,
        anio,
        division,
        turno,
        materia
    });

    saveData();
    closeModal('modalCurso');
    renderCursos();
    updateUI();

    // Limpiar formulario
    document.getElementById('materiaCurso').value = '';

    showToast('Curso agregado correctamente', 'success');
}

function eliminarCurso(cursoId) {
    if (confirm('¿Está seguro de eliminar este curso? Se eliminarán también todos los estudiantes asociados.')) {
        // Eliminar estudiantes asociados
        appData.estudiantes = appData.estudiantes.filter(e => e.cursoId !== cursoId);

        // Eliminar curso
        appData.cursos = appData.cursos.filter(c => c.id !== cursoId);

        saveData();
        renderCursos();
        updateUI();
        showToast('Curso eliminado', 'success');
    }
}

// ==================== HORARIO ====================
function renderHorario() {
    const colegioId = document.getElementById('filtroColegioHorario').value;
    const turno = document.getElementById('filtroTurnoHorario').value;
    const tbody = document.getElementById('horarioBody');

    // Generar las 7 horas cátedra
    const horas = ['1° Hora', '2° Hora', '3° Hora', '4° Hora', '5° Hora', '6° Hora', '7° Hora'];
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

    // Filtrar cursos por colegio y turno
    let cursosFiltrados = appData.cursos;
    if (colegioId) {
        cursosFiltrados = cursosFiltrados.filter(c => c.colegioId == colegioId);
    }
    if (turno) {
        cursosFiltrados = cursosFiltrados.filter(c => c.turno === turno);
    }

    tbody.innerHTML = horas.map((hora, horaIndex) => {
        return `
            <tr>
                <td><strong>${hora}</strong></td>
                ${dias.map((dia, diaIndex) => {
                    // Buscar si hay algún curso asignado a esta hora/día
                    const cursosEnHorario = cursosFiltrados.filter(curso => {
                        const horario = appData.horarios?.[curso.id];
                        return horario && horario[diaIndex] && horario[diaIndex].includes(horaIndex);
                    });

                    if (cursosEnHorario.length > 0) {
                        return `<td>${cursosEnHorario.map(curso => {
                            const turnoClass = curso.turno === 'Mañana' ? 'manana' :
                                             curso.turno === 'Tarde' ? 'tarde' : 'nocturno';
                            return `<div class="horario-cell ${turnoClass}">
                                ${curso.materia}<br>
                                <small>${getAnioText(curso.anio)} ${getDivisionText(curso.division)}</small>
                            </div>`;
                        }).join('')}</td>`;
                    }
                    return `<td>
                        <select class="horario-select" onchange="asignarHorario(this, ${horaIndex}, ${diaIndex})">
                            <option value="">-</option>
                            ${cursosFiltrados.map(curso =>
                                `<option value="${curso.id}">${curso.materia} (${getAnioText(curso.anio)})</option>`
                            ).join('')}
                        </select>
                    </td>`;
                }).join('')}
            </tr>
        `;
    }).join('');
}

function asignarHorario(select, horaIndex, diaIndex) {
    const cursoId = select.value;
    if (!cursoId) return;

    if (!appData.horarios) {
        appData.horarios = {};
    }

    if (!appData.horarios[cursoId]) {
        appData.horarios[cursoId] = {};
    }

    if (!appData.horarios[cursoId][diaIndex]) {
        appData.horarios[cursoId][diaIndex] = [];
    }

    if (!appData.horarios[cursoId][diaIndex].includes(horaIndex)) {
        appData.horarios[cursoId][diaIndex].push(horaIndex);
    }

    saveData();
    renderHorario();
}

// ==================== ESTUDIANTES ====================
function renderEstudiantes() {
    const tbody = document.getElementById('estudiantesBody');
    const cursoId = document.getElementById('filtroCursoEstudiantes').value;

    if (!cursoId) {
        tbody.innerHTML = `<tr><td colspan="3" class="empty-state">Seleccione un curso para ver los estudiantes</td></tr>`;
        return;
    }

    const estudiantesCurso = appData.estudiantes.filter(e => e.cursoId === cursoId);

    if (estudiantesCurso.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="empty-state">No hay estudiantes en este curso</td></tr>`;
        return;
    }

    // Ordenar por apellido
    estudiantesCurso.sort((a, b) => a.apellido.localeCompare(b.apellido));

    tbody.innerHTML = estudiantesCurso.map((est, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${est.apellido}, ${est.nombre}</td>
            <td>
                <button class="btn btn-danger btn-small" onclick="eliminarEstudiante('${est.id}')">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

function guardarEstudiante() {
    const colegioId = parseInt(document.getElementById('colegioEstudiante').value);
    const cursoId = document.getElementById('cursoEstudiante').value;
    const apellido = document.getElementById('apellidoEstudiante').value.trim();
    const nombre = document.getElementById('nombreEstudiante').value.trim();

    if (!colegioId || !cursoId || !apellido || !nombre) {
        showToast('Por favor complete todos los campos', 'error');
        return;
    }

    appData.estudiantes.push({
        id: Date.now().toString(),
        colegioId,
        cursoId,
        apellido,
        nombre
    });

    saveData();
    closeModal('modalEstudiante');
    renderEstudiantes();
    updateUI();

    // Limpiar formulario
    document.getElementById('apellidoEstudiante').value = '';
    document.getElementById('nombreEstudiante').value = '';

    showToast('Estudiante agregado correctamente', 'success');
}

function eliminarEstudiante(estudianteId) {
    if (confirm('¿Está seguro de eliminar este estudiante?')) {
        appData.estudiantes = appData.estudiantes.filter(e => e.id !== estudianteId);

        // Eliminar asistencias y calificaciones del estudiante
        Object.keys(appData.asistencias).forEach(key => {
            if (appData.asistencias[key][estudianteId]) {
                delete appData.asistencias[key][estudianteId];
            }
        });

        Object.keys(appData.calificaciones).forEach(key => {
            if (appData.calificaciones[key][estudianteId]) {
                delete appData.calificaciones[key][estudianteId];
            }
        });

        saveData();
        renderEstudiantes();
        updateUI();
        showToast('Estudiante eliminado', 'success');
    }
}

// ==================== ASISTENCIA ====================
function renderAsistencia() {
    const tbody = document.getElementById('asistenciaBody');
    const cursoId = document.getElementById('filtroCursoAsistencia').value;
    const fecha = document.getElementById('fechaAsistencia').value;

    if (!cursoId) {
        tbody.innerHTML = `<tr><td colspan="3" class="empty-state">Seleccione un curso para registrar asistencia</td></tr>`;
        return;
    }

    const estudiantesCurso = appData.estudiantes.filter(e => e.cursoId === cursoId);

    if (estudiantesCurso.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="empty-state">No hay estudiantes en este curso</td></tr>`;
        return;
    }

    // Ordenar por apellido
    estudiantesCurso.sort((a, b) => a.apellido.localeCompare(b.apellido));

    const asistenciaKey = `${cursoId}_${fecha}`;
    const asistenciaData = appData.asistencias[asistenciaKey] || {};

    tbody.innerHTML = estudiantesCurso.map((est, index) => {
        const estado = asistenciaData[est.id] || '';
        const selectClass = estado ? `asistencia-select ${estado.toLowerCase().replace(' ', '-')}` : 'asistencia-select';

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${est.apellido}, ${est.nombre}</td>
                <td>
                    <select class="${selectClass}" data-estudiante="${est.id}" onchange="updateAsistenciaStyle(this)">
                        <option value="">Seleccionar</option>
                        <option value="presente" ${estado === 'presente' ? 'selected' : ''}>P - Presente</option>
                        <option value="ausente-j" ${estado === 'ausente-j' ? 'selected' : ''}>AJ - Ausente Justificado</option>
                        <option value="ausente-i" ${estado === 'ausente-i' ? 'selected' : ''}>AI - Ausente Injustificado</option>
                        <option value="tarde" ${estado === 'tarde' ? 'selected' : ''}>T - Tarde</option>
                    </select>
                </td>
            </tr>
        `;
    }).join('');
}

function updateAsistenciaStyle(select) {
    select.className = 'asistencia-select';
    if (select.value) {
        select.classList.add(select.value);
    }
}

function guardarAsistencia() {
    const cursoId = document.getElementById('filtroCursoAsistencia').value;
    const fecha = document.getElementById('fechaAsistencia').value;

    if (!cursoId || !fecha) {
        showToast('Seleccione un curso y fecha', 'error');
        return;
    }

    const asistenciaKey = `${cursoId}_${fecha}`;
    appData.asistencias[asistenciaKey] = {};

    const selects = document.querySelectorAll('#asistenciaBody select');
    selects.forEach(select => {
        const estudianteId = select.dataset.estudiante;
        if (select.value) {
            appData.asistencias[asistenciaKey][estudianteId] = select.value;
        }
    });

    saveData();
    showToast('Asistencia guardada correctamente', 'success');
}

function descargarAsistenciaPDF() {
    const cursoId = document.getElementById('filtroCursoAsistencia').value;
    const fecha = document.getElementById('fechaAsistencia').value;

    if (!cursoId || !fecha) {
        showToast('Seleccione un curso y fecha', 'error');
        return;
    }

    const curso = appData.cursos.find(c => c.id === cursoId);
    const colegio = appData.colegios.find(c => c.id === curso.colegioId);
    const estudiantesCurso = appData.estudiantes.filter(e => e.cursoId === cursoId);
    estudiantesCurso.sort((a, b) => a.apellido.localeCompare(b.apellido));

    const asistenciaKey = `${cursoId}_${fecha}`;
    const asistenciaData = appData.asistencias[asistenciaKey] || {};

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Encabezado
    doc.setFontSize(16);
    doc.text('PLANILLA DE ASISTENCIA', 105, 20, { align: 'center' });

    doc.setFontSize(11);
    doc.text(`Establecimiento: ${colegio.nombre}`, 14, 35);
    doc.text(`Docente: ${appData.docente || 'No especificado'}`, 14, 42);
    doc.text(`Curso: ${getAnioText(curso.anio)} ${getDivisionText(curso.division)}`, 14, 49);
    doc.text(`Turno: ${curso.turno}`, 14, 56);
    doc.text(`Materia: ${curso.materia}`, 14, 63);
    doc.text(`Fecha: ${formatDate(fecha)}`, 14, 70);

    // Tabla
    const tableData = estudiantesCurso.map((est, index) => {
        const estado = asistenciaData[est.id] || '-';
        const estadoText = estado === 'presente' ? 'Presente' :
                          estado === 'ausente-j' ? 'Ausente Justificado' :
                          estado === 'ausente-i' ? 'Ausente Injustificado' :
                          estado === 'tarde' ? 'Tarde' : '-';
        return [index + 1, `${est.apellido}, ${est.nombre}`, estadoText];
    });

    doc.autoTable({
        startY: 80,
        head: [['N°', 'Apellido y Nombre', 'Asistencia']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59] },
        columnStyles: {
            0: { cellWidth: 15 },
            1: { cellWidth: 100 },
            2: { cellWidth: 60 }
        }
    });

    doc.save(`asistencia_${fecha}.pdf`);
    showToast('PDF de asistencia generado', 'success');
}

// ==================== CALIFICACIONES ====================
function renderCalificaciones() {
    const cursoId = document.getElementById('filtroCursoCalificaciones').value;
    const cuatrimestre = document.getElementById('filtroCuatrimestreCalificaciones').value;
    const thead = document.getElementById('calificacionesHead');
    const tbody = document.getElementById('calificacionesBody');

    if (!cursoId) {
        thead.innerHTML = `<tr><th>N°</th><th>Apellido y Nombre</th></tr>`;
        tbody.innerHTML = `<tr><td colspan="2" class="empty-state">Seleccione un curso para ver calificaciones</td></tr>`;
        return;
    }

    const calificacionesKey = `${cursoId}_${cuatrimestre}`;
    const columnas = appData.columnas[calificacionesKey] || [];
    const calificacionesData = appData.calificaciones[calificacionesKey] || {};

    // Renderizar encabezado
    let headerHTML = `<tr><th>N°</th><th>Apellido y Nombre</th>`;
    columnas.forEach((col, index) => {
        headerHTML += `<th class="columna-header">${col}<button class="delete-col" onclick="eliminarColumna('${calificacionesKey}', ${index})">×</button></th>`;
    });
    headerHTML += `<th>Promedio</th></tr>`;
    thead.innerHTML = headerHTML;

    // Renderizar cuerpo
    const estudiantesCurso = appData.estudiantes.filter(e => e.cursoId === cursoId);

    if (estudiantesCurso.length === 0) {
        tbody.innerHTML = `<tr><td colspan="${3 + columnas.length}" class="empty-state">No hay estudiantes en este curso</td></tr>`;
        return;
    }

    estudiantesCurso.sort((a, b) => a.apellido.localeCompare(b.apellido));

    tbody.innerHTML = estudiantesCurso.map((est, index) => {
        const notas = calificacionesData[est.id] || [];
        let promedio = 0;
        let notasValidas = 0;

        let rowHTML = `<tr><td>${index + 1}</td><td>${est.apellido}, ${est.nombre}</td>`;

        columnas.forEach((col, colIndex) => {
            const nota = notas[colIndex] || '';
            const notaClass = getNotaClass(nota);
            rowHTML += `<td><input type="number" min="1" max="10" class="nota-input ${notaClass}" value="${nota}" data-estudiante="${est.id}" data-columna="${colIndex}" onchange="updateNotaStyle(this)"></td>`;

            if (nota) {
                promedio += parseFloat(nota);
                notasValidas++;
            }
        });

        promedio = notasValidas > 0 ? (promedio / notasValidas).toFixed(2) : '-';
        const promedioClass = getNotaClass(promedio);
        rowHTML += `<td><span class="promedio-cell ${promedioClass}">${promedio}</span></td></tr>`;

        return rowHTML;
    }).join('');
}

function getNotaClass(nota) {
    if (!nota || nota === '-') return '';
    const n = parseFloat(nota);
    if (n >= 1 && n <= 3) return 'nota-1-3';
    if (n >= 4 && n <= 5) return 'nota-4-5';
    if (n >= 6 && n <= 8) return 'nota-6-8';
    if (n >= 9 && n <= 10) return 'nota-9-10';
    return '';
}

function updateNotaStyle(input) {
    input.className = 'nota-input';
    const notaClass = getNotaClass(input.value);
    if (notaClass) {
        input.classList.add(notaClass);
    }
}

function guardarColumna() {
    const cursoId = document.getElementById('filtroCursoCalificaciones').value;
    const cuatrimestre = document.getElementById('filtroCuatrimestreCalificaciones').value;
    const nombreColumna = document.getElementById('nombreColumna').value.trim();

    if (!cursoId) {
        showToast('Seleccione un curso primero', 'error');
        return;
    }

    if (!nombreColumna) {
        showToast('Ingrese el nombre de la evaluación', 'error');
        return;
    }

    const calificacionesKey = `${cursoId}_${cuatrimestre}`;

    if (!appData.columnas[calificacionesKey]) {
        appData.columnas[calificacionesKey] = [];
    }

    appData.columnas[calificacionesKey].push(nombreColumna);
    saveData();

    closeModal('modalColumna');
    document.getElementById('nombreColumna').value = '';
    renderCalificaciones();
    showToast('Columna agregada', 'success');
}

function eliminarColumna(calificacionesKey, index) {
    if (confirm('¿Eliminar esta columna de calificaciones?')) {
        appData.columnas[calificacionesKey].splice(index, 1);

        // Eliminar las calificaciones de esa columna
        if (appData.calificaciones[calificacionesKey]) {
            Object.keys(appData.calificaciones[calificacionesKey]).forEach(estId => {
                appData.calificaciones[calificacionesKey][estId].splice(index, 1);
            });
        }

        saveData();
        renderCalificaciones();
        showToast('Columna eliminada', 'success');
    }
}

function guardarCalificaciones() {
    const cursoId = document.getElementById('filtroCursoCalificaciones').value;
    const cuatrimestre = document.getElementById('filtroCuatrimestreCalificaciones').value;

    if (!cursoId) {
        showToast('Seleccione un curso', 'error');
        return;
    }

    const calificacionesKey = `${cursoId}_${cuatrimestre}`;

    if (!appData.calificaciones[calificacionesKey]) {
        appData.calificaciones[calificacionesKey] = {};
    }

    const inputs = document.querySelectorAll('#calificacionesBody input');
    inputs.forEach(input => {
        const estudianteId = input.dataset.estudiante;
        const columnaIndex = parseInt(input.dataset.columna);

        if (!appData.calificaciones[calificacionesKey][estudianteId]) {
            appData.calificaciones[calificacionesKey][estudianteId] = [];
        }

        appData.calificaciones[calificacionesKey][estudianteId][columnaIndex] = input.value;
    });

    saveData();
    renderCalificaciones();
    showToast('Calificaciones guardadas', 'success');
}

function descargarCalificacionesPDF() {
    const cursoId = document.getElementById('filtroCursoCalificaciones').value;
    const cuatrimestre = document.getElementById('filtroCuatrimestreCalificaciones').value;

    if (!cursoId) {
        showToast('Seleccione un curso', 'error');
        return;
    }

    const curso = appData.cursos.find(c => c.id === cursoId);
    const colegio = appData.colegios.find(c => c.id === curso.colegioId);
    const estudiantesCurso = appData.estudiantes.filter(e => e.cursoId === cursoId);
    estudiantesCurso.sort((a, b) => a.apellido.localeCompare(b.apellido));

    const calificacionesKey = `${cursoId}_${cuatrimestre}`;
    const columnas = appData.columnas[calificacionesKey] || [];
    const calificacionesData = appData.calificaciones[calificacionesKey] || {};

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('landscape');

    // Encabezado
    doc.setFontSize(16);
    doc.text('PLANILLA DE CALIFICACIONES', 148, 15, { align: 'center' });

    doc.setFontSize(11);
    doc.text(`Establecimiento: ${colegio.nombre}`, 14, 28);
    doc.text(`Docente: ${appData.docente || 'No especificado'}`, 14, 35);
    doc.text(`Curso: ${getAnioText(curso.anio)} ${getDivisionText(curso.division)}`, 14, 42);
    doc.text(`Turno: ${curso.turno}`, 150, 28);
    doc.text(`Materia: ${curso.materia}`, 150, 35);
    doc.text(`Cuatrimestre: ${getCuatrimestreText(cuatrimestre)}`, 150, 42);

    // Tabla
    const headers = ['N°', 'Apellido y Nombre', ...columnas, 'Promedio'];

    const tableData = estudiantesCurso.map((est, index) => {
        const notas = calificacionesData[est.id] || [];
        let promedio = 0;
        let notasValidas = 0;

        const row = [index + 1, `${est.apellido}, ${est.nombre}`];

        columnas.forEach((col, colIndex) => {
            const nota = notas[colIndex] || '-';
            row.push(nota);
            if (nota !== '-') {
                promedio += parseFloat(nota);
                notasValidas++;
            }
        });

        row.push(notasValidas > 0 ? (promedio / notasValidas).toFixed(2) : '-');
        return row;
    });

    doc.autoTable({
        startY: 50,
        head: [headers],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59], fontSize: 9 },
        bodyStyles: { fontSize: 9 },
        columnStyles: {
            0: { cellWidth: 12 },
            1: { cellWidth: 60 }
        }
    });

    doc.save(`calificaciones_cuatrimestre${cuatrimestre}.pdf`);
    showToast('PDF de calificaciones generado', 'success');
}

// ==================== CUATRIMESTRES ====================
function loadCuatrimestresConfig() {
    ['1', '2', '3'].forEach(num => {
        document.getElementById(`inicioCuat${num}`).value = appData.cuatrimestres[num]?.inicio || '';
        document.getElementById(`finCuat${num}`).value = appData.cuatrimestres[num]?.fin || '';
    });
}

function guardarCuatrimestres() {
    ['1', '2', '3'].forEach(num => {
        appData.cuatrimestres[num] = {
            inicio: document.getElementById(`inicioCuat${num}`).value,
            fin: document.getElementById(`finCuat${num}`).value
        };
    });

    saveData();
    showToast('Configuración de cuatrimestres guardada', 'success');
}

// ==================== REPORTES ====================
function renderPlanillaFinal() {
    const cursoId = document.getElementById('filtroCursoReportes').value;
    const preview = document.getElementById('planillaPreview');
    const tbody = document.getElementById('planillaFinalBody');

    if (!cursoId) {
        preview.style.display = 'none';
        return;
    }

    preview.style.display = 'block';

    const estudiantesCurso = appData.estudiantes.filter(e => e.cursoId === cursoId);
    estudiantesCurso.sort((a, b) => a.apellido.localeCompare(b.apellido));

    if (estudiantesCurso.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No hay estudiantes en este curso</td></tr>`;
        return;
    }

    tbody.innerHTML = estudiantesCurso.map((est, index) => {
        let promedios = [];

        [1, 2, 3].forEach(cuat => {
            const calificacionesKey = `${cursoId}_${cuat}`;
            const calificacionesData = appData.calificaciones[calificacionesKey] || {};
            const notas = calificacionesData[est.id] || [];

            let suma = 0;
            let count = 0;
            notas.forEach(nota => {
                if (nota) {
                    suma += parseFloat(nota);
                    count++;
                }
            });

            promedios.push(count > 0 ? (suma / count).toFixed(2) : '-');
        });

        // Calcular promedio final
        let promedioFinal = 0;
        let cuatValidos = 0;
        promedios.forEach(p => {
            if (p !== '-') {
                promedioFinal += parseFloat(p);
                cuatValidos++;
            }
        });
        promedioFinal = cuatValidos > 0 ? (promedioFinal / cuatValidos).toFixed(2) : '-';

        const promedioFinalClass = getNotaClass(promedioFinal);

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${est.apellido}, ${est.nombre}</td>
                <td><span class="promedio-cell ${getNotaClass(promedios[0])}">${promedios[0]}</span></td>
                <td><span class="promedio-cell ${getNotaClass(promedios[1])}">${promedios[1]}</span></td>
                <td><span class="promedio-cell ${getNotaClass(promedios[2])}">${promedios[2]}</span></td>
                <td><span class="promedio-cell ${promedioFinalClass}">${promedioFinal}</span></td>
            </tr>
        `;
    }).join('');
}

function generarPlanillaFinalPDF() {
    const cursoId = document.getElementById('filtroCursoReportes').value;

    if (!cursoId) {
        showToast('Seleccione un curso', 'error');
        return;
    }

    const curso = appData.cursos.find(c => c.id === cursoId);
    const colegio = appData.colegios.find(c => c.id === curso.colegioId);
    const estudiantesCurso = appData.estudiantes.filter(e => e.cursoId === cursoId);
    estudiantesCurso.sort((a, b) => a.apellido.localeCompare(b.apellido));

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Encabezado
    doc.setFontSize(16);
    doc.text('PLANILLA FINAL DE CALIFICACIONES', 105, 20, { align: 'center' });

    doc.setFontSize(11);
    doc.text(`Establecimiento: ${colegio.nombre}`, 14, 35);
    doc.text(`Docente: ${appData.docente || 'No especificado'}`, 14, 42);
    doc.text(`Curso: ${getAnioText(curso.anio)} ${getDivisionText(curso.division)}`, 14, 49);
    doc.text(`Turno: ${curso.turno}`, 14, 56);
    doc.text(`Materia: ${curso.materia}`, 14, 63);

    // Fechas de cuatrimestres
    doc.setFontSize(9);
    let yPos = 73;
    [1, 2, 3].forEach(cuat => {
        const cuatData = appData.cuatrimestres[cuat];
        if (cuatData && cuatData.inicio && cuatData.fin) {
            doc.text(`${getCuatrimestreText(cuat)}: ${formatDate(cuatData.inicio)} - ${formatDate(cuatData.fin)}`, 14, yPos);
            yPos += 5;
        }
    });

    // Tabla
    const tableData = estudiantesCurso.map((est, index) => {
        let promedios = [];

        [1, 2, 3].forEach(cuat => {
            const calificacionesKey = `${cursoId}_${cuat}`;
            const calificacionesData = appData.calificaciones[calificacionesKey] || {};
            const notas = calificacionesData[est.id] || [];

            let suma = 0;
            let count = 0;
            notas.forEach(nota => {
                if (nota) {
                    suma += parseFloat(nota);
                    count++;
                }
            });

            promedios.push(count > 0 ? (suma / count).toFixed(2) : '-');
        });

        let promedioFinal = 0;
        let cuatValidos = 0;
        promedios.forEach(p => {
            if (p !== '-') {
                promedioFinal += parseFloat(p);
                cuatValidos++;
            }
        });
        promedioFinal = cuatValidos > 0 ? (promedioFinal / cuatValidos).toFixed(2) : '-';

        return [index + 1, `${est.apellido}, ${est.nombre}`, promedios[0], promedios[1], promedios[2], promedioFinal];
    });

    doc.autoTable({
        startY: yPos + 5,
        head: [['N°', 'Apellido y Nombre', '1° Cuat.', '2° Cuat.', '3° Cuat.', 'Promedio Final']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59] },
        columnStyles: {
            0: { cellWidth: 12 },
            1: { cellWidth: 70 },
            2: { cellWidth: 25, halign: 'center' },
            3: { cellWidth: 25, halign: 'center' },
            4: { cellWidth: 25, halign: 'center' },
            5: { cellWidth: 30, halign: 'center' }
        }
    });

    doc.save('planilla_final.pdf');
    showToast('Planilla final generada', 'success');
}

function generarResumenAsistenciaPDF() {
    const cursoId = document.getElementById('filtroCursoReportes').value;

    if (!cursoId) {
        showToast('Seleccione un curso', 'error');
        return;
    }

    const curso = appData.cursos.find(c => c.id === cursoId);
    const colegio = appData.colegios.find(c => c.id === curso.colegioId);
    const estudiantesCurso = appData.estudiantes.filter(e => e.cursoId === cursoId);
    estudiantesCurso.sort((a, b) => a.apellido.localeCompare(b.apellido));

    // Contar asistencias por estudiante
    const resumen = {};
    estudiantesCurso.forEach(est => {
        resumen[est.id] = { presentes: 0, ausentesJ: 0, ausentesI: 0, tardes: 0 };
    });

    Object.keys(appData.asistencias).forEach(key => {
        if (key.startsWith(cursoId + '_')) {
            const asistenciaData = appData.asistencias[key];
            Object.keys(asistenciaData).forEach(estId => {
                if (resumen[estId]) {
                    switch(asistenciaData[estId]) {
                        case 'presente': resumen[estId].presentes++; break;
                        case 'ausente-j': resumen[estId].ausentesJ++; break;
                        case 'ausente-i': resumen[estId].ausentesI++; break;
                        case 'tarde': resumen[estId].tardes++; break;
                    }
                }
            });
        }
    });

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Encabezado
    doc.setFontSize(16);
    doc.text('RESUMEN DE ASISTENCIA', 105, 20, { align: 'center' });

    doc.setFontSize(11);
    doc.text(`Establecimiento: ${colegio.nombre}`, 14, 35);
    doc.text(`Docente: ${appData.docente || 'No especificado'}`, 14, 42);
    doc.text(`Curso: ${getAnioText(curso.anio)} ${getDivisionText(curso.division)}`, 14, 49);
    doc.text(`Turno: ${curso.turno}`, 14, 56);
    doc.text(`Materia: ${curso.materia}`, 14, 63);

    // Tabla
    const tableData = estudiantesCurso.map((est, index) => {
        const r = resumen[est.id];
        const total = r.presentes + r.ausentesJ + r.ausentesI + r.tardes;
        const porcentaje = total > 0 ? ((r.presentes / total) * 100).toFixed(1) + '%' : '-';
        return [index + 1, `${est.apellido}, ${est.nombre}`, r.presentes, r.ausentesJ, r.ausentesI, r.tardes, porcentaje];
    });

    doc.autoTable({
        startY: 75,
        head: [['N°', 'Apellido y Nombre', 'Presentes', 'Aus. Just.', 'Aus. Injust.', 'Tardes', '% Asistencia']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59], fontSize: 9 },
        bodyStyles: { fontSize: 9 },
        columnStyles: {
            0: { cellWidth: 12 },
            1: { cellWidth: 55 },
            2: { cellWidth: 22, halign: 'center' },
            3: { cellWidth: 22, halign: 'center' },
            4: { cellWidth: 25, halign: 'center' },
            5: { cellWidth: 20, halign: 'center' },
            6: { cellWidth: 25, halign: 'center' }
        }
    });

    doc.save('resumen_asistencia.pdf');
    showToast('Resumen de asistencia generado', 'success');
}

// ==================== UTILIDADES ====================
function updateColegiosSelect(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;

    select.innerHTML = '<option value="">Seleccione un Colegio</option>';
    appData.colegios.forEach(colegio => {
        select.innerHTML += `<option value="${colegio.id}">${colegio.nombre}</option>`;
    });
}

function updateCursosSelect(selectId, colegioId) {
    const select = document.getElementById(selectId);
    if (!select) return;

    select.innerHTML = '<option value="">Seleccione un Curso</option>';

    const cursosFiltrados = colegioId
        ? appData.cursos.filter(c => c.colegioId == colegioId)
        : appData.cursos;

    cursosFiltrados.forEach(curso => {
        const colegio = appData.colegios.find(c => c.id === curso.colegioId);
        select.innerHTML += `<option value="${curso.id}">${getAnioText(curso.anio)} ${getDivisionText(curso.division)} - ${curso.materia} (${curso.turno})</option>`;
    });
}

function getAnioText(anio) {
    const anios = ['', 'Primer Año', 'Segundo Año', 'Tercer Año', 'Cuarto Año', 'Quinto Año', 'Sexto Año'];
    return anios[anio] || anio + '° Año';
}

function getDivisionText(division) {
    const divisiones = ['', 'Primera División', 'Segunda División', 'Tercera División', 'Cuarta División', 'Quinta División', 'Sexta División'];
    return divisiones[division] || division + '° División';
}

function getCuatrimestreText(cuatrimestre) {
    const cuatrimestres = ['', 'Primer Cuatrimestre', 'Segundo Cuatrimestre', 'Tercer Cuatrimestre'];
    return cuatrimestres[cuatrimestre] || cuatrimestre + '° Cuatrimestre';
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-AR');
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}
