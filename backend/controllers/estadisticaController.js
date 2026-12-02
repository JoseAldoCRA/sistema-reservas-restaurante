const estadisticaService = require('../services/estadisticaService');

// Consultar las estadisticas de demanda de mesas
async function consultarDemandaMesas(req, res) {

    try {

        const estadisticas =
            await estadisticaService.obtenerDemandaMesas();

        return res.status(200).json(estadisticas);

    } catch (error) {

        console.error(
            'Error al consultar las estadisticas:',
            error.message
        );

        return res.status(500).json({
            mensaje: 'No fue posible consultar las estadisticas de demanda',
        });
    }
}

module.exports = {
    consultarDemandaMesas,
};