const supabase = require("../config/supabase");

const camposMesa =
    "id, numero, capacidad, activa, fecha_creacion";

function procesarResultado(resultado) {

    if (resultado.error) {
        throw resultado.error;
    }

    return resultado.data;
}

// Consultar todas las mesas
async function consultarMesas() {

    const resultado = await supabase
        .from("mesas")
        .select(camposMesa)
        .order("numero", { ascending: true });

    return procesarResultado(resultado);
}

// Consultar una mesa por identificador
async function consultarMesaPorId(id) {

    const resultado = await supabase
        .from("mesas")
        .select(camposMesa)
        .eq("id", id)
        .maybeSingle();

    return procesarResultado(resultado);
}

// Registrar una mesa
async function registrarMesa(datos) {

    const resultado = await supabase
        .from("mesas")
        .insert(datos)
        .select(camposMesa)
        .single();

    return procesarResultado(resultado);
}

// Modificar una mesa mediante PostgreSQL
async function modificarMesa(id, datos) {

    const resultado = await supabase
        .rpc("modificar_mesa_segura", {
            p_id: id,
            p_numero: datos.numero ?? null,
            p_capacidad: datos.capacidad ?? null,
            p_activa: datos.activa ?? null,
        })
        .single();

    return procesarResultado(resultado);
}

// Cambiar el estado operativo
async function cambiarEstadoMesa(id, activa) {

    return modificarMesa(id, {
        activa,
    });
}

// Eliminacion logica
async function eliminarMesa(id) {

    return cambiarEstadoMesa(id, false);
}

module.exports = {
    consultarMesas,
    consultarMesaPorId,
    registrarMesa,
    modificarMesa,
    cambiarEstadoMesa,
    eliminarMesa,
};