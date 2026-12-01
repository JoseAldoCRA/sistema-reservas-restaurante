const imagenService = require("../services/imagenService");

async function subirImagen(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const imagen_url =
            await imagenService.subirImagen(req.body);

        return res.status(201).json({
            mensaje: "Imagen almacenada correctamente",
            datos: {
                imagen_url,
            },
        });

    } catch (error) {

        if ([400, 503].includes(error.status)) {
            return res.status(error.status).json({
                mensaje: error.message,
            });
        }

        return res.status(500).json({
            mensaje: "No fue posible procesar la imagen",
        });
    }
}

// Controlar errores de lectura del archivo
function manejarErrorImagen(error, req, res, next) {

    if (res.headersSent) {
        return next(error);
    }

    const estado = error.status === 413 ? 413 : 400;

    return res.status(estado).json({
        mensaje: estado === 413
            ? "La imagen supera los 5 MB permitidos"
            : "No fue posible leer el archivo",
    });
}

module.exports = {
    subirImagen,
    manejarErrorImagen,
};