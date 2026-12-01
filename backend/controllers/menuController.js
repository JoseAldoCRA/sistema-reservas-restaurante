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