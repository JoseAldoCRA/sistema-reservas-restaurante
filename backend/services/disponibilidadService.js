const redis = require('../config/redis');
const disponibilidadRepository = require('../repositories/disponibilidadRepository');
const { validarDisponibilidad } = require('../utils/validarDisponibilidad');

const ttlConfigurado = Number(process.env.CACHE_DISPONIBILIDAD_TTL);

const ttl = Number.isInteger(ttlConfigurado) && ttlConfigurado > 0
    ? ttlConfigurado
    : 60;

async function obtenerDisponibilidad(fecha, hora_inicio, numero_personas) {

    // Validar los datos de la solicitud
    const datos = validarDisponibilidad(
        fecha,
        hora_inicio,
        numero_personas
    );

    fecha = datos.fecha;
    numero_personas = datos.numero_personas;

    // Utilizar el horario validado
    const hora = datos.hora_inicio;

    // Construir la clave de Redis
    const claveCache = `disponibilidad:${fecha}:${hora}`;

    let mesasLibres = null;

    // Consultar Redis
    try {
        const mesasCache = await redis.get(claveCache);

        if (Array.isArray(mesasCache)) {
            mesasLibres = mesasCache;

            console.log('[CACHE HIT] Disponibilidad recuperada desde Redis');
        } else {
            console.log('[CACHE MISS] Disponibilidad no encontrada en Redis');
        }

    } catch {
        console.warn('Redis no disponible. Se consultara PostgreSQL.');
    }

    // Consultar PostgreSQL si no existe el cache
    if (mesasLibres === null) {
        mesasLibres = await disponibilidadRepository.obtenerMesasLibres(
            fecha,
            hora
        );

        console.log('[POSTGRESQL] Disponibilidad consultada desde Supabase');

        // Almacenar las mesas libres en Redis
        try {
            await redis.set(claveCache, mesasLibres, {
                ex: ttl,
            });

            console.log('[CACHE] Disponibilidad almacenada durante', ttl, 'segundos');

        } catch {
            console.warn('No fue posible almacenar la disponibilidad en Redis');
        }
    }

    // Filtrar las mesas segun la cantidad de personas
    const mesasDisponibles = mesasLibres.filter(
        (mesa) => mesa.capacidad >= numero_personas
    );

    // Registrar las estadisticas de demanda
    try {
        if (mesasDisponibles.length > 0) {

            const pipeline = redis.pipeline();

            for (const mesa of mesasDisponibles) {
                pipeline.zincrby(
                    'estadisticas:mesas',
                    1,
                    String(mesa.id)
                );
            }

            await pipeline.exec();

            console.log('[REDIS] Estadisticas de demanda actualizadas');
        }

    } catch {
        console.warn('No fue posible registrar las estadisticas');
    }

    return mesasDisponibles;

    return mesasDisponibles;
}

module.exports = {
    obtenerDisponibilidad,
};