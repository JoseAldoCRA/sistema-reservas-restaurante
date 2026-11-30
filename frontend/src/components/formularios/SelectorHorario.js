
"use client";

import {
    Listbox,
    ListboxButton,
    ListboxOptions,
    ListboxOption,
} from "@headlessui/react";

import { Clock, ChevronDown, Check } from "lucide-react";

import CampoFormulario from "./CampoFormulario";

import {
    horarios,
    horarioTranscurrido,
} from "../../validaciones/validacionesDisponibilidad";

export default function SelectorHorario({
    fecha,
    hora,
    error,
    alCambiar,
}) {
    return (
        <CampoFormulario
            id="horario"
            etiqueta="Horario"
            error={error}
        >
            <Listbox value={hora} onChange={alCambiar}>
                {({ open }) => (
                    <>
                        <ListboxButton
                            id="horario"
                            type="button"
                            aria-invalid={Boolean(error)}
                            aria-describedby={
                                error ? "error-horario" : undefined
                            }
                            className="flex h-9 w-full items-center gap-3 rounded text-left text-sm text-foreground outline-none"
                        >
                            <Clock
                                size={21}
                                strokeWidth={1.5}
                                className="shrink-0 text-primary"
                                aria-hidden="true"
                            />

                            <span className="flex-1">
                                {hora || "Seleccionar hora"}
                            </span>

                            <ChevronDown
                                size={18}
                                className={`shrink-0 text-primary transition-transform ${
                                    open ? "rotate-180" : ""
                                }`}
                                aria-hidden="true"
                            />
                        </ListboxButton>

                        <ListboxOptions
                            anchor={{
                                to: "bottom start",
                                gap: 12,
                                padding: 12,
                            }}
                            className="selector-horarios z-50 max-h-[240px] w-[var(--button-width)] overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-xl outline-none"
                        >
                            {horarios.map((horario) => (
                                <ListboxOption
                                    key={horario}
                                    value={horario}
                                    disabled={horarioTranscurrido(
                                        fecha,
                                        horario
                                    )}
                                    className="group flex cursor-pointer
                                        items-center justify-between
                                        rounded-lg px-4 py-2.5
                                        text-sm text-primary
                                        transition-colors
                                        data-focus:bg-background
                                        data-selected:bg-primary
                                        data-selected:text-white
                                        data-selected:data-focus:bg-secondary
                                        data-disabled:cursor-not-allowed
                                        data-disabled:opacity-30"
                                >
                                    <span>{horario}</span>

                                    <Check
                                        size={17}
                                        strokeWidth={2}
                                        className="invisible group-data-selected:visible"
                                        aria-hidden="true"
                                    />
                                </ListboxOption>
                            ))}
                        </ListboxOptions>
                    </>
                )}
            </Listbox>
        </CampoFormulario>
    );
}
