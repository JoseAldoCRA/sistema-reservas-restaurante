const mesaService = require("../services/mesaService");

// Controlar errores
function manejarError(error, res) {

    const erroresPostgreSQL = {
        PT400: 400,
        PT403: 403,
        PT404: 404,
        PT409: 409,
        "23505": 409,
        "23514": 400,
    };

    if (error.code === "23505") {

        return res.status(409).json({
            mensaje: "El numero de mesa ya esta registrado",
        });
    }

    if (error.code === "23514") {

        return res.status(400).json({
            mensaje: "Los datos de la mesa son invalidos",
        });
    }

    const estado =
        erroresPostgreSQL[error.code] ||
        error.status ||
        500;

    if ([400, 401, 403, 404, 409].includes(estado)) {

        return res.status(estado).json({
            mensaje: error.message,
        });
    }

    if (estado === 503) {

        return res.status(503).json({
            mensaje: "Servicio temporalmente no disponible",
        });
    }

    console.error(
        "Error en gestion de mesas:",
        error.code || error.name
    );

    return res.status(500).json({
        mensaje: "Error interno del servidor",
    });
}

// Responder una modificacion
function responderCambio(res, resultado, mensaje, estado = 200) {

    const respuesta = {
        mensaje,
        datos: resultado.mesa,
    };

    if (!resultado.cacheInvalidado) {

        respuesta.advertencia =
            "La mesa fue actualizada, pero el cache " +
            "de disponibilidad no pudo invalidarse.";
    }

    return res.status(estado).json(respuesta);
}

// GET /api/mesas
async function consultarMesas(req, res) {

    try {

        const mesas = await mesaService.consultarMesas();

        return res.status(200).json({
            mensaje: "Mesas consultadas correctamente",
            datos: mesas,
        });

    } catch (error) {

        return manejarError(error, res);
    }
}

// GET /api/mesas/:id
async function consultarMesaPorId(req, res) {

    try {

        const mesa =
            await mesaService.consultarMesaPorId(
                req.params.id
            );

        return res.status(200).json({
            mensaje: "Mesa consultada correctamente",
            datos: mesa,
        });

    } catch (error) {

        return manejarError(error, res);
    }
}

// POST /api/mesas
async function registrarMesa(req, res) {

    try {

        const resultado =
            await mesaService.registrarMesa(req.body);

        return responderCambio(
            res,
            resultado,
            "Mesa registrada correctamente",
            201
        );

    } catch (error) {

        return manejarError(error, res);
    }
}

// PUT /api/mesas/:id
async function modificarMesa(req, res) {

    try {

        const resultado =
            await mesaService.modificarMesa(
                req.params.id,
                req.body
            );

        return responderCambio(
            res,
            resultado,
            "Mesa actualizada correctamente"
        );

    } catch (error) {

        return manejarError(error, res);
    }
}

// PATCH /api/mesas/:id/estado
async function cambiarEstadoMesa(req, res) {

    try {

        const resultado =
            await mesaService.cambiarEstadoMesa(
                req.params.id,
                req.body
            );

        const mensaje = resultado.mesa.activa
            ? "Mesa activada correctamente"
            : "Mesa desactivada correctamente";

        return responderCambio(
            res,
            resultado,
            mensaje
        );

    } catch (error) {

        return manejarError(error, res);
    }
}

// DELETE /api/mesas/:id
async function eliminarMesa(req, res) {

    try {

        const resultado =
            await mesaService.eliminarMesa(
                req.params.id
            );

        return responderCambio(
            res,
            resultado,
            "Mesa eliminada logicamente"
        );

    } catch (error) {

        return manejarError(error, res);
    }
}

module.exports = {
    consultarMesas,
    consultarMesaPorId,
    registrarMesa,
    modificarMesa,
    cambiarEstadoMesa,
    eliminarMesa,
};