const mesaRepository =
    require("../repositories/mesaRepository");

const redis = require("../config/redis");

const {
    validarIdMesa,
    validarMesa,
    validarEstadoMesa,
} = require("../utils/validarMesa");

function errorServicio(mensaje, status) {

    const error = new Error(mensaje);
    error.status = status;

    return error;
}

// Invalidar las consultas de disponibilidad
async function invalidarDisponibilidad() {

    let cursor = 0;

    const claves = new Set();

    do {

        const [nuevoCursor, resultados] =
            await redis.scan(cursor, {
                match: "disponibilidad:*",
                count: 100,
            });

        cursor = nuevoCursor;

        for (const clave of resultados) {
            claves.add(clave);
        }

    } while (String(cursor) !== "0");

    const lista = [...claves];

    // Eliminar las claves en grupos
    for (let i = 0; i < lista.length; i += 100) {

        await redis.del(
            ...lista.slice(i, i + 100)
        );
    }
}

// Finalizar una modificacion confirmada en PostgreSQL
async function finalizarCambioMesa(mesa) {

    let cacheInvalidado = true;

    try {

        await invalidarDisponibilidad();

    } catch (error) {

        cacheInvalidado = false;

        console.error(
            "No fue posible invalidar el cache de mesas:",
            error.name
        );
    }

    return {
        mesa,
        cacheInvalidado,
    };
}

// Consultar todas las mesas
async function consultarMesas() {

    return mesaRepository.consultarMesas();
}

// Consultar una mesa
async function consultarMesaPorId(valorId) {

    const id = validarIdMesa(valorId);

    const mesa =
        await mesaRepository.consultarMesaPorId(id);

    if (!mesa) {
        throw errorServicio(
            "La mesa no existe",
            404
        );
    }

    return mesa;
}

// Registrar una mesa
async function registrarMesa(datos) {

    const mesaValida = validarMesa(datos);

    const activa = datos.activa === undefined
        ? true
        : validarEstadoMesa(datos);

    const mesa = await mesaRepository.registrarMesa({
        ...mesaValida,
        activa,
    });

    return finalizarCambioMesa(mesa);
}

// Modificar numero y capacidad
async function modificarMesa(valorId, datos) {

    const id = validarIdMesa(valorId);
    const mesaValida = validarMesa(datos);

    const mesa = await mesaRepository.modificarMesa(
        id,
        mesaValida
    );

    return finalizarCambioMesa(mesa);
}

// Cambiar estado operativo
async function cambiarEstadoMesa(valorId, datos) {

    const id = validarIdMesa(valorId);
    const activa = validarEstadoMesa(datos);

    const mesa =
        await mesaRepository.cambiarEstadoMesa(
            id,
            activa
        );

    return finalizarCambioMesa(mesa);
}

// Eliminar logicamente
async function eliminarMesa(valorId) {

    const id = validarIdMesa(valorId);

    const mesa =
        await mesaRepository.eliminarMesa(id);

    return finalizarCambioMesa(mesa);
}

module.exports = {
    consultarMesas,
    consultarMesaPorId,
    registrarMesa,
    modificarMesa,
    cambiarEstadoMesa,
    eliminarMesa,
};