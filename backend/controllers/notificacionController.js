const notificacionService = require(
    "../services/notificacionService"
);

// Consultar notificaciones propias
async function consultarNotificaciones(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const notificaciones =
            await notificacionService.consultarNotificaciones(
                req.usuario
            );

        return res.status(200).json({
            mensaje: "Notificaciones obtenidas correctamente",
            datos: notificaciones,
        });

    } catch (error) {

        if ([401, 403].includes(error.status)) {

            return res.status(error.status).json({
                mensaje: error.message,
            });

        }

        console.error(
            "Error al consultar notificaciones:",
            error.code || error.name
        );

        return res.status(500).json({
            mensaje: "No fue posible consultar las notificaciones",
        });
    }
}

module.exports = {
    consultarNotificaciones,
};