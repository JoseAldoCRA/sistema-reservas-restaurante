const supabase = require('../config/supabase');

// Consultar las mesas activas y libres
async function obtenerMesasLibres(fecha, hora_inicio) {

    // Consultar todas las mesas activas
    const { data: mesas, error: errorMesas } = await supabase
        .from('mesas')
        .select('id, numero, capacidad')
        .eq('activa', true)
        .order('numero', { ascending: true });

    if (errorMesas) {
        throw errorMesas;
    }

    // Consultar las reservas confirmadas
    const { data: reservas, error: errorReservas } = await supabase
        .from('reservas')
        .select('mesa_id')
        .eq('fecha', fecha)
        .eq('hora_inicio', hora_inicio)
        .eq('estado', 'confirmada');

    if (errorReservas) {
        throw errorReservas;
    }

    // Identificar las mesas ocupadas
    const mesasOcupadas = new Set(
        reservas.map((reserva) => reserva.mesa_id)
    );

    // Excluir las mesas que tienen una reserva confirmada
    const mesasLibres = mesas.filter(
        (mesa) => !mesasOcupadas.has(mesa.id)
    );

    return mesasLibres;
}

module.exports = {
    obtenerMesasLibres,
};