function errorValidacion(mensaje) {
    const error = new Error(mensaje);
    error.status = 400;
    throw error;
}

function validarDisponibilidad(fecha, hora_inicio, numero_personas) {

    // Validar el formato de la fecha
    if (
        typeof fecha !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {
        errorValidacion('La fecha debe tener el formato YYYY-MM-DD');
    }

    // Comprobar que la fecha realmente exista
    const fechaValidada = new Date(`${fecha}T00:00:00Z`);

    if (
        Number.isNaN(fechaValidada.getTime()) ||
        fechaValidada.toISOString().slice(0, 10) !== fecha
    ) {
        errorValidacion('La fecha seleccionada no es valida');
    }

    // Validar que el horario comience en una hora exacta
    if (
        typeof hora_inicio !== 'string' ||
        !/^([01]\d|2[0-3]):00(:00)?$/.test(hora_inicio)
    ) {
        errorValidacion('El horario debe comenzar en una hora exacta');
    }

    const hora = hora_inicio.slice(0, 5);

    // Validar el horario de atencion
    if (hora < '12:00' || hora > '21:00') {
        errorValidacion('El horario esta fuera del horario de atencion');
    }

    // Obtener la fecha y hora actual del restaurante
    const partes = new Intl.DateTimeFormat('es-MX', {
        timeZone: 'America/Mexico_City',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(new Date());

    const valores = Object.fromEntries(
        partes.map((parte) => [parte.type, parte.value])
    );

    const fechaActual =
        `${valores.year}-${valores.month}-${valores.day}`;

    const horaActual = `${valores.hour}:${valores.minute}`;

    // Evitar fechas y horarios transcurridos
    if (
        fecha < fechaActual ||
        (fecha === fechaActual && hora <= horaActual)
    ) {
        errorValidacion('La fecha o el horario ya ha transcurrido');
    }

    // Validar la cantidad de personas
    if (
        typeof numero_personas !== 'number' &&
        typeof numero_personas !== 'string'
    ) {
        errorValidacion('Cantidad de personas no valida');
    }

    const personas = Number(numero_personas);

    if (!Number.isSafeInteger(personas) || personas <= 0) {
        errorValidacion('La cantidad de personas debe ser un entero positivo');
    }

    return {
        fecha,
        hora_inicio: hora,
        numero_personas: personas,
    };
}

module.exports = {
    validarDisponibilidad,
};