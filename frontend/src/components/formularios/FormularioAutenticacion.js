"use client";

import { useState } from "react";
import Link from "next/link";
import { rutaConReserva } from "@/servicios/reservaPendiente";

import {
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";

export default function FormularioAutenticacion({
    registro = false,
    reserva = null,
}) {
    const [nombre, setNombre] = useState("");
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [confirmacion, setConfirmacion] = useState("");

    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [enviando, setEnviando] = useState(false);

    // Procesar el formulario
    async function manejarEnvio(evento) {
        evento.preventDefault();

        if (enviando) return;

        setMensaje("");

        // Validar la longitud de la contraseña
        if (registro && Array.from(password).length < 12) {
            setMensaje(
                "La contraseña debe tener al menos 12 caracteres."
            );
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            setMensaje(
                "La contraseña supera la longitud permitida."
            );
            return;
        }

        // Verificar la confirmacion
        if (registro && password !== confirmacion) {
            setMensaje("Las contraseñas no coinciden.");
            return;
        }

        setEnviando(true);

        try {
            const datos = registro
                ? { nombre, correo, password }
                : { correo, password };

            const accion = registro ? "registro" : "login";

            const respuesta = await fetch(
                `/api/auth/${accion}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(datos),
                    cache: "no-store",
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                setMensaje(
                    resultado.mensaje ||
                    "No fue posible completar la operación."
                );
                return;
            }

            // Redireccion despues del registro
            // Redireccion despues del registro
            if (registro) {

                window.location.assign(
                    rutaConReserva(
                        "/iniciar-sesion",
                        reserva,
                        true
                    )
                );

                return;
            }

            // Redireccion segun el rol del usuario
            if (resultado.datos.rol === "administrador") {

                window.location.assign("/administracion");

            } else if (resultado.datos.rol === "cliente") {

                const destino = reserva
                    ? rutaConReserva("/confirmar-reserva", reserva)
                    : "/cliente";

                window.location.assign(destino);

            } else {

                setMensaje("El rol del usuario no es válido");

            }

        } catch {
            setMensaje(
                "No fue posible comunicarse con el servidor."
            );
        } finally {
            setEnviando(false);
        }
    }

    const estiloCampo =
        "w-full rounded-lg border border-[#E1DFDB] " +
        "bg-white px-4 py-3 pl-11 text-[#2C241C] " +
        "outline-none focus:border-[#5C442F] " +
        "focus:ring-2 focus:ring-[#5C442F]/15";

    return (
        <div className="mx-auto w-full max-w-md rounded-2xl
                        border border-[#E1DFDB] bg-white
                        p-6 shadow-sm sm:p-8">

            <header className="mb-8 text-center">

                <h1 className="text-3xl font-semibold
                               text-[#5C442F]">
                    {registro
                        ? "Crea tu cuenta"
                        : "Bienvenido de nuevo"}
                </h1>

                <p className="mt-3 text-sm text-[#796D5E]">
                    {registro
                        ? "Regístrate y reserva tu próxima experiencia."
                        : "Inicia sesión para gestionar tus reservaciones."}
                </p>

            </header>

            <form
                onSubmit={manejarEnvio}
                className="space-y-5"
            >

                <fieldset
                    disabled={enviando}
                    className="space-y-5"
                >

                    {/* Nombre del usuario */}
                    {registro && (
                        <div>
                            <label
                                htmlFor="nombre"
                                className="mb-2 block text-sm font-medium"
                            >
                                Nombre completo
                            </label>

                            <div className="relative">
                                <UserRound
                                    size={19}
                                    className="absolute left-4 top-3.5
                                               text-[#796D5E]"
                                />

                                <input
                                    id="nombre"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    maxLength={100}
                                    value={nombre}
                                    onChange={(e) =>
                                        setNombre(e.target.value)
                                    }
                                    className={estiloCampo}
                                    placeholder="Nombre y apellidos"
                                />
                            </div>
                        </div>
                    )}

                    {/* Correo electronico */}
                    <div>
                        <label
                            htmlFor="correo"
                            className="mb-2 block text-sm font-medium"
                        >
                            Correo electrónico
                        </label>

                        <div className="relative">
                            <Mail
                                size={19}
                                className="absolute left-4 top-3.5
                                           text-[#796D5E]"
                            />

                            <input
                                id="correo"
                                type="email"
                                autoComplete="email"
                                required
                                maxLength={255}
                                value={correo}
                                onChange={(e) =>
                                    setCorreo(e.target.value)
                                }
                                className={estiloCampo}
                                placeholder="Tu correo electrónico"
                            />
                        </div>
                    </div>

                    {/* Contraseña */}
                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium"
                        >
                            Contraseña
                        </label>

                        <div className="relative">
                            <LockKeyhole
                                size={19}
                                className="absolute left-4 top-3.5
                                           text-[#796D5E]"
                            />

                            <input
                                id="password"
                                type={mostrarPassword
                                    ? "text"
                                    : "password"}
                                autoComplete={registro
                                    ? "new-password"
                                    : "current-password"}
                                required
                                minLength={registro ? 12 : undefined}
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                className={`${estiloCampo} pr-12`}
                                placeholder="Tu contraseña"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setMostrarPassword(
                                        !mostrarPassword
                                    )
                                }
                                aria-label={mostrarPassword
                                    ? "Ocultar contraseña"
                                    : "Mostrar contraseña"}
                                className="absolute right-4 top-3.5
                                           text-[#796D5E]"
                            >
                                {mostrarPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}
                            </button>
                        </div>

                        {registro && (
                            <p className="mt-2 text-xs
                                          text-[#796D5E]">
                                Utiliza al menos 12 caracteres.
                            </p>
                        )}
                    </div>

                    {/* Confirmacion de contraseña */}
                    {registro && (
                        <div>
                            <label
                                htmlFor="confirmacion"
                                className="mb-2 block text-sm font-medium"
                            >
                                Confirmar contraseña
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={19}
                                    className="absolute left-4 top-3.5
                                               text-[#796D5E]"
                                />

                                <input
                                    id="confirmacion"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    value={confirmacion}
                                    onChange={(e) =>
                                        setConfirmacion(e.target.value)
                                    }
                                    className={estiloCampo}
                                    placeholder="Repite tu contraseña"
                                />
                            </div>
                        </div>
                    )}

                </fieldset>

                {/* Mensajes de error */}
                {mensaje && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg
                                   bg-red-50 p-3 text-sm text-red-700"
                    >
                        <AlertCircle
                            size={18}
                            className="shrink-0"
                        />

                        {mensaje}
                    </div>
                )}

                {/* Boton principal */}
                <button
                    type="submit"
                    disabled={enviando}
                    className="flex w-full items-center justify-center
                               gap-2 rounded-lg bg-[#5C442F] px-5 py-3
                               font-medium text-white transition-colors
                               hover:bg-[#634C37] disabled:opacity-60"
                >
                    {enviando && (
                        <LoaderCircle
                            size={18}
                            className="animate-spin"
                        />
                    )}

                    {enviando
                        ? "Procesando..."
                        : registro
                            ? "Crear cuenta"
                            : "Iniciar sesión"}
                </button>

            </form>

            {/* Navegacion entre registro e inicio de sesion */}
            <div className="mt-6 text-center text-sm
                            text-[#796D5E]">

                {registro
                    ? "¿Ya tienes una cuenta? "
                    : "¿Todavía no tienes una cuenta? "}

                <Link
                    href={rutaConReserva(
                        registro ? "/iniciar-sesion" : "/registro",
                        reserva
                    )}
                    className="font-semibold text-[#5C442F]
                               hover:underline"
                >
                    {registro
                        ? "Inicia sesión"
                        : "Regístrate"}
                </Link>

            </div>

        </div>
    );
}