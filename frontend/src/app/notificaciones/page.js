import { redirect } from "next/navigation";
import Link from "next/link";

import {
    ArrowLeft,
    Bell,
    CircleCheck,
    CalendarDays,
    AlertCircle,
} from "lucide-react";

import BarraNavegacion from "@/components/BarraNavegacion";

import {
    obtenerSesion,
    solicitarAPIProtegida,
} from "@/servicios/sesionServidor";

export const metadata = {
    title: "Notificaciones",
};

// Formatear la fecha de envio
function formatearFecha(fecha) {

    return new Intl.DateTimeFormat("es-MX", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "America/Mexico_City",
    }).format(new Date(fecha));
}

export default async function Notificaciones() {

    let usuario;
    let notificaciones = [];
    let mensaje = "";
    let estadoConsulta = 200;

    // Verificar la sesion
    try {

        usuario = await obtenerSesion();

    } catch {

        mensaje = "No fue posible verificar tu sesión.";

    }

    // Impedir acceso a visitantes
    if (!mensaje && !usuario) {
        redirect("/iniciar-sesion");
    }

    // Impedir acceso al administrador
    if (!mensaje && usuario.rol !== "cliente") {
        redirect("/administracion");
    }

    // Consultar notificaciones propias
    if (!mensaje) {

        try {

            const resultado =
                await solicitarAPIProtegida(
                    "/notificaciones"
                );

            estadoConsulta = resultado.estado;

            if (
                !resultado.correcto ||
                !Array.isArray(resultado.contenido.datos)
            ) {
                throw new Error("Consulta no disponible");
            }

            notificaciones = resultado.contenido.datos;

        } catch {

            mensaje =
                "No fue posible consultar tus notificaciones. " +
                "Intenta nuevamente en unos momentos.";

        }
    }

    if (estadoConsulta === 401) {
        redirect("/iniciar-sesion");
    }

    return (
        <>
            <BarraNavegacion />

            <main className="min-h-[80vh] bg-[#F9F7F3]
                             px-5 py-10 lg:px-8">

                <div className="mx-auto max-w-5xl">

                    <Link
                        href="/cliente"
                        className="mb-6 inline-flex
                                   items-center gap-2 text-sm
                                   text-[#5C442F] hover:underline"
                    >

                        <ArrowLeft size={17} />

                        Regresar a mi cuenta

                    </Link>

                    <header className="mb-8">

                        <h1 className="font-serif text-3xl
                                       font-semibold text-[#5C442F]">

                            Notificaciones

                        </h1>

                        <p className="mt-2 text-[#796D5E]">

                            Consulta las confirmaciones
                            de tus reservaciones.

                        </p>

                    </header>

                    {mensaje ? (

                        <div
                            role="alert"
                            className="flex items-center gap-3
                                       rounded-lg bg-red-50 p-5
                                       text-sm text-red-700"
                        >

                            <AlertCircle size={20} />

                            {mensaje}

                        </div>

                    ) : notificaciones.length === 0 ? (

                        <section className="rounded-2xl border
                                            border-[#E1DFDB]
                                            bg-white p-10 text-center">

                            <Bell
                                size={45}
                                className="mx-auto mb-4
                                           text-[#796D5E]"
                            />

                            <h2 className="font-serif text-xl
                                           font-semibold
                                           text-[#5C442F]">

                                No tienes notificaciones

                            </h2>

                            <p className="mt-3 text-sm
                                          text-[#796D5E]">

                                Las confirmaciones de tus
                                reservaciones aparecerán aquí.

                            </p>

                        </section>

                    ) : (

                        <section className="space-y-4">

                            <p className="text-sm text-[#796D5E]">

                                {notificaciones.length} {
                                    notificaciones.length === 1
                                        ? "notificación"
                                        : "notificaciones"
                                }

                            </p>

                            {notificaciones.map((notificacion) => (

                                <article
                                    key={notificacion.id}
                                    className="flex items-start gap-4
                                               rounded-2xl border
                                               border-[#E1DFDB]
                                               bg-white p-5 shadow-sm
                                               sm:p-6"
                                >

                                    <div className="shrink-0 rounded-xl
                                                    bg-green-50 p-3
                                                    text-green-700">

                                        <CircleCheck size={25} />

                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <h2 className="font-serif
                                                       text-lg font-semibold
                                                       text-[#5C442F]">

                                            Confirmación de reserva

                                        </h2>

                                        <p className="mt-2 text-sm
                                                      leading-relaxed
                                                      text-[#796D5E]">

                                            {notificacion.mensaje}

                                        </p>

                                        <p className="mt-3 text-sm
                                                      font-medium
                                                      text-[#5C442F]">

                                            Reserva #{notificacion.reserva_id}

                                        </p>

                                        {notificacion.estado_reserva ===
                                            "cancelada" && (

                                            <p className="mt-2 text-xs
                                                          text-red-700">

                                                Esta reserva fue
                                                cancelada posteriormente.

                                            </p>

                                        )}

                                        {notificacion.estado_reserva ===
                                            "finalizada" && (

                                            <p className="mt-2 text-xs
                                                          text-[#796D5E]">

                                                Esta reserva ha finalizado.

                                            </p>

                                        )}

                                        <div className="mt-4 flex
                                                        items-center gap-2
                                                        text-xs
                                                        text-[#796D5E]">

                                            <CalendarDays size={15} />

                                            {formatearFecha(
                                                notificacion.fecha_envio ||
                                                notificacion.fecha_creacion
                                            )}

                                        </div>

                                    </div>

                                </article>

                            ))}

                        </section>

                    )}

                </div>

            </main>
        </>
    );
}