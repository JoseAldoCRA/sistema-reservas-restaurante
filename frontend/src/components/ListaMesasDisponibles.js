"use client";

import Link from "next/link";

import {
    Armchair,
    Users,
    CircleCheck,
    ArrowRight,
} from "lucide-react";

import { useSesion } from "./ProveedorSesion";

import {
    rutaConReserva,
} from "../servicios/reservaPendiente";

export default function ListaMesasDisponibles({
    mesas = [],
    consulta = null,
}) {

    const { rol } = useSesion();

    if (mesas.length === 0) {
        return null;
    }

    return (
        <section className="mt-10">

            <div className="mb-6 text-center">

                <h2 className="font-serif text-2xl
                               font-semibold text-[#5C442F]">
                    Mesas disponibles
                </h2>

                <p className="mt-2 text-[#796D5E]">
                    Encuentra la mesa ideal para tu próxima visita.
                </p>

                <p className="mt-2 text-sm text-[#796D5E]">
                    {mesas.length} mesas disponibles
                </p>

            </div>

            <div className="grid gap-5 sm:grid-cols-2
                            lg:grid-cols-4">

                {mesas.map((mesa) => {

                    const reserva = consulta
                        ? {
                            mesa_id: mesa.id,
                            fecha: consulta.fecha,
                            hora_inicio: consulta.hora_inicio,
                            numero_personas: consulta.numero_personas,
                        }
                        : null;

                    return (
                        <article
                            key={mesa.id}
                            className="rounded-xl border
                                       border-[#E1DFDB]
                                       bg-white p-5 shadow-sm"
                        >

                            <div className="mb-4 flex items-center
                                            justify-between">

                                <div className="rounded-xl
                                                bg-[#F9F7F3] p-3
                                                text-[#5C442F]">

                                    <Armchair size={28} />

                                </div>

                                <span className="flex items-center
                                                 gap-1 text-xs
                                                 text-green-700">

                                    <CircleCheck size={15} />
                                    Disponible

                                </span>

                            </div>

                            <h3 className="font-serif text-xl
                                           font-semibold text-[#5C442F]">

                                Mesa {mesa.numero}

                            </h3>

                            <p className="mt-3 flex items-center
                                          gap-2 text-sm text-[#796D5E]">

                                <Users size={18} />

                                Capacidad: {mesa.capacidad} personas

                            </p>

                            {rol !== "administrador" && reserva && (

                                <Link
                                    prefetch={false}
                                    href={rutaConReserva(
                                        "/confirmar-reserva",
                                        reserva
                                    )}
                                    className="mt-5 flex w-full
                                               items-center justify-center
                                               gap-2 rounded-lg
                                               bg-[#5C442F] px-4 py-3
                                               text-sm font-medium
                                               text-white
                                               hover:bg-[#634C37]"
                                >

                                    Reservar mesa

                                    <ArrowRight size={17} />

                                </Link>

                            )}

                        </article>
                    );
                })}

            </div>

        </section>
    );
}