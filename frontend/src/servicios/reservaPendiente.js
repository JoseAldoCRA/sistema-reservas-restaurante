// Validar los datos de una reserva pendiente
export function obtenerDatosReserva(parametros) {

    if (!parametros) return null;

    const {
        mesa_id,
        fecha,
        hora_inicio,
        numero_personas,
    } = parametros;

    function enteroValido(valor) {
        return (
            typeof valor === "string" &&
            /^[1-9]\d*$/.test(valor) &&
            Number.isSafeInteger(Number(valor)) &&
            Number(valor) <= 2147483647
        );
    }

    if (
        !enteroValido(mesa_id) ||
        !enteroValido(numero_personas)
    ) {
        return null;
    }

    // Validar la fecha
    if (
        typeof fecha !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
        fecha.startsWith("0000-")
    ) {
        return null;
    }

    const fechaValidada = new Date(`${fecha}T00:00:00Z`);

    if (
        Number.isNaN(fechaValidada.getTime()) ||
        fechaValidada.toISOString().slice(0, 10) !== fecha
    ) {
        return null;
    }

    // Validar las franjas horarias
    if (
        typeof hora_inicio !== "string" ||
        !/^(1[2-9]|2[01]):00(:00)?$/.test(hora_inicio)
    ) {
        return null;
    }

    return {
        mesa_id: Number(mesa_id),
        fecha,
        hora_inicio: hora_inicio.slice(0, 5),
        numero_personas: Number(numero_personas),
    };
}

// Construir rutas internas conservando la reserva
export function rutaConReserva(
    ruta,
    reserva,
    registroCorrecto = false
) {

    const rutasPermitidas = [
        "/iniciar-sesion",
        "/registro",
        "/confirmar-reserva",
    ];

    if (!rutasPermitidas.includes(ruta)) {
        throw new Error("Ruta no permitida");
    }

    const parametros = new URLSearchParams();

    if (reserva) {
        parametros.set("mesa_id", reserva.mesa_id);
        parametros.set("fecha", reserva.fecha);
        parametros.set("hora_inicio", reserva.hora_inicio);
        parametros.set(
            "numero_personas",
            reserva.numero_personas
        );
    }

    if (registroCorrecto) {
        parametros.set("registro", "correcto");
    }

    const consulta = parametros.toString();

    return consulta
        ? `${ruta}?${consulta}`
        : ruta;
}