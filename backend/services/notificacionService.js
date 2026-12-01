const notificacionRepository = require(
    "../repositories/notificacionRepository"
);

// Consultar notificaciones del usuario autenticado
async function consultarNotificaciones(usuario) {

    if (!usuario) {

        const error = new Error(
            "Se requiere autenticacion"
        );

        error.status = 401;
        throw error;
    }

    // Verificar el rol y estado de la cuenta
    if (usuario.rol !== "cliente" || !usuario.activo) {

        const error = new Error(
            "No tienes permisos para consultar notificaciones"
        );

        error.status = 403;
        throw error;
    }

    const notificaciones =
        await notificacionRepository.consultarNotificaciones(
            usuario.id
        );

    // Devolver exclusivamente los datos necesarios
    return notificaciones.map((notificacion) => ({
        id: notificacion.id,
        reserva_id: notificacion.reserva_id,
        mensaje: notificacion.mensaje,
        estado: notificacion.estado,
        fecha_creacion: notificacion.fecha_creacion,
        fecha_envio: notificacion.fecha_envio,
        estado_reserva: notificacion.reserva.estado,
    }));
}

module.exports = {
    consultarNotificaciones,
};