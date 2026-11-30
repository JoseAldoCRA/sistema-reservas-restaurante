// Horario provisional de atención del restaurante
const horaApertura = 12;
const horaCierre = 22;

// Generar los horarios de reservación
export const horarios = Array.from(
    { length: horaCierre - horaApertura },
    (_, indice) =>
        `${String(horaApertura + indice).padStart(2, "0")}:00`
);

// Obtener la fecha actual sin la hora
export function obtenerFechaActual() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return hoy;
}

// Convertir la fecha al formato de la API
export function formatearFecha(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

// Comprobar si un horario ya transcurrió
export function horarioTranscurrido(fecha, hora) {
    if (!fecha || !hora) return false;

    const fechaHora = new Date(
        `${formatearFecha(fecha)}T${hora}:00`
    );

    return fechaHora <= new Date();
}

// Validar los datos de disponibilidad
export function validarDisponibilidad(fecha, hora, personas) {
    const errores = {};
    const cantidad = Number(personas);

    // Validar fecha
    if (!fecha) {
        errores.fecha = "Selecciona una fecha.";
    } else if (fecha < obtenerFechaActual()) {
        errores.fecha = "No puedes seleccionar una fecha pasada.";
    }

    // Validar horario
    if (!hora) {
        errores.hora = "Selecciona un horario.";
    } else if (!horarios.includes(hora)) {
        errores.hora = "Selecciona un horario de atención válido.";
    } else if (!errores.fecha && horarioTranscurrido(fecha, hora)) {
        errores.hora = "Selecciona un horario que no haya transcurrido.";
    }

    // Validar número de personas
    if (
        !personas ||
        !Number.isSafeInteger(cantidad) ||
        cantidad < 1
    ) {
        errores.personas =
            "Ingresa una cantidad entera mayor o igual a 1.";
    }

    return errores;
}
