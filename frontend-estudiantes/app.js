const API_URL = window.APP_CONFIG?.API_URL
  || `http://${window.location.hostname || 'localhost'}:8080/api/estudiantes`;

const tabla = document.getElementById('tablaEstudiantes');
const form = document.getElementById('formEstudiante');
const mensaje = document.getElementById('mensaje');
const btnRegistrar = document.getElementById('btnRegistrar');
const btnActualizar = document.getElementById('btnActualizar');
const btnCancelar = document.getElementById('btnCancelar');
const campoBusqueda = document.getElementById('buscarEstudiante');
const estudiantesRegistrados = document.getElementById('totalEstudiantes');
const carrerasRegistradas = document.getElementById('totalCarreras');
const resultadosVisibles = document.getElementById('resultadosVisibles');
const contadorLista = document.getElementById('contadorLista');

let estudiantes = [];

async function leerRespuesta(respuesta) {
  if (respuesta.status === 204) {
    return null;
  }
  const texto = await respuesta.text();
  if (!texto) {
    return null;
  }
  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

function mensajeDeError(datos, respuesta) {
  if (datos?.detalles && typeof datos.detalles === 'object') {
    return Object.values(datos.detalles).join(' ');
  }
  if (datos?.mensaje) {
    return datos.mensaje;
  }
  if (datos?.error) {
    return datos.error;
  }
  return `No se pudo completar la solicitud (HTTP ${respuesta.status}).`;
}

async function listarEstudiantes() {
  try {
    const respuesta = await fetch(API_URL, { headers: { Accept: 'application/json' } });
    const datos = await leerRespuesta(respuesta);
    if (!respuesta.ok) {
      throw new Error(mensajeDeError(datos, respuesta));
    }
    if (!Array.isArray(datos)) {
      throw new Error('El servidor devolvió una respuesta inesperada.');
    }
    estudiantes = datos;
    actualizarResumen();
    mostrarEstudiantes();
  } catch (error) {
    console.error('No se pudo cargar la lista de estudiantes:', error);
    mostrarMensaje(
      error instanceof TypeError
        ? 'No se pudo conectar con el servidor. Verifica que el backend esté iniciado y vuelve a intentar.'
        : error.message,
      'danger'
    );
    tabla.replaceChildren();
    actualizarResumen();
    mostrarEstadoVacio('No fue posible cargar los registros.');
  }
}

function actualizarResumen(cantidadVisible = estudiantes.length) {
  estudiantesRegistrados.textContent = String(estudiantes.length);
  const carreras = new Set(
    estudiantes.map(estudiante => estudiante.carrera?.trim()).filter(Boolean)
  );
  carrerasRegistradas.textContent = String(carreras.size);
  resultadosVisibles.textContent = String(cantidadVisible);
  contadorLista.textContent = String(cantidadVisible);
}

function mostrarEstadoVacio(texto) {
  const fila = tabla.insertRow();
  const celda = fila.insertCell();
  celda.colSpan = 6;
  celda.className = 'empty-state';
  celda.textContent = texto;
}

function crearCelda(texto, clase) {
  const celda = document.createElement('td');
  if (clase) {
    celda.className = clase;
  }
  celda.textContent = texto;
  return celda;
}

function mostrarEstudiantes() {
  const termino = campoBusqueda.value.trim().toLocaleLowerCase('es');
  const filtrados = estudiantes.filter(estudiante => [
    estudiante.nombres,
    estudiante.apellidos,
    estudiante.dni,
    estudiante.correo,
    estudiante.carrera
  ].some(valor => String(valor ?? '').toLocaleLowerCase('es').includes(termino)));

  tabla.replaceChildren();
  actualizarResumen(filtrados.length);

  if (filtrados.length === 0) {
    mostrarEstadoVacio(estudiantes.length === 0
      ? 'Aún no hay estudiantes. Registra el primero desde el formulario.'
      : 'No encontramos estudiantes con esa búsqueda.');
    return;
  }

  filtrados.forEach(estudiante => {
    const fila = tabla.insertRow();
    const nombre = document.createElement('span');
    nombre.className = 'student-name';
    nombre.textContent = `${estudiante.nombres} ${estudiante.apellidos}`;
    const identificador = document.createElement('span');
    identificador.className = 'student-id';
    identificador.textContent = `ID ${estudiante.id}`;
    const celdaNombre = fila.insertCell();
    celdaNombre.append(nombre, identificador);

    fila.append(
      crearCelda(estudiante.dni, ''),
      crearCelda(estudiante.correo, 'student-email')
    );

    const celdaCarrera = fila.insertCell();
    const insignia = document.createElement('span');
    insignia.className = 'student-badge';
    insignia.textContent = estudiante.carrera || 'Sin carrera';
    celdaCarrera.append(insignia);

    fila.append(crearCelda(estudiante.edad ?? '—', ''));

    const celdaAcciones = fila.insertCell();
    const acciones = document.createElement('div');
    acciones.className = 'row-actions';

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'btn edit-button';
    botonEditar.textContent = 'Editar';
    botonEditar.setAttribute('aria-label', `Editar a ${estudiante.nombres} ${estudiante.apellidos}`);
    botonEditar.addEventListener('click', () => cargarParaEditar(estudiante));

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.className = 'btn delete-button';
    botonEliminar.textContent = 'Eliminar';
    botonEliminar.setAttribute('aria-label', `Eliminar a ${estudiante.nombres} ${estudiante.apellidos}`);
    botonEliminar.addEventListener('click', () => eliminarEstudiante(estudiante));

    acciones.append(botonEditar, botonEliminar);
    celdaAcciones.append(acciones);
  });
}

function mostrarMensaje(texto, tipo) {
  mensaje.replaceChildren();
  const alerta = document.createElement('div');
  alerta.className = `alert alert-${tipo} alert-dismissible fade show`;
  alerta.setAttribute('role', tipo === 'danger' ? 'alert' : 'status');
  alerta.textContent = texto;
  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.className = 'btn-close';
  cerrar.setAttribute('aria-label', 'Cerrar mensaje');
  cerrar.addEventListener('click', () => alerta.remove());
  alerta.append(cerrar);
  mensaje.append(alerta);
}

function obtenerDatosFormulario() {
  const edad = document.getElementById('edad').value.trim();
  return {
    nombres: document.getElementById('nombres').value.trim(),
    apellidos: document.getElementById('apellidos').value.trim(),
    dni: document.getElementById('dni').value.trim(),
    correo: document.getElementById('correo').value.trim(),
    carrera: document.getElementById('carrera').value.trim(),
    edad: edad ? Number(edad) : null
  };
}

function validar(estudiante) {
  const errores = [];
  if (estudiante.nombres.length < 2 || estudiante.nombres.length > 60) {
    errores.push('Los nombres deben tener entre 2 y 60 caracteres.');
  }
  if (estudiante.apellidos.length < 2 || estudiante.apellidos.length > 60) {
    errores.push('Los apellidos deben tener entre 2 y 60 caracteres.');
  }
  if (!/^[0-9]{8}$/.test(estudiante.dni)) {
    errores.push('El DNI debe tener exactamente 8 dígitos.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(estudiante.correo)
      || estudiante.correo.length > 150) {
    errores.push('Ingresa un correo electrónico válido de hasta 150 caracteres.');
  }
  if (!Number.isInteger(estudiante.edad) || estudiante.edad < 15 || estudiante.edad > 100) {
    errores.push('La edad debe ser un número entero entre 15 y 100 años.');
  }
  if (estudiante.carrera.length > 100) {
    errores.push('La carrera no debe superar los 100 caracteres.');
  }
  return errores;
}

function alternarEdicion(activa) {
  btnRegistrar.classList.toggle('d-none', activa);
  btnActualizar.classList.toggle('d-none', !activa);
  btnCancelar.classList.toggle('d-none', !activa);
  document.getElementById('formTitle').textContent = activa
    ? 'Actualizar estudiante'
    : 'Registrar estudiante';
}

function validarAntesDeEnviar(estudiante) {
  const errores = validar(estudiante);
  if (errores.length > 0) {
    mostrarMensaje(errores.join(' '), 'warning');
    return false;
  }
  return true;
}

async function enviarEstudiante(url, metodo, estudiante) {
  const respuesta = await fetch(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(estudiante)
  });
  const datos = await leerRespuesta(respuesta);
  if (!respuesta.ok) {
    throw new Error(mensajeDeError(datos, respuesta));
  }
}

async function registrarEstudiante(evento) {
  evento.preventDefault();
  const estudiante = obtenerDatosFormulario();
  if (!validarAntesDeEnviar(estudiante)) {
    return;
  }

  btnRegistrar.disabled = true;
  try {
    await enviarEstudiante(API_URL, 'POST', estudiante);
    mostrarMensaje('Estudiante registrado correctamente.', 'success');
    form.reset();
    await listarEstudiantes();
  } catch (error) {
    console.error('No se pudo registrar el estudiante:', error);
    mostrarMensaje(error instanceof TypeError
      ? 'No se pudo conectar con el servidor. Inténtalo nuevamente.'
      : error.message, 'danger');
  } finally {
    btnRegistrar.disabled = false;
  }
}

function cargarParaEditar(estudiante) {
  document.getElementById('idEstudiante').value = estudiante.id;
  document.getElementById('nombres').value = estudiante.nombres ?? '';
  document.getElementById('apellidos').value = estudiante.apellidos ?? '';
  document.getElementById('dni').value = estudiante.dni ?? '';
  document.getElementById('correo').value = estudiante.correo ?? '';
  document.getElementById('carrera').value = estudiante.carrera ?? '';
  document.getElementById('edad').value = estudiante.edad ?? '';
  alternarEdicion(true);
  document.getElementById('registro').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('nombres').focus({ preventScroll: true });
}

function cancelarEdicion() {
  form.reset();
  document.getElementById('idEstudiante').value = '';
  alternarEdicion(false);
  mensaje.replaceChildren();
}

async function actualizarEstudiante() {
  const id = document.getElementById('idEstudiante').value;
  const estudiante = obtenerDatosFormulario();
  if (!id || !validarAntesDeEnviar(estudiante)) {
    return;
  }

  btnActualizar.disabled = true;
  try {
    await enviarEstudiante(`${API_URL}/${encodeURIComponent(id)}`, 'PUT', estudiante);
    mostrarMensaje('Los cambios se guardaron correctamente.', 'success');
    cancelarEdicion();
    await listarEstudiantes();
  } catch (error) {
    console.error('No se pudo actualizar el estudiante:', error);
    mostrarMensaje(error instanceof TypeError
      ? 'No se pudo conectar con el servidor. Inténtalo nuevamente.'
      : error.message, 'danger');
  } finally {
    btnActualizar.disabled = false;
  }
}

async function eliminarEstudiante(estudiante) {
  const nombre = `${estudiante.nombres} ${estudiante.apellidos}`;
  if (!confirm(`¿Deseas eliminar el registro de ${nombre}?`)) {
    return;
  }
  try {
    const respuesta = await fetch(`${API_URL}/${encodeURIComponent(estudiante.id)}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' }
    });
    const datos = await leerRespuesta(respuesta);
    if (!respuesta.ok) {
      throw new Error(mensajeDeError(datos, respuesta));
    }
    if (document.getElementById('idEstudiante').value === String(estudiante.id)) {
      cancelarEdicion();
    }
    mostrarMensaje('Estudiante eliminado correctamente.', 'success');
    await listarEstudiantes();
  } catch (error) {
    console.error('No se pudo eliminar el estudiante:', error);
    mostrarMensaje(error instanceof TypeError
      ? 'No se pudo conectar con el servidor. Inténtalo nuevamente.'
      : error.message, 'danger');
  }
}

form.addEventListener('submit', registrarEstudiante);
btnActualizar.addEventListener('click', actualizarEstudiante);
btnCancelar.addEventListener('click', cancelarEdicion);
campoBusqueda.addEventListener('input', mostrarEstudiantes);
document.addEventListener('DOMContentLoaded', listarEstudiantes);
