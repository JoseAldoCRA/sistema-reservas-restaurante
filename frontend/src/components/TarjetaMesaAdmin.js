"use client";

import {
    Users,
    Pencil,
    Eye,
    EyeOff,
    Trash2,
} from "lucide-react";

const estiloBoton =
    "inline-flex items-center justify-center gap-2 " +
    "rounded-lg border border-[#E1DFDB] px-3 py-2 " +
    "text-sm text-[#5C442F] hover:bg-[#F9F7F3] " +
    "disabled:opacity-50";

// Representacion visual de la mesa
function DibujoMesa({ numero, capacidad, activa }) {
    const posiciones = [
        [14, 44],
        [128, 44],
        [69, 6],
        [69, 82],
        [43, 6],
        [43, 82],
        [95, 6],
        [95, 82],
    ];

    const cantidad = Math.min(capacidad, 8);

    return (
        <svg
            viewBox="0 0 160 110"
            className={`mx-auto h-28 w-40 ${
                activa ? "" : "opacity-40"
            }`}
            aria-hidden="true"
        >
            {posiciones.slice(0, cantidad).map(([x, y], i) => (
                <rect
                    key={i}
                    x={x}
                    y={y}
                    width={18}
                    height={22}
                    rx={5}
                    fill="#796D5E"
                />
            ))}

            <rect
                x={40}
                y={33}
                width={80}
                height={44}
                rx={9}
                fill="#C4AC90"
                stroke="#5C442F"
                strokeWidth={2}
            />

            <text
                x={80}
                y={55}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={17}
                fontWeight={600}
                fill="#5C442F"
            >
                {numero}
            </text>
        </svg>
    );
}

export default function TarjetaMesaAdmin({
    mesa,
    bloqueado,
    onEditar,
    onCambiarEstado,
    onEliminar,
}) {
    return (
        <article className="flex flex-col overflow-hidden
                            rounded-2xl border border-[#E1DFDB]
                            bg-white shadow-sm">

            <div className="bg-[#F9F7F3] p-5">
                <DibujoMesa
                    numero={mesa.numero}
                    capacidad={mesa.capacidad}
                    activa={mesa.activa}
                />
            </div>

            <div className="flex flex-1 flex-col p-5">

                <div className="flex flex-wrap items-center
                                justify-between gap-2">

                    <h2 className="font-serif text-xl font-semibold
                                   text-[#5C442F]">
                        Mesa {mesa.numero}
                    </h2>

                    <span className={`rounded-full px-3 py-1
                                     text-xs ${
                        mesa.activa
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                    }`}>
                        {mesa.activa ? "Activa" : "Inactiva"}
                    </span>

                </div>

                <div className="mb-5 mt-4 flex items-center gap-2
                                text-sm text-[#796D5E]">
                    <Users size={19} />
                    Capacidad: {mesa.capacidad} personas
                </div>

                <div className="mt-auto flex flex-wrap gap-2
                                border-t border-[#E1DFDB] pt-4">

                    <button
                        type="button"
                        disabled={bloqueado}
                        onClick={() => onEditar(mesa)}
                        className={estiloBoton}
                    >
                        <Pencil size={15} />
                        Editar
                    </button>

                    <button
                        type="button"
                        disabled={bloqueado}
                        onClick={() => onCambiarEstado(mesa)}
                        className={estiloBoton}
                    >
                        {mesa.activa
                            ? <EyeOff size={15} />
                            : <Eye size={15} />}

                        {mesa.activa
                            ? "Desactivar"
                            : "Activar"}
                    </button>

                    <button
                        type="button"
                        disabled={bloqueado || !mesa.activa}
                        onClick={() => onEliminar(mesa)}
                        className="inline-flex items-center gap-2
                                   rounded-lg border border-red-200
                                   px-3 py-2 text-sm text-red-700
                                   hover:bg-red-50 disabled:opacity-50"
                    >
                        <Trash2 size={15} />
                        Eliminar
                    </button>

                </div>
            </div>
        </article>
    );
}