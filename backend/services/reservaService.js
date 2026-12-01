const redis = require("../config/redis");

const reservaRepository = require("../repositories/reservaRepository");

const { validarReserva } = require("../utils/validarReserva");

const {
    adquirirBloqueo,
    liberarBloqueo,
} = require("../utils/bloqueoReserva");

// Generar errores controlados
function errorReserva(mensaje, status) {

    const error = new Error(mensaje);

    error.status = status;

    return error;
}

// Invalidar cache de disponibilidad
async function invalidarDisponibilidad(fecha, hora) {

    await redis.del(
        `disponibilidad:${fecha}:${hora}`,
        `disponibilidad:${fecha}:${hora.slice(0, 5)}`
    );
}

// Crear una reservacion
async function crearReserva(usuario, datosRecibidos) {

    // Verificar permisos del usuario
    if (!usuario) {
        throw errorReserva("Se requiere autenticacion", 401);
    }

    if (usuario.rol !== "cliente" || !usuario.activo) {
        throw errorReserva(
            "No tienes permisos para realizar reservas",
            403
        );
    }

    // Validar los datos
    const datos = validarReserva(datosRecibidos);

    // Adquirir el bloqueo distribuido
    const bloqueo = await adquirirBloqueo(
        datos.mesa_id,
        datos.fecha,
        datos.hora_inicio
    );

    try {

        let reserva;

        try {

            // Verificar disponibilidad y registrar la reserva
            reserva = await reservaRepository.crearReserva(
                usuario.id,
                datos
            );

        } catch (error) {

            // Conflicto por restriccion de unicidad
            if (error.code === "23505") {
                throw errorReserva(
                    "La mesa ya no esta disponible",
                    409
                );
            }

            // Errores controlados de PostgreSQL
            const estados = {
                PT400: 400,
                PT403: 403,
                PT404: 404,
                PT409: 409,
            };

            if (estados[error.code]) {
                throw errorReserva(
                    error.message,
                    estados[error.code]
                );
            }

            throw error;
        }

        // Invalidar el cache despues del registro exitoso
        try {

            await invalidarDisponibilidad(
                datos.fecha,
                datos.hora_inicio
            );

        } catch {

            console.error(
                "No fue posible invalidar el cache de disponibilidad"
            );

        }

        return reserva;

    } finally {

        // Liberar el bloqueo aunque ocurra un error
        try {

            await liberarBloqueo(bloqueo);

        } catch {

            console.error(
                "No fue posible liberar el bloqueo de la reserva"
            );

        }

    }
}

// Validar el identificador de una reserva
function validarIdReserva(id) {

    if (!/^[1-9]\d*$/.test(String(id))) {
        throw errorReserva(
            "El identificador de la reserva no es valido",
            400
        );
    }

    const identificador = Number(id);

    if (
        !Number.isSafeInteger(identificador) ||
        identificador > 2147483647
    ) {
        throw errorReserva(
            "El identificador de la reserva no es valido",
            400
        );
    }

    return identificador;
}

// Verificar los permisos del usuario
function verificarPermisos(usuario, rolesPermitidos) {

    if (!usuario) {
        throw errorReserva(
            "Se requiere autenticacion",
            401
        );
    }

    if (
        !usuario.activo ||
        !rolesPermitidos.includes(usuario.rol)
    ) {
        throw errorReserva(
            "No tienes permisos para realizar esta operacion",
            403
        );
    }
}

// Procesar errores controlados de PostgreSQL
function procesarErrorReserva(error) {

    const estados = {
        PT400: 400,
        PT403: 403,
        PT404: 404,
        PT409: 409,
    };

    if (estados[error.code]) {
        throw errorReserva(
            error.message,
            estados[error.code]
        );
    }

    throw error;
}

// Consultar las reservas activas del cliente
async function consultarMisReservas(usuario) {

    verificarPermisos(usuario, ["cliente"]);

    try {

        return await reservaRepository.consultarReservas(
            usuario.id,
            "propias"
        );

    } catch (error) {
        procesarErrorReserva(error);
    }
}

// Consultar todas las reservas como administrador
async function consultarTodasReservas(usuario) {

    verificarPermisos(usuario, ["administrador"]);

    try {

        return await reservaRepository.consultarReservas(
            usuario.id,
            "todas"
        );

    } catch (error) {
        procesarErrorReserva(error);
    }
}

// Consultar el detalle de una reserva
async function consultarReserva(usuario, id) {

    verificarPermisos(
        usuario,
        ["cliente", "administrador"]
    );

    const reservaId = validarIdReserva(id);

    try {

        return await reservaRepository.consultarReservas(
            usuario.id,
            "detalle",
            reservaId
        );

    } catch (error) {
        procesarErrorReserva(error);
    }
}

// Cancelar una reserva propia
async function cancelarReserva(usuario, id) {

    verificarPermisos(usuario, ["cliente"]);

    const reservaId = validarIdReserva(id);

    let reserva;

    try {

        reserva = await reservaRepository.cancelarReserva(
            usuario.id,
            reservaId
        );

    } catch (error) {
        procesarErrorReserva(error);
    }

    // Invalidar el cache despues de cancelar
    try {

        await invalidarDisponibilidad(
            reserva.fecha,
            reserva.hora_inicio
        );

    } catch {

        console.error(
            "No fue posible invalidar el cache tras cancelar la reserva"
        );

    }

    return reserva;
}

module.exports = {
    crearReserva,
    consultarMisReservas,
    consultarTodasReservas,
    consultarReserva,
    cancelarReserva,
    invalidarDisponibilidad,
};