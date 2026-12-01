const reservaService = require("../services/reservaService");

// Manejar errores de las reservaciones
function responderError(res, error) {

    const estadosPermitidos = [
        400,
        401,
        403,
        404,
        409,
        503,
    ];

    if (estadosPermitidos.includes(error.status)) {

        return res.status(error.status).json({
            mensaje: error.message,
        });

    }

    console.error(
        "Error en el modulo de reservas:",
        error.code || error.name
    );

    return res.status(500).json({
        mensaje: "No fue posible completar la operacion",
    });
}

// Crear una reservacion
async function crearReserva(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const reserva = await reservaService.crearReserva(
            req.usuario,
            req.body
        );

        return res.status(201).json({
            mensaje: "Reserva realizada correctamente",
            datos: reserva,
        });

    } catch (error) {
        return responderError(res, error);
    }
}

// Consultar reservas propias
async function consultarMisReservas(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const reservas =
            await reservaService.consultarMisReservas(
                req.usuario
            );

        return res.status(200).json({
            mensaje: "Reservas obtenidas correctamente",
            datos: reservas,
        });

    } catch (error) {
        return responderError(res, error);
    }
}

// Consultar todas las reservas
async function consultarTodasReservas(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const reservas =
            await reservaService.consultarTodasReservas(
                req.usuario
            );

        return res.status(200).json({
            mensaje: "Reservas obtenidas correctamente",
            datos: reservas,
        });

    } catch (error) {
        return responderError(res, error);
    }
}

// Consultar el detalle de una reserva
async function consultarReserva(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const reserva = await reservaService.consultarReserva(
            req.usuario,
            req.params.id
        );

        return res.status(200).json({
            mensaje: "Reserva obtenida correctamente",
            datos: reserva,
        });

    } catch (error) {
        return responderError(res, error);
    }
}

// Cancelar una reservacion
async function cancelarReserva(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const reserva = await reservaService.cancelarReserva(
            req.usuario,
            req.params.id
        );

        return res.status(200).json({
            mensaje: "Reserva cancelada correctamente",
            datos: reserva,
        });

    } catch (error) {
        return responderError(res, error);
    }
}

module.exports = {
    crearReserva,
    consultarMisReservas,
    consultarTodasReservas,
    consultarReserva,
    cancelarReserva,
};