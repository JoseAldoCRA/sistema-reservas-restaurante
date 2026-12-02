"use client";

import { useState } from "react";
import Link from "next/link";

import {
    Menu,
    MenuButton,
    MenuItems,
    MenuItem,
} from "@headlessui/react";

import {
    UserRound,
    ShieldCheck,
    LayoutDashboard,
    ChevronDown,
    LogOut,
    ClipboardList,
    Bell,
    Utensils,
    Armchair,
    ChartNoAxesColumn,
} from "lucide-react";

import { useSesion } from "./ProveedorSesion";

export default function EnlacesSesion() {

    const { rol, errorSesion } = useSesion();

    const [cerrando, setCerrando] = useState(false);
    const [mensaje, setMensaje] = useState("");

    const administrador = rol === "administrador";

    const estiloOpcion =
        "flex w-full items-center gap-3 rounded-lg " +
        "px-3 py-3 text-sm text-[#5C442F] " +
        "data-focus:bg-[#F9F7F3] outline-none";

    // Cerrar sesion mediante el backend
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

            window.location.replace("/");

        } catch (error) {

            setMensaje(
                error.message ||
                "No fue posible cerrar sesión"
            );

        } finally {

            setCerrando(false);

        }
    }

    // Navegacion del visitante
    if (!rol) {
        return (
            <div className="flex flex-col gap-2">

                <Link
                    href="/iniciar-sesion"
                    className="rounded-lg bg-[#5C442F]
                               px-5 py-2.5 text-sm font-medium
                               text-white transition-colors
                               hover:bg-[#634C37]"
                >
                    Iniciar sesión
                </Link>

                {errorSesion && (
                    <span
                        role="status"
                        className="text-xs text-red-700"
                    >
                        No se pudo verificar la sesión.
                    </span>
                )}

            </div>
        );
    }

    // Navegacion de clientes y administradores
    return (
        <div className="relative">

            <Menu>

                <MenuButton
                    className="flex items-center gap-2 rounded-lg
                               border border-[#E1DFDB]
                               bg-white px-4 py-2.5 text-sm
                               font-medium text-[#5C442F]
                               transition-colors
                               hover:bg-[#F9F7F3]"
                >
                    {administrador
                        ? <ShieldCheck size={19} />
                        : <UserRound size={19} />}

                    {cerrando
                        ? "Cerrando sesión..."
                        : administrador
                            ? "Administración"
                            : "Mi cuenta"}

                    <ChevronDown size={16} />

                </MenuButton>

                <MenuItems
                    anchor="bottom end"
                    className="z-50 w-60 rounded-xl border
                               border-[#E1DFDB] bg-white
                               p-2 shadow-lg outline-none
                               [--anchor-gap:10px]"
                >

                    <div className="border-b border-[#E1DFDB]
                                    px-3 py-3">

                        <p className="text-sm font-semibold
                                      text-[#5C442F]">
                            {administrador
                                ? "Cuenta administrativa"
                                : "Cuenta del cliente"}
                        </p>

                        <p className="mt-1 text-xs
                                      text-[#796D5E]">
                            Gestiona tu cuenta
                        </p>

                    </div>

                    <div className="py-2">

                        <MenuItem>
                            <Link
                                href={administrador
                                    ? "/administracion"
                                    : "/cliente"}
                                className={estiloOpcion}
                            >
                                <LayoutDashboard size={18} />

                                {administrador
                                    ? "Panel administrativo"
                                    : "Panel del cliente"}

                            </Link>
                        </MenuItem>

                        {administrador && (

                            <MenuItem>
                                <Link
                                    href="/administracion/menus"
                                    className={estiloOpcion}
                                >
                                    <Utensils size={18} />
                                    Gestión de menús
                                </Link>
                            </MenuItem>

                        )}

                        {!administrador && (

                            <MenuItem>
                                <Link
                                    href="/mis-reservas"
                                    className={estiloOpcion}
                                >
                                    <ClipboardList size={18} />
                                    Mis reservas
                                </Link>
                            </MenuItem>

                        )}

                        {administrador && (
                            <MenuItem>
                                <Link
                                    href="/administracion/mesas"
                                    className={estiloOpcion}
                                >
                                    <Armchair size={18} />
                                    Gestión de mesas
                                </Link>
                            </MenuItem>
                        )}

                        {administrador && (

                            <MenuItem>
                                <Link
                                    href="/administracion/reservas"
                                    className={estiloOpcion}
                                >
                                    <ClipboardList size={18} />
                                    Gestión de reservas
                                </Link>
                            </MenuItem>

                        )}

                        {administrador && (

                            <MenuItem>
                                <Link
                                    href="/administracion/estadisticas"
                                    className={estiloOpcion}
                                >
                                    <ChartNoAxesColumn size={18} />
                                    Estadísticas
                                </Link>
                            </MenuItem>

                        )}

                        {!administrador && (

                            <MenuItem>
                                <Link
                                    href="/notificaciones"
                                    className={estiloOpcion}
                                >
                                    <Bell size={18} />
                                    Notificaciones
                                </Link>
                            </MenuItem>

                        )}

                        <MenuItem>
                            <Link
                                href="/mi-perfil"
                                className={estiloOpcion}
                            >
                                <UserRound size={18} />
                                Mi perfil
                            </Link>
                        </MenuItem>

                    </div>

                    <div className="border-t border-[#E1DFDB]
                                    pt-2">

                        <MenuItem disabled={cerrando}>
                            <button
                                type="button"
                                disabled={cerrando}
                                onClick={cerrarSesion}
                                className={`${estiloOpcion}
                                            text-red-700
                                            disabled:opacity-50`}
                            >
                                <LogOut size={18} />

                                {cerrando
                                    ? "Cerrando..."
                                    : "Cerrar sesión"}

                            </button>
                        </MenuItem>

                    </div>

                </MenuItems>

            </Menu>

            {(mensaje || errorSesion) && (
                <p
                    role="alert"
                    className="mt-2 text-xs text-red-700"
                >
                    {mensaje ||
                        "No se pudo actualizar la sesión."}
                </p>
            )}

        </div>
    );
}