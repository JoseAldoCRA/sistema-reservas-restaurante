const redis = require('../config/redis');
const menuRepository = require('../repositories/menuRepository');

const claveCache = 'menu:disponibles';

const ttlConfigurado = Number(process.env.CACHE_MENU_TTL);

const ttl = Number.isInteger(ttlConfigurado) && ttlConfigurado > 0
    ? ttlConfigurado
    : 300;

// Consultar el menu utilizando Cache-Aside
async function obtenerMenusDisponibles() {

    // Buscar informacion en Redis
    try {
        const menusCache = await redis.get(claveCache);

        if (Array.isArray(menusCache)) {
            console.log('[CACHE HIT] Menu recuperado desde Redis');

            return menusCache;
        }

        console.log('[CACHE MISS] Menu no encontrado en Redis');

    } catch {
        console.warn('Redis no disponible. Se consultara PostgreSQL.');
    }

    // Consultar PostgreSQL
    const menus = await menuRepository.obtenerMenusDisponibles();

    console.log('[POSTGRESQL] Menu consultado desde Supabase');

    // Almacenar el resultado en Redis
    try {
        await redis.set(claveCache, menus, { ex: ttl });

        console.log('[CACHE] Menu almacenado durante', ttl, 'segundos');

    } catch {
        console.warn('No fue posible almacenar el menu en Redis');
    }

    return menus;
}

// Invalidar el cache cuando se modifique el menu
async function invalidarCacheMenu() {
    await redis.del(claveCache);
}

module.exports = {
    obtenerMenusDisponibles,
    invalidarCacheMenu
};