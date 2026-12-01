const supabase = require('../config/supabase');

// Consultar los platillos disponibles
async function obtenerMenusDisponibles() {
    const { data, error } = await supabase
        .from('menus')
        .select('id, nombre, descripcion, precio, categoria, imagen_url, disponible')
        .eq('disponible', true)
        .order('id', { ascending: true });

    if (error) {
        throw error;
    }

    return data;
}

module.exports = {
    obtenerMenusDisponibles
};