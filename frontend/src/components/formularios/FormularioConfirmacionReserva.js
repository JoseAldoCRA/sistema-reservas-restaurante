"use client";

import { useState, useRef } from "react";
import Link from "next/link";

import {
    Armchair,
    CalendarDays,
    Clock,
    Users,
    CircleCheck,
    AlertCircle,
    LoaderCircle,
    ArrowLeft,
} from "lucide-react";

import {
    rutaConReserva,
} from "@/servicios/reservaPendiente";

// Componente para mostrar los datos de la reserva
function DatoReserva({ icono: Icono, titulo, valor }) {

    return (
        <div className="flex items-center gap-4">

            <div className="rounded-xl bg-[#F9F7F3]
                            p-3 text-[#5C442F]">

                <Icono size={23} />

            </div>

            <div>

                <p className="text-sm text-[#796D5E]">
                    {titulo}
                </p>

                <p className="font-semibold text-[#2C241C]">
                    {valor}
                </p>

            </div>

        </div>
    );
}

export default function FormularioConfirmacionReserva({
    reserva,
    mesa,
    rutaDisponibilidad,
}) {

    const [enviando, setEnviando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [resultadoIncierto, setResultadoIncierto] =
        useState(false);

    const [reservaConfirmada, setReservaConfirmada] =
        useState(null);

    const procesando = useRef(false);

    // Formatear la fecha
    const fechaFormateada = new Intl.DateTimeFormat(
        "es-MX",
        {
            dateStyle: "long",
            timeZone: "UTC",
        }
    ).format(
        new Date(`${reserva.fecha}T00:00:00Z`)
    );

    // Calcular el horario para mostrarlo al cliente
    const horaFin = String(
        Number(reserva.hora_inicio.slice(0, 2)) + 1
    ).padStart(2, "0") + ":00";

    // Confirmar la reservacion
    async function confirmarReserva(evento) {

        evento.preventDefault();

        if (
            procesando.current ||
            reservaConfirmada ||
            resultadoIncierto
        ) {
            return;
        }

        procesando.current = true;

        setEnviando(true);
        setMensaje("");

        try {

            const respuesta = await fetch(
                "/api/reservas",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(reserva),
                    cache: "no-store",
                }
            );

            const resultado = await respuesta.json();

            // Recuperar la reserva si expiro la sesion
            if (respuesta.status === 401) {

                window.location.assign(
                    rutaConReserva(
                        "/iniciar-sesion",
                        reserva
                    )
                );

                return;
            }

            // Evitar repetir una operacion de resultado incierto
            if (respuesta.status >= 500) {
                throw new Error("Resultado incierto");
            }

            if (!respuesta.ok) {

                setMensaje(
                    resultado.mensaje ||
                    "No fue posible confirmar la reserva"
                );

                return;
            }

            if (
                respuesta.status !== 201 ||
                !resultado.datos?.id
            ) {
                throw new Error("Respuesta inesperada");
            }

            setReservaConfirmada(resultado.datos);

        } catch {

            setResultadoIncierto(true);

            setMensaje(
                "No fue posible comprobar el resultado. " +
                "La reserva podría haberse registrado. " +
                "Verifica su estado antes de intentarlo nuevamente."
            );

        } finally {

            procesando.current = false;
            setEnviando(false);

        }
    }

    return (
        <section className="rounded-2xl border
                            border-[#E1DFDB] bg-white
                            p-6 shadow-sm sm:p-8">

            <header className="mb-7 text-center">

                {reservaConfirmada && (

                    <CircleCheck
                        size={52}
                        className="mx-auto mb-4 text-green-700"
                    />

                )}

                <h1 className="font-serif text-3xl
                               font-semibold text-[#5C442F]">

                    {reservaConfirmada
                        ? "¡Reserva confirmada!"
                        : "Confirmar reservación"}

                </h1>

                <p className="mt-3 text-sm text-[#796D5E]">

                    {reservaConfirmada
                        ? `Tu número de reserva es #${reservaConfirmada.id}.`
                        : "Revisa los datos antes de confirmar tu reservación."}

                </p>

            </header>

            <div className="space-y-5 border-y
                            border-[#E1DFDB] py-6">

                <DatoReserva
                    icono={Armchair}
                    titulo="Mesa seleccionada"
                    valor={`Mesa ${mesa.numero}`}
                />

                <DatoReserva
                    icono={CalendarDays}
                    titulo="Fecha"
                    valor={fechaFormateada}
                />

                <DatoReserva
                    icono={Clock}
                    titulo="Horario"
                    valor={`${reserva.hora_inicio} - ${horaFin}`}
                />

                <DatoReserva
                    icono={Users}
                    titulo="Número de personas"
                    valor={`${reserva.numero_personas} personas`}
                />

            </div>

            {reservaConfirmada ? (

                <div className="mt-6 space-y-4">

                    <p role="status"
                        className="rounded-lg bg-green-50
                                  p-4 text-sm text-green-800">

                        Tu reservación fue registrada correctamente.
                        Te esperamos en el restaurante.

                    </p>

                    <Link
                        href="/mis-reservas"
                        className="block rounded-lg bg-[#5C442F]
                        px-5 py-3 text-center
                        font-medium text-white
                        hover:bg-[#634C37]"
                    >
                        Ver mis reservas
                    </Link>

                </div>

            ) : (

                <form
                    onSubmit={confirmarReserva}
                    className="mt-6 space-y-4"
                >

                    {mensaje && (

                        <div
                            role="alert"
                            className="flex items-start gap-2
                                       rounded-lg bg-red-50
                                       p-4 text-sm text-red-700"
                        >

                            <AlertCircle
                                size={19}
                                className="shrink-0"
                            />

                            {mensaje}

                        </div>

                    )}

                    <button
                        type="submit"
                        disabled={enviando || resultadoIncierto}
                        className="flex w-full items-center
                                   justify-center gap-2
                                   rounded-lg bg-[#5C442F]
                                   px-5 py-3 font-medium
                                   text-white hover:bg-[#634C37]
                                   disabled:opacity-50"
                    >

                        {enviando && (

                            <LoaderCircle
                                size={19}
                                className="animate-spin"
                            />

                        )}

                        {enviando
                            ? "Confirmando reservación..."
                            : "Confirmar reservación"}

                    </button>

                    {!enviando && !resultadoIncierto && (

                        <Link
                            prefetch={false}
                            href={rutaDisponibilidad}
                            className="flex items-center
                                       justify-center gap-2
                                       text-sm text-[#5C442F]
                                       hover:underline"
                        >

                            <ArrowLeft size={17} />

                            Regresar a disponibilidad

                        </Link>

                    )}

                    {resultadoIncierto && (

                        <Link
                            href="/mis-reservas"
                            className="block text-center text-sm
                          text-[#5C442F] hover:underline"
                        >
                            Consultar mis reservas
                        </Link>

                    )}

                </form>

            )}

        </section>
    );
}