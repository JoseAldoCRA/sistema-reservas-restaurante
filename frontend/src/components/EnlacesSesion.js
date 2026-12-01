"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import {
    LogOut,
    UserRound,
    LayoutDashboard,
} from "lucide-react";

export default function EnlacesSesion() {

    const ruta = usePathname();

    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [cerrando, setCerrando] = useState(false);
    const [mensaje, setMensaje] = useState("");

    // Consultar la sesion del usuario
    useEffect(() => {

        const controlador = new AbortController();

        async function consultarSesion() {

            try {

                const respuesta = await fetch(
                    "/api/auth/perfil",
                    {
                        cache: "no-store",
                        signal: controlador.signal,
                    }
                );

                if (controlador.signal.aborted) return;

                if ([401, 403].includes(respuesta.status)) {
                    setUsuario(null);
                    setMensaje("");
                    return;
                }

                if (!respuesta.ok) {
                    throw new Error();
                }

                const resultado = await respuesta.json();

                if (controlador.signal.aborted) return;

                setUsuario(resultado.datos);
                setMensaje("");

            } catch {

                if (!controlador.signal.aborted) {
                    setUsuario(null);
                    setMensaje("Sesión no disponible");
                }

            } finally {

                if (!controlador.signal.aborted) {
                    setCargando(false);
                }

            }
        }

        consultarSesion();

        return () => controlador.abort();

    }, [ruta]);

    // Cerrar la sesion del usuario
    async function cerrarSesion() {

        if (cerrando) return;

        setCerrando(true);
        setMensaje("");

        try {

            const respuesta = await fetch(
                "/api/auth/logout",
                {
                    method: "POST",
                    cache: "no-store",
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    resultado.mensaje ||
                    "No fue posible cerrar sesión"
                );
            }

            window.location.assign("/");

        } catch (error) {

            setMensaje(
                error.message ||
                "No fue posible cerrar sesión"
            );

        } finally {

            setCerrando(false);

        }
    }

    // Estado de carga
    if (cargando) {
        return (
            <span className="text-sm text-[#796D5E]">
                Cargando...
            </span>
        );
    }

    // Error al consultar la sesion
    if (!usuario && mensaje) {
        return (
            <span
                role="status"
                className="text-sm text-red-700"
            >
                {mensaje}
            </span>
        );
    }

    // Navegacion para visitantes
    if (!usuario) {
        return (
            <div className="flex flex-wrap items-center gap-3">

                <Link
                    href="/registro"
                    className="text-sm font-medium
                               text-[#5C442F] hover:underline"
                >
                    Registrarse
                </Link>

                <Link
                    href="/iniciar-sesion"
                    className="rounded-lg bg-[#5C442F]
                               px-4 py-2 text-sm font-medium
                               text-white hover:bg-[#634C37]"
                >
                    Iniciar sesión
                </Link>

            </div>
        );
    }

    // Identificar el rol del usuario
    const administrador =
        usuario.rol === "administrador";

    // Navegacion para usuarios autenticados
    return (
        <div className="flex flex-wrap items-center gap-4">

            <Link
                href={administrador
                    ? "/administracion"
                    : "/cliente"}
                className="flex items-center gap-2
                           text-sm font-medium text-[#5C442F]
                           hover:underline"
            >
                <LayoutDashboard size={18} />

                {administrador
                    ? "Administración"
                    : "Mi cuenta"}
            </Link>

            <Link
                href="/mi-perfil"
                className="flex items-center gap-2
                           text-sm text-[#5C442F]
                           hover:underline"
            >
                <UserRound size={18} />
                Mi perfil
            </Link>

            <button
                type="button"
                disabled={cerrando}
                onClick={cerrarSesion}
                className="flex items-center gap-2
                           rounded-lg border border-[#5C442F]
                           px-3 py-2 text-sm text-[#5C442F]
                           hover:bg-[#F9F7F3]
                           disabled:opacity-50"
            >
                <LogOut size={17} />

                {cerrando
                    ? "Cerrando..."
                    : "Cerrar sesión"}
            </button>

            {mensaje && (
                <span
                    role="alert"
                    className="text-xs text-red-700"
                >
                    {mensaje}
                </span>
            )}

        </div>
    );
}