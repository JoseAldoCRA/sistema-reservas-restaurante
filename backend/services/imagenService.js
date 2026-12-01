const sharp = require("sharp");
const { randomUUID } = require("crypto");
const supabase = require("../config/supabase");

const MAXIMO_BYTES = 5 * 1024 * 1024;

function errorImagen(mensaje, status = 400) {
    const error = new Error(mensaje);
    error.status = status;
    return error;
}

// Comprobar la firma binaria del archivo
function formatoPermitido(archivo) {

    const jpeg =
        archivo[0] === 0xff &&
        archivo[1] === 0xd8 &&
        archivo[2] === 0xff;

    const png = archivo.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );

    const webp =
        archivo.toString("ascii", 0, 4) === "RIFF" &&
        archivo.toString("ascii", 8, 12) === "WEBP";

    return jpeg || png || webp;
}

// Procesar y almacenar una fotografia
async function subirImagen(archivo) {

    if (
        !Buffer.isBuffer(archivo) ||
        archivo.length === 0 ||
        archivo.length > MAXIMO_BYTES
    ) {
        throw errorImagen(
            "Selecciona una imagen de hasta 5 MB"
        );
    }

    if (!formatoPermitido(archivo)) {
        throw errorImagen(
            "Solo se permiten imagenes JPG, PNG y WEBP"
        );
    }

    let imagenProcesada;

    try {

        const imagen = sharp(archivo, {
            limitInputPixels: 25000000,
            failOn: "warning",
        });

        const metadata = await imagen.metadata();

        if (
            !["jpeg", "png", "webp"].includes(metadata.format) ||
            !metadata.width ||
            !metadata.height ||
            metadata.width * metadata.height > 25000000 ||
            (metadata.pages || 1) > 1
        ) {
            throw new Error("Formato no permitido");
        }

        imagenProcesada = await imagen
            .rotate()
            .resize({
                width: 1600,
                height: 1600,
                fit: "inside",
                withoutEnlargement: true,
            })
            .webp({ quality: 82 })
            .toBuffer();

    } catch {

        throw errorImagen(
            "La imagen es invalida o supera las dimensiones permitidas"
        );

    }

    if (imagenProcesada.length > MAXIMO_BYTES) {
        throw errorImagen("La imagen procesada supera los 5 MB");
    }

    const nombreArchivo = `${randomUUID()}.webp`;

    const { error } = await supabase.storage
        .from("platillos")
        .upload(nombreArchivo, imagenProcesada, {
            contentType: "image/webp",
            cacheControl: "3600",
            upsert: false,
        });

    if (error) {

        console.error(
            "Error al almacenar imagen:",
            error.name
        );

        throw errorImagen(
            "No fue posible almacenar la fotografia",
            503
        );
    }

    const { data } = supabase.storage
        .from("platillos")
        .getPublicUrl(nombreArchivo);

    return data.publicUrl;
}

module.exports = {
    subirImagen,
};