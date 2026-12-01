import { redirect } from "next/navigation";
import Link from "next/link";

import BarraNavegacion from "@/components/BarraNavegacion";

import FormularioConfirmacionReserva
    from "@/components/formularios/FormularioConfirmacionReserva";

import {
    obtenerSesion,
} from "@/servicios/sesionServidor";

import {
    obtenerDatosReserva,
    rutaConReserva,
} from "@/servicios/reservaPendiente";

import { consultarAPI } from "@/servicios/api";

export const metadata = {
    title: "Confirmar reservación",
};

export default async function ConfirmarReserva({
    searchParams,
}) {

    const parametros = await searchParams;

    const reserva = obtenerDatosReserva(parametros);

    // Verificar los datos de la reserva
    if (!reserva) {
        redirect("/disponibilidad");
    }

    const usuario = await obtenerSesion();

    // Solicitar autenticacion a visitantes
    if (!usuario) {

        redirect(
            rutaConReserva("/iniciar-sesion", reserva)
        );

    }

    // Impedir reservaciones administrativas
    if (usuario.rol !== "cliente") {
        redirect("/administracion");
    }

    const consulta = new URLSearchParams({
        fecha: reserva.fecha,
        hora_inicio: reserva.hora_inicio,
        numero_personas: reserva.numero_personas,
    });

    const rutaDisponibilidad =
        `/disponibilidad?${consulta.toString()}`;

    let mesa = null;
    let mensaje = "";

    try {

        // Consultar nuevamente las mesas disponibles
        const resultado = await consultarAPI(
            `/disponibilidad?${consulta.toString()}`
        );

        if (!Array.isArray(resultado.datos)) {
            throw new Error("Respuesta invalida");
        }

        mesa = resultado.datos.find(
            (elemento) => elemento.id === reserva.mesa_id
        );

        if (!mesa) {

            mensaje =
                "La mesa seleccionada ya no está disponible. " +
                "Selecciona otra mesa para continuar.";

        }

    } catch {

        mensaje =
            "No fue posible verificar la disponibilidad. " +
            "Regresa a la consulta e intenta nuevamente.";

    }

    return (
        <>
            <BarraNavegacion />

            <main className="min-h-[80vh] bg-[#F9F7F3]
                             px-5 py-12">

                <div className="mx-auto max-w-xl">

                    {mesa ? (

                        <FormularioConfirmacionReserva
                            reserva={reserva}
                            mesa={mesa}
                            rutaDisponibilidad={rutaDisponibilidad}
                        />

                    ) : (

                        <section className="rounded-xl border
                                            border-[#E1DFDB]
                                            bg-white p-8">

                            <h1 className="font-serif text-2xl
                                           font-semibold text-[#5C442F]">

                                Disponibilidad de la mesa

                            </h1>

                            <p role="alert"
                               className="mt-4 text-[#796D5E]">

                                {mensaje}

                            </p>

                            <Link
                                prefetch={false}
                                href={rutaDisponibilidad}
                                className="mt-6 inline-block rounded-lg
                                           bg-[#5C442F] px-5 py-3
                                           text-white"
                            >

                                Regresar a disponibilidad

                            </Link>

                        </section>

                    )}

                </div>

            </main>
        </>
    );
}