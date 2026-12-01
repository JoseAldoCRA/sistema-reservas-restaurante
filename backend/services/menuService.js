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

const {
    validarIdMenu,
    validarMenu,
    validarDisponibilidadMenu,
} = require("../utils/validarMenu");

const repositorioGestionMenu = require(
    "../repositories/menuRepository"
);

const redisGestionMenu = require("../config/redis");

// Generar errores controlados
function errorGestionMenu(mensaje, status) {

    const error = new Error(mensaje);
    error.status = status;

    return error;
}

// Verificar permisos administrativos
function verificarAdministradorMenu(usuario) {

    if (!usuario) {
        throw errorGestionMenu(
            "Se requiere autenticacion",
            401
        );
    }

    if (
        usuario.rol !== "administrador" ||
        !usuario.activo
    ) {
        throw errorGestionMenu(
            "No tienes permisos para administrar el menu",
            403
        );
    }
}

// Invalidar el cache despues de una modificacion
async function finalizarCambioMenu(platillo) {

    if (!platillo) {
        throw errorGestionMenu(
            "El platillo no existe",
            404
        );
    }

    let cacheInvalidado = true;

    try {

        await redisGestionMenu.del("menu:disponibles");

    } catch {

        cacheInvalidado = false;

        console.error(
            "No fue posible invalidar el cache del menu"
        );
    }

    return {
        platillo,
        cacheInvalidado,
    };
}

// Consultar todos los platillos
async function consultarTodosMenus(usuario) {

    verificarAdministradorMenu(usuario);

    return await repositorioGestionMenu.consultarTodosMenus();
}

// Consultar un platillo disponible
async function consultarMenuPorId(id) {

    const menuId = validarIdMenu(id);

    const platillo =
        await repositorioGestionMenu.consultarMenuPorId(menuId);

    if (!platillo) {
        throw errorGestionMenu(
            "Platillo no encontrado",
            404
        );
    }

    return platillo;
}

// Registrar un platillo
async function registrarMenu(usuario, datos) {

    verificarAdministradorMenu(usuario);

    const platilloValidado = validarMenu(datos);

    const platillo =
        await repositorioGestionMenu.registrarMenu(
            platilloValidado
        );

    return finalizarCambioMenu(platillo);
}

// Modificar un platillo
async function modificarMenu(usuario, id, datos) {

    verificarAdministradorMenu(usuario);

    const menuId = validarIdMenu(id);

    if (typeof datos?.disponible !== "boolean") {
        throw errorGestionMenu(
            "Debes indicar la disponibilidad del platillo",
            400
        );
    }

    const platilloValidado = validarMenu(datos);

    const platillo =
        await repositorioGestionMenu.modificarMenu(
            menuId,
            platilloValidado
        );

    return finalizarCambioMenu(platillo);
}

// Cambiar disponibilidad
async function cambiarDisponibilidadMenu(usuario, id, datos) {

    verificarAdministradorMenu(usuario);

    const menuId = validarIdMenu(id);

    const disponible = validarDisponibilidadMenu(datos);

    const platillo =
        await repositorioGestionMenu.cambiarDisponibilidadMenu(
            menuId,
            disponible
        );

    return finalizarCambioMenu(platillo);
}

// Eliminar un platillo
async function eliminarMenu(usuario, id) {

    verificarAdministradorMenu(usuario);

    const menuId = validarIdMenu(id);

    const platillo =
        await repositorioGestionMenu.eliminarMenu(menuId);

    return finalizarCambioMenu(platillo);
}

Object.assign(module.exports, {
    consultarTodosMenus,
    consultarMenuPorId,
    registrarMenu,
    modificarMenu,
    cambiarDisponibilidadMenu,
    eliminarMenu,
});