
"use client";

import { DayPicker } from "react-day-picker";
import { es } from "react-day-picker/locale";

import {
    Popover,
    PopoverButton,
    PopoverPanel,
} from "@headlessui/react";

import { CalendarDays, ChevronDown } from "lucide-react";

import CampoFormulario from "./CampoFormulario";

import {
    obtenerFechaActual,
} from "../../validaciones/validacionesDisponibilidad";

export default function SelectorFecha({
    fecha,
    error,
    alCambiar,
}) {
    const hoy = obtenerFechaActual();

    return (
        <CampoFormulario id="fecha" etiqueta="Fecha" error={error}>
            <Popover>
                {({ open }) => (
                    <>
                        <PopoverButton
                            id="fecha"
                            type="button"
                            aria-invalid={Boolean(error)}
                            aria-describedby={
                                error ? "error-fecha" : undefined
                            }
                            className="flex h-9 w-full items-center gap-3 rounded text-left text-sm text-foreground outline-none"
                        >
                            <CalendarDays
                                size={21}
                                strokeWidth={1.5}
                                className="shrink-0 text-primary"
                                aria-hidden="true"
                            />

                            <span className="flex-1">
                                {fecha
                                    ? fecha.toLocaleDateString("es-MX", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                    })
                                    : "Seleccionar fecha"}
                            </span>

                            <ChevronDown
                                size={18}
                                className={`shrink-0 text-primary transition-transform ${
                                    open ? "rotate-180" : ""
                                }`}
                                aria-hidden="true"
                            />
                        </PopoverButton>

                        <PopoverPanel
                            anchor={{
                                to: "bottom start",
                                gap: 12,
                                padding: 12,
                            }}
                            className="z-50 max-w-[calc(100vw-24px)] rounded-2xl border border-border bg-surface p-4 shadow-xl"
                        >
                            {({ close }) => (
                                <>
                                    <DayPicker
                                        mode="single"
                                        locale={es}
                                        selected={fecha}
                                        defaultMonth={fecha || hoy}
                                        startMonth={hoy}
                                        disabled={{ before: hoy }}
                                        required
                                        autoFocus
                                        className="calendario-reservas"
                                        onSelect={(nuevaFecha) => {
                                            if (!nuevaFecha) return;

                                            alCambiar(nuevaFecha);
                                            close();
                                        }}
                                    />

                                    <div className="mt-3 border-t border-border pt-3">
                                        <p className="text-center text-xs text-muted">
                                            Selecciona la fecha de tu visita.
                                        </p>
                                    </div>
                                </>
                            )}
                        </PopoverPanel>
                    </>
                )}
            </Popover>
        </CampoFormulario>
    );
}
