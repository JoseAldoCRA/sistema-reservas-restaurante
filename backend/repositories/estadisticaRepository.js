const redis = require('../config/redis');

// Consultar las estadisticas de demanda de mesas
async function obtenerDemandaMesas() {

    const estadisticas = await redis.zrange(
        'estadisticas:mesas',
        0,
        -1,
        {
            rev: true,
            withScores: true,
        }
    );

    return estadisticas;
}

module.exports = {
    obtenerDemandaMesas,
};