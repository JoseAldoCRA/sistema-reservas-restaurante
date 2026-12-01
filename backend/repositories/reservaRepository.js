const supabase = require("../config/supabase");

// Registrar una reserva
async function crearReserva(usuarioId, datos) {

    const { data, error } = await supabase.rpc(
        "crear_reserva_segura",
        {
            p_usuario_id: usuarioId,
            p_mesa_id: datos.mesa_id,
            p_fecha: datos.fecha,
            p_hora_inicio: datos.hora_inicio,
            p_numero_personas: datos.numero_personas,
        }
    );

    if (error) {
        throw error;
    }

    return data;
}

// Consultar reservaciones
async function consultarReservas(
    usuarioId,
    tipo,
    reservaId = null
) {

    const { data, error } = await supabase.rpc(
        "consultar_reservas_seguras",
        {
            p_usuario_id: usuarioId,
            p_tipo: tipo,
            p_reserva_id: reservaId,
        }
    );

    if (error) {
        throw error;
    }

    return data;
}

// Cancelar una reservacion
async function cancelarReserva(usuarioId, reservaId) {

    const { data, error } = await supabase.rpc(
        "cancelar_reserva_segura",
        {
            p_usuario_id: usuarioId,
            p_reserva_id: reservaId,
        }
    );

    if (error) {
        throw error;
    }

    return data;
}

module.exports = {
    crearReserva,
    consultarReservas,
    cancelarReserva,
};