const disponibilidadService = require('../services/disponibilidadService');

async function obtenerDisponibilidad(req, res) {

    try {
        // Obtener los parametros de la solicitud
        const {
            fecha,
            hora_inicio,
            numero_personas
        } = req.query;

        // Consultar el servicio de disponibilidad
        const mesas = await disponibilidadService.obtenerDisponibilidad(
            fecha,
            hora_inicio,
            numero_personas
        );

        // Devolver los resultados
        return res.status(200).json({
            mensaje: 'Disponibilidad consultada correctamente',
            datos: mesas
        });

    } catch (error) {

        // Controlar errores de validacion
        if (error.status === 400) {
            return res.status(400).json({
                mensaje: error.message
            });
        }

        // Controlar errores internos
        console.error('Error al consultar disponibilidad:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar disponibilidad'
        });
    }
}

module.exports = {
    obtenerDisponibilidad,
};