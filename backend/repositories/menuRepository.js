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

// Campos utilizados en la gestion del menu
const camposGestionMenu =
    "id, nombre, descripcion, precio, categoria, imagen_url, disponible";

// Procesar la respuesta de PostgreSQL
function procesarResultadoMenu(resultado) {

    if (resultado.error) {
        throw resultado.error;
    }

    return resultado.data;
}

// Consultar todos los platillos
async function consultarTodosMenus() {

    return procesarResultadoMenu(
        await supabase
            .from("menus")
            .select(camposGestionMenu)
            .order("id", { ascending: true })
    );
}

// Consultar un platillo disponible
async function consultarMenuPorId(id) {

    return procesarResultadoMenu(
        await supabase
            .from("menus")
            .select(camposGestionMenu)
            .eq("id", id)
            .eq("disponible", true)
            .maybeSingle()
    );
}

// Registrar un platillo
async function registrarMenu(datos) {

    return procesarResultadoMenu(
        await supabase
            .from("menus")
            .insert(datos)
            .select(camposGestionMenu)
            .single()
    );
}

// Modificar un platillo
async function modificarMenu(id, datos) {

    return procesarResultadoMenu(
        await supabase
            .from("menus")
            .update(datos)
            .eq("id", id)
            .select(camposGestionMenu)
            .maybeSingle()
    );
}

// Cambiar la disponibilidad
async function cambiarDisponibilidadMenu(id, disponible) {

    return modificarMenu(id, { disponible });
}

// Eliminar un platillo
async function eliminarMenu(id) {

    return procesarResultadoMenu(
        await supabase
            .from("menus")
            .delete()
            .eq("id", id)
            .select(camposGestionMenu)
            .maybeSingle()
    );
}

// Incorporar las nuevas operaciones
Object.assign(module.exports, {
    consultarTodosMenus,
    consultarMenuPorId,
    registrarMenu,
    modificarMenu,
    cambiarDisponibilidadMenu,
    eliminarMenu,
});