const menuService = require('../services/menuService');

// Consultar los platillos disponibles
async function obtenerMenusDisponibles(req, res) {
    try {
        const menus = await menuService.obtenerMenusDisponibles();

        return res.status(200).json({
            mensaje: 'Menu obtenido correctamente',
            datos: menus
        });

    } catch (error) {
        console.error('Error al consultar el menu:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar el menu'
        });
    }
}

module.exports = {
    obtenerMenusDisponibles
};

const servicioGestionMenu = require("../services/menuService");

// Manejar errores del modulo
function responderErrorMenu(res, error) {

    if ([400, 401, 403, 404, 409, 503].includes(error.status)) {

        return res.status(error.status).json({
            mensaje: error.message,
        });
    }

    console.error(
        "Error en la gestion del menu:",
        error.code || error.name
    );

    return res.status(500).json({
        mensaje: "No fue posible completar la operacion",
    });
}

// Responder despues de modificar el menu
function responderCambioMenu(res, resultado, mensaje, estado = 200) {

    const contenido = {
        mensaje,
        datos: resultado.platillo,
    };

    if (!resultado.cacheInvalidado) {

        contenido.advertencia =
            "El cambio fue guardado, pero el menu publico " +
            "podria tardar en actualizarse";
    }

    return res.status(estado).json(contenido);
}

// Consultar todos los platillos
async function consultarTodosMenus(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const menus =
            await servicioGestionMenu.consultarTodosMenus(
                req.usuario
            );

        return res.status(200).json({
            mensaje: "Menus obtenidos correctamente",
            datos: menus,
        });

    } catch (error) {
        return responderErrorMenu(res, error);
    }
}

// Consultar un platillo
async function consultarMenuPorId(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const platillo =
            await servicioGestionMenu.consultarMenuPorId(
                req.params.id
            );

        return res.status(200).json({
            mensaje: "Platillo obtenido correctamente",
            datos: platillo,
        });

    } catch (error) {
        return responderErrorMenu(res, error);
    }
}

// Registrar un platillo
async function registrarMenu(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const resultado =
            await servicioGestionMenu.registrarMenu(
                req.usuario,
                req.body
            );

        return responderCambioMenu(
            res,
            resultado,
            "Platillo registrado correctamente",
            201
        );

    } catch (error) {
        return responderErrorMenu(res, error);
    }
}

// Modificar un platillo
async function modificarMenu(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const resultado =
            await servicioGestionMenu.modificarMenu(
                req.usuario,
                req.params.id,
                req.body
            );

        return responderCambioMenu(
            res,
            resultado,
            "Platillo actualizado correctamente"
        );

    } catch (error) {
        return responderErrorMenu(res, error);
    }
}

// Cambiar disponibilidad
async function cambiarDisponibilidadMenu(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const resultado =
            await servicioGestionMenu.cambiarDisponibilidadMenu(
                req.usuario,
                req.params.id,
                req.body
            );

        return responderCambioMenu(
            res,
            resultado,
            "Disponibilidad actualizada correctamente"
        );

    } catch (error) {
        return responderErrorMenu(res, error);
    }
}

// Eliminar un platillo
async function eliminarMenu(req, res) {

    res.set("Cache-Control", "no-store");

    try {

        const resultado =
            await servicioGestionMenu.eliminarMenu(
                req.usuario,
                req.params.id
            );

        return responderCambioMenu(
            res,
            resultado,
            "Platillo eliminado correctamente"
        );

    } catch (error) {
        return responderErrorMenu(res, error);
    }
}

Object.assign(module.exports, {
    consultarTodosMenus,
    consultarMenuPorId,
    registrarMenu,
    modificarMenu,
    cambiarDisponibilidadMenu,
    eliminarMenu,
});