
"use client";

import { Users, Minus, Plus } from "lucide-react";

import CampoFormulario from "./CampoFormulario";

export default function SelectorPersonas({
    personas,
    error,
    alCambiar,
}) {
    // Modificar la cantidad de personas
    function cambiarCantidad(cambio) {
        const cantidad = Number(personas);

        const cantidadActual =
            Number.isSafeInteger(cantidad) && cantidad >= 1
                ? cantidad
                : 1;

        const nuevaCantidad = Math.min(
            Number.MAX_SAFE_INTEGER,
            Math.max(1, cantidadActual + cambio)
        );

        alCambiar(String(nuevaCantidad));
    }

    // Estilos compartidos de los botones
    const estiloBoton = `flex size-9 items-center justify-center
        rounded-lg border border-border text-primary
        hover:border-primary hover:bg-background
        disabled:cursor-not-allowed disabled:opacity-30
        focus-visible:outline-2 focus-visible:outline-primary`;

    return (
        <CampoFormulario
            id="personas"
            etiqueta="Personas"
            error={error}
        >
            <div className="flex h-9 items-center justify-between gap-3">
                <Users
                    size={21}
                    strokeWidth={1.5}
                    className="shrink-0 text-primary"
                    aria-hidden="true"
                />

                <div className="flex items-center gap-2">

                    {/* Disminuir cantidad */}
                    <button
                        type="button"
                        aria-label="Disminuir número de personas"
                        disabled={Number(personas) <= 1}
                        onClick={() => cambiarCantidad(-1)}
                        className={estiloBoton}
                    >
                        <Minus size={18} aria-hidden="true" />
                    </button>

                    {/* Cantidad de personas */}
                    <input
                        id="personas"
                        name="numero_personas"
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={personas}
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                            error ? "error-personas" : undefined
                        }
                        onChange={(evento) =>
                            alCambiar(evento.target.value)
                        }
                        className="cantidad-personas h-9 w-12 rounded
                            bg-transparent text-center font-bold
                            text-foreground outline-none
                            focus-visible:ring-2 focus-visible:ring-primary"
                    />

                    {/* Aumentar cantidad */}
                    <button
                        type="button"
                        aria-label="Aumentar número de personas"
                        disabled={
                            Number(personas) >= Number.MAX_SAFE_INTEGER
                        }
                        onClick={() => cambiarCantidad(1)}
                        className={estiloBoton}
                    >
                        <Plus size={18} aria-hidden="true" />
                    </button>

                </div>
            </div>
        </CampoFormulario>
    );
}
