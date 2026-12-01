const supabase = require("../config/supabase");

// Consultar notificaciones propias del cliente
async function consultarNotificaciones(usuarioId) {

    const { data, error } = await supabase
        .from("notificaciones")
        .select(`
            id,
            reserva_id,
            mensaje,
            estado,
            fecha_creacion,
            fecha_envio,
            reserva:reservas!inner (
                id,
                usuario_id,
                estado
            )
        `)
        .eq("reserva.usuario_id", usuarioId)
        .eq("estado", "enviada")
        .order("fecha_creacion", { ascending: false })
        .order("id", { ascending: false });

    if (error) {
        throw error;
    }

    return data;
}

module.exports = {
    consultarNotificaciones,
};