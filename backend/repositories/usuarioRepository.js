const supabase = require("../config/supabase");

// Registrar un nuevo cliente
async function registrarUsuario(nombre, correo, password_hash) {

    const { data, error } = await supabase
        .from("usuarios")
        .insert({
            nombre,
            correo,
            password_hash,
            rol: "cliente",
            activo: true,
        })
        .select("id, nombre, correo, rol, activo, fecha_registro")
        .single();

    if (error) {
        throw error;
    }

    return data;
}

// Buscar un usuario por correo electronico
async function obtenerUsuarioPorCorreo(correo) {

    const { data, error } = await supabase
        .from("usuarios")
        .select("id, nombre, correo, password_hash, rol, activo, fecha_registro")
        .eq("correo", correo)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return data;
}

// Buscar un usuario por su identificador
async function obtenerUsuarioPorId(id) {

    const { data, error } = await supabase
        .from("usuarios")
        .select("id, nombre, correo, rol, activo, fecha_registro")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return data;
}

module.exports = {
    registrarUsuario,
    obtenerUsuarioPorCorreo,
    obtenerUsuarioPorId,
};