function errorValidacion(mensaje) {
    const error = new Error(mensaje);
    error.status = 400;
    return error;
}

// Validar el identificador del platillo
function validarIdMenu(id) {
    if (
        !/^[1-9]\d*$/.test(String(id)) ||
        !Number.isSafeInteger(Number(id)) ||
        Number(id) > 2147483647
    ) {
        throw errorValidacion(
            "El identificador del platillo no es valido"
        );
    }

    return Number(id);
}

// Validar rutas locales y fotografias de Supabase
function imagenMenuValida(valor) {

    if (typeof valor !== "string") {
        return false;
    }

    const rutaLocal =
        /^\/imagenes\/platillos\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i;

    if (rutaLocal.test(valor)) {
        return true;
    }

    try {

        const url = new URL(valor);

        const origenSupabase =
            new URL(process.env.SUPABASE_URL).origin;

        const rutaStorage =
            /^\/storage\/v1\/object\/public\/platillos\/[a-f0-9-]{36}\.webp$/;

        return (
            url.protocol === "https:" &&
            url.origin === origenSupabase &&
            rutaStorage.test(url.pathname) &&
            !url.username &&
            !url.password &&
            !url.search &&
            !url.hash
        );

    } catch {
        return false;
    }
}

// Validar los datos de un platillo
function validarMenu(datos) {

    if (
        !datos ||
        typeof datos !== "object" ||
        Array.isArray(datos)
    ) {
        throw errorValidacion("Los datos no son validos");
    }

    const {
        nombre,
        descripcion,
        precio,
        categoria,
        imagen_url,
        disponible = true,
    } = datos;

    if (
        typeof nombre !== "string" ||
        !nombre.trim() ||
        nombre.trim().length > 100
    ) {
        throw errorValidacion(
            "El nombre debe contener entre 1 y 100 caracteres"
        );
    }

    if (
        typeof categoria !== "string" ||
        !categoria.trim() ||
        categoria.trim().length > 50
    ) {
        throw errorValidacion(
            "La categoria debe contener entre 1 y 50 caracteres"
        );
    }

    if (
        !["string", "number"].includes(typeof precio) ||
        !/^\d{1,8}(\.\d{1,2})?$/.test(String(precio)) ||
        !Number.isFinite(Number(precio)) ||
        Number(precio) <= 0
    ) {
        throw errorValidacion(
            "El precio debe ser mayor a cero y tener hasta dos decimales"
        );
    }

    if (
        descripcion !== undefined &&
        descripcion !== null &&
        (
            typeof descripcion !== "string" ||
            descripcion.length > 2000
        )
    ) {
        throw errorValidacion(
            "La descripcion no es valida"
        );
    }

    if (typeof disponible !== "boolean") {
        throw errorValidacion(
            "La disponibilidad debe ser verdadera o falsa"
        );
    }

    // Validar la ruta de la imagen
    if (
        imagen_url !== undefined &&
        imagen_url !== null &&
        imagen_url !== "" &&
        !imagenMenuValida(imagen_url)
    ) {
        throw errorValidacion(
            "La ruta de la imagen no es valida"
        );
    }

    return {
        nombre: nombre.trim(),
        descripcion: descripcion?.trim() || null,
        precio: Number(precio),
        categoria: categoria.trim(),
        imagen_url: imagen_url || null,
        disponible,
    };
}

// Validar el cambio de disponibilidad
function validarDisponibilidadMenu(datos) {

    if (
        !datos ||
        typeof datos.disponible !== "boolean"
    ) {
        throw errorValidacion(
            "Debes indicar la disponibilidad del platillo"
        );
    }

    return datos.disponible;
}

module.exports = {
    validarIdMenu,
    validarMenu,
    validarDisponibilidadMenu,
};