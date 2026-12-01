import { NextResponse } from "next/server";

import {
    COOKIE_SESION,
    solicitarAutenticacion,
} from "@/servicios/sesionServidor";

export const runtime = "nodejs";

// Generar respuestas sin almacenamiento en cache
function responder(contenido, estado = 200) {
    return NextResponse.json(contenido, {
        status: estado,
        headers: {
            "Cache-Control": "no-store",
        },
    });
}

// Configuracion de seguridad de la cookie
function opcionesCookie() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    };
}

// Eliminar la cookie de sesion
function eliminarCookie(respuesta) {
    respuesta.cookies.set(COOKIE_SESION, "", {
        ...opcionesCookie(),
        maxAge: 0,
    });

    return respuesta;
}

// Manejar errores del backend
function responderError(resultado) {
    const estado = resultado.estado;

    const mensaje = estado >= 500
        ? "Servicio temporalmente no disponible"
        : resultado.contenido.mensaje ||
          "No fue posible completar la operacion";

    return responder({ mensaje }, estado);
}

// Registro, inicio y cierre de sesion
export async function POST(solicitud, { params }) {

    const { accion } = await params;

    // Verificar el origen de la solicitud
    if (
        !process.env.FRONTEND_ORIGIN ||
        solicitud.headers.get("origin") !==
            process.env.FRONTEND_ORIGIN
    ) {
        return responder({
            mensaje: "Origen de solicitud no autorizado",
        }, 403);
    }

    try {

        // Cerrar sesion
        if (accion === "logout") {

            const token = solicitud.cookies
                .get(COOKIE_SESION)?.value;

            if (!token) {
                return eliminarCookie(
                    responder({
                        mensaje: "Sesion cerrada",
                    })
                );
            }

            const resultado =
                await solicitarAutenticacion("logout", {
                    metodo: "POST",
                    token,
                });

            if (
                !resultado.correcto &&
                ![401, 403].includes(resultado.estado)
            ) {
                return responderError(resultado);
            }

            return eliminarCookie(
                responder({
                    mensaje: "Sesion cerrada correctamente",
                })
            );
        }

        // Validar las acciones permitidas
        if (!["registro", "login"].includes(accion)) {
            return responder({
                mensaje: "Ruta no encontrada",
            }, 404);
        }

        // Obtener los datos enviados
        let datos;

        try {
            datos = await solicitud.json();
        } catch {
            return responder({
                mensaje: "Datos invalidos",
            }, 400);
        }

        // Enviar solicitud al backend
        const resultado =
            await solicitarAutenticacion(accion, {
                metodo: "POST",
                datos,
            });

        if (!resultado.correcto) {
            return responderError(resultado);
        }

        // Responder al registro
        if (accion === "registro") {
            return responder(resultado.contenido, 201);
        }

        // Obtener los datos del inicio de sesion
        const { token, usuario } =
            resultado.contenido.datos;

        // Obtener el tiempo de expiracion del JWT
        const contenidoToken = JSON.parse(
            Buffer.from(
                token.split(".")[1],
                "base64url"
            ).toString("utf8")
        );

        const ttl = contenidoToken.exp -
            Math.floor(Date.now() / 1000);

        if (!Number.isSafeInteger(ttl) || ttl <= 0) {
            return responder({
                mensaje: "Sesion invalida",
            }, 503);
        }

        // Devolver los datos publicos del usuario
        const respuesta = responder({
            mensaje: "Sesion iniciada correctamente",
            datos: usuario,
        });

        // Guardar el JWT en una cookie protegida
        respuesta.cookies.set(COOKIE_SESION, token, {
            ...opcionesCookie(),
            maxAge: ttl,
        });

        return respuesta;

    } catch {
        return responder({
            mensaje: "Servicio temporalmente no disponible",
        }, 503);
    }
}

// Consultar el perfil del usuario autenticado
export async function GET(solicitud, { params }) {

    const { accion } = await params;

    if (accion !== "perfil") {
        return responder({
            mensaje: "Ruta no encontrada",
        }, 404);
    }

    // Recuperar el JWT de la cookie
    const token = solicitud.cookies
        .get(COOKIE_SESION)?.value;

    if (!token) {
        return responder({
            mensaje: "No hay una sesion activa",
        }, 401);
    }

    try {

        const resultado =
            await solicitarAutenticacion("perfil", {
                token,
            });

        // Eliminar cookies de sesiones invalidas
        if ([401, 403].includes(resultado.estado)) {
            return eliminarCookie(
                responderError(resultado)
            );
        }

        if (!resultado.correcto) {
            return responderError(resultado);
        }

        return responder(resultado.contenido);

    } catch {
        return responder({
            mensaje: "Servicio temporalmente no disponible",
        }, 503);
    }
}