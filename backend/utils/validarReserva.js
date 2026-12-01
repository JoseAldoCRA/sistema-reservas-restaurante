function errorValidacion(mensaje) {
    const error = new Error(mensaje);
    error.status = 400;
    return error;
}

function validarReserva(datos) {

    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorValidacion("Los datos de la reserva no son validos");
    }

    const {
        mesa_id,
        fecha,
        hora_inicio,
        numero_personas,
    } = datos;

    if (
        !Number.isInteger(mesa_id) ||
        mesa_id <= 0 ||
        mesa_id > 2147483647
    ) {
        throw errorValidacion("La mesa seleccionada no es valida");
    }

    // Validar formato de fecha
    if (
        typeof fecha !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {
        throw errorValidacion("La fecha no es valida");
    }

    const fechaValidada = new Date(`${fecha}T00:00:00Z`);

    if (
        Number.isNaN(fechaValidada.getTime()) ||
        fechaValidada.toISOString().slice(0, 10) !== fecha ||
        fecha.startsWith("0000-")
    ) {
        throw errorValidacion("La fecha seleccionada no existe");
    }

    // Validar horarios exactos
    if (
        typeof hora_inicio !== "string" ||
        !/^([01]\d|2[0-3]):00(:00)?$/.test(hora_inicio)
    ) {
        throw errorValidacion("Selecciona un horario valido");
    }

    const hora = Number(hora_inicio.slice(0, 2));

    if (hora < 12 || hora > 21) {
        throw errorValidacion(
            "El horario esta fuera del servicio del restaurante"
        );
    }

    // Validar numero de personas
    if (
        !Number.isInteger(numero_personas) ||
        numero_personas <= 0 ||
        numero_personas > 2147483647
    ) {
        throw errorValidacion("El numero de personas no es valido");
    }

    return {
        mesa_id,
        fecha,
        hora_inicio: `${hora_inicio.slice(0, 2)}:00:00`,
        numero_personas,
    };
}

module.exports = {
    validarReserva,
};