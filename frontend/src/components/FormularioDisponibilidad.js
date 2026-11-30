
"use client";

import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { es } from "react-day-picker/locale";

import {
    Popover,
    PopoverButton,
    PopoverPanel,
    Listbox,
    ListboxButton,
    ListboxOptions,
    ListboxOption,
} from "@headlessui/react";

import {
    CalendarDays,
    Clock,
    Users,
    ChevronDown,
    CircleAlert,
    Check,
    Minus,
    Plus,
    Info,
} from "lucide-react";

/* =====================================
   HORARIO DE ATENCIÓN
===================================== */

// Horario provisional del restaurante
const horaApertura = 12;
const horaCierre = 22;

const horarios = Array.from(
    { length: horaCierre - horaApertura },
    (_, indice) =>
        `${String(horaApertura + indice).padStart(2, "0")}:00`
);

/* =====================================
   FUNCIONES AUXILIARES
===================================== */

// Convertir la fecha al formato de la API
function formatearFecha(fecha) {
    const anio = fecha.getFullYear();

    const mes = String(
        fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        fecha.getDate()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

// Comprobar si un horario ya transcurrió
function horarioTranscurrido(fecha, hora) {
    if (!fecha || !hora) return false;

    const fechaHora = new Date(
        `${formatearFecha(fecha)}T${hora}:00`
    );

    return fechaHora <= new Date();
}

// Estilos reutilizables de los campos
function estiloCampo(error) {
    return `
        rounded-xl border bg-surface p-4
        transition-colors duration-200
        focus-within:ring-2
        ${
            error
                ? "border-error focus-within:ring-red-100"
                : "border-border focus-within:border-primary focus-within:ring-primary/10"
        }
    `;
}

// Mensajes personalizados de error
function MensajeError({ id, mensaje }) {
    if (!mensaje) return null;

    return (
        <div
            id={id}
            role="alert"
            className="mt-2 flex items-start gap-2 px-1 text-sm text-error"
        >
            <CircleAlert
                size={16}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
            />

            <span>{mensaje}</span>
        </div>
    );
}

/* =====================================
   FORMULARIO DE DISPONIBILIDAD
===================================== */

export default function FormularioDisponibilidad() {
    const [fecha, setFecha] = useState(undefined);
    const [hora, setHora] = useState("");
    const [personas, setPersonas] = useState("4");

    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState("");

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    /* Limpiar errores */

    function limpiarErrores(...campos) {
        setErrores((anteriores) => {
            const nuevosErrores = {
                ...anteriores,
            };

            campos.forEach((campo) => {
                delete nuevosErrores[campo];
            });

            return nuevosErrores;
        });

        setMensaje("");
    }

    /* Cambiar número de personas */

    function cambiarPersonas(cambio) {
        const cantidad = Number(personas);

        const cantidadActual =
            Number.isSafeInteger(cantidad) &&
            cantidad >= 1
                ? cantidad
                : 1;

        const nuevaCantidad = Math.min(
            Number.MAX_SAFE_INTEGER,
            Math.max(1, cantidadActual + cambio)
        );

        setPersonas(String(nuevaCantidad));
        limpiarErrores("personas");
    }

    /* Validaciones del formulario */

    function validarFormulario() {
        const nuevosErrores = {};
        const cantidad = Number(personas);

        const fechaActual = new Date();
        fechaActual.setHours(0, 0, 0, 0);

        // Validar fecha
        if (!fecha) {
            nuevosErrores.fecha =
                "Selecciona una fecha.";
        } else if (fecha < fechaActual) {
            nuevosErrores.fecha =
                "No puedes seleccionar una fecha pasada.";
        }

        // Validar horario
        if (!hora) {
            nuevosErrores.hora =
                "Selecciona un horario.";
        } else if (!horarios.includes(hora)) {
            nuevosErrores.hora =
                "Selecciona un horario de atención válido.";
        } else if (
            !nuevosErrores.fecha &&
            horarioTranscurrido(fecha, hora)
        ) {
            nuevosErrores.hora =
                "Selecciona un horario que no haya transcurrido.";
        }

        // Validar número de personas
        if (
            !personas ||
            !Number.isSafeInteger(cantidad) ||
            cantidad < 1
        ) {
            nuevosErrores.personas =
                "Ingresa una cantidad entera mayor o igual a 1.";
        }

        setErrores(nuevosErrores);

        return Object.keys(nuevosErrores).length === 0;
    }

    /* Consultar disponibilidad */

    function consultarDisponibilidad(evento) {
        evento.preventDefault();
        setMensaje("");

        if (!validarFormulario()) return;

        const datos = {
            fecha: formatearFecha(fecha),
            hora_inicio: hora,
            numero_personas: Number(personas),
        };

        // Conexión con la API pendiente
        console.log(
            "Consulta de disponibilidad:",
            datos
        );

        setMensaje(
            "La conexión con el servicio de disponibilidad está pendiente."
        );
    }

    return (
        <form
            noValidate
            onSubmit={consultarDisponibilidad}
            className="mt-8 text-left"
        >
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">

                {/* =========================
                    CAMPO DE FECHA
                ========================= */}

                <div>
                    <div className={estiloCampo(errores.fecha)}>

                        <label
                            htmlFor="fecha"
                            className="mb-3 block text-sm font-bold text-primary"
                        >
                            Fecha
                        </label>

                        <Popover>
                            {({ open }) => (
                                <>
                                    <PopoverButton
                                        id="fecha"
                                        type="button"
                                        aria-invalid={Boolean(errores.fecha)}
                                        aria-describedby={
                                            errores.fecha
                                                ? "error-fecha"
                                                : undefined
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
                                                ? fecha.toLocaleDateString(
                                                    "es-MX",
                                                    {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                    }
                                                )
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

                                                        setFecha(nuevaFecha);
                                                        setHora("");

                                                        limpiarErrores(
                                                            "fecha",
                                                            "hora"
                                                        );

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
                    </div>

                    <MensajeError
                        id="error-fecha"
                        mensaje={errores.fecha}
                    />
                </div>

                {/* =========================
                    CAMPO DE HORARIO
                ========================= */}

                <div>
                    <div className={estiloCampo(errores.hora)}>

                        <label
                            htmlFor="horario"
                            className="mb-3 block text-sm font-bold text-primary"
                        >
                            Horario
                        </label>

                        <Listbox
                            value={hora}
                            onChange={(nuevaHora) => {
                                setHora(nuevaHora);
                                limpiarErrores("hora");
                            }}
                        >
                            {({ open }) => (
                                <>
                                    <ListboxButton
                                        id="horario"
                                        type="button"
                                        aria-invalid={Boolean(errores.hora)}
                                        aria-describedby={
                                            errores.hora
                                                ? "error-hora"
                                                : undefined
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
                                                className="
                                                    group flex cursor-pointer
                                                    items-center justify-between
                                                    rounded-lg px-4 py-2.5
                                                    text-sm text-primary
                                                    transition-colors
                                                    data-focus:bg-background
                                                    data-selected:bg-primary
                                                    data-selected:text-white
                                                    data-selected:data-focus:bg-secondary
                                                    data-disabled:cursor-not-allowed
                                                    data-disabled:opacity-30
                                                "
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
                    </div>

                    <MensajeError
                        id="error-hora"
                        mensaje={errores.hora}
                    />
                </div>

                {/* =========================
                    CAMPO DE PERSONAS
                ========================= */}

                <div>
                    <div className={estiloCampo(errores.personas)}>

                        <label
                            htmlFor="personas"
                            className="mb-3 block text-sm font-bold text-primary"
                        >
                            Personas
                        </label>

                        <div className="flex h-9 items-center justify-between gap-3">

                            <Users
                                size={21}
                                strokeWidth={1.5}
                                className="shrink-0 text-primary"
                                aria-hidden="true"
                            />

                            <div className="flex items-center gap-2">

                                {/* Disminuir personas */}

                                <button
                                    type="button"
                                    aria-label="Disminuir número de personas"
                                    disabled={Number(personas) <= 1}
                                    onClick={() => cambiarPersonas(-1)}
                                    className="
                                        flex size-9 items-center
                                        justify-center rounded-lg
                                        border border-border
                                        text-primary
                                        hover:border-primary
                                        hover:bg-background
                                        disabled:cursor-not-allowed
                                        disabled:opacity-30
                                        focus-visible:outline-2
                                        focus-visible:outline-primary
                                    "
                                >
                                    <Minus
                                        size={18}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />
                                </button>

                                {/* Cantidad seleccionada */}

                                <input
                                    id="personas"
                                    name="numero_personas"
                                    type="number"
                                    min="1"
                                    step="1"
                                    required
                                    value={personas}
                                    aria-invalid={Boolean(errores.personas)}
                                    aria-describedby={
                                        errores.personas
                                            ? "error-personas"
                                            : undefined
                                    }
                                    onChange={(evento) => {
                                        setPersonas(
                                            evento.target.value
                                        );

                                        limpiarErrores("personas");
                                    }}
                                    className="
                                        cantidad-personas
                                        h-9 w-12 rounded
                                        bg-transparent text-center
                                        font-bold text-foreground
                                        outline-none
                                        focus-visible:ring-2
                                        focus-visible:ring-primary
                                    "
                                />

                                {/* Aumentar personas */}

                                <button
                                    type="button"
                                    aria-label="Aumentar número de personas"
                                    disabled={
                                        Number(personas) >= Number.MAX_SAFE_INTEGER
                                    }
                                    onClick={() => cambiarPersonas(1)}
                                    className="
                                        flex size-9 items-center
                                        justify-center rounded-lg
                                        border border-border
                                        text-primary
                                        hover:border-primary
                                        hover:bg-background
                                        disabled:opacity-30
                                        focus-visible:outline-2
                                        focus-visible:outline-primary
                                    "
                                >
                                    <Plus
                                        size={18}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />
                                </button>

                            </div>
                        </div>
                    </div>

                    <MensajeError
                        id="error-personas"
                        mensaje={errores.personas}
                    />
                </div>
            </div>

            {/* =========================
                BOTÓN DE CONSULTA
            ========================= */}

            <button
                type="submit"
                className="
                    mt-5 w-full rounded-xl
                    bg-primary px-6 py-4
                    font-bold text-white
                    transition-all duration-200
                    hover:bg-secondary
                    hover:shadow-md
                    active:scale-[0.99]
                    focus-visible:outline-2
                    focus-visible:outline-offset-4
                    focus-visible:outline-primary
                "
            >
                Consultar disponibilidad
            </button>

            {/* =========================
                MENSAJE INFORMATIVO
            ========================= */}

            {mensaje && (
                <div
                    role="status"
                    className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-surface p-4"
                >
                    <Info
                        size={22}
                        strokeWidth={1.7}
                        className="shrink-0 text-primary"
                        aria-hidden="true"
                    />

                    <div>
                        <p className="font-bold text-primary">
                            Datos correctos
                        </p>

                        <p className="mt-1 text-sm text-muted">
                            {mensaje}
                        </p>
                    </div>
                </div>
            )}
        </form>
    );
}
