"use client";

import Link from "next/link";
import { Utensils } from "lucide-react";
import EnlacesSesion from "@/components/EnlacesSesion";
import { useSesion } from "./ProveedorSesion";

export default function BarraNavegacion() {

    const { rol } = useSesion();

    const administrador = rol === "administrador";

    return (
        <header className="w-full border-b border-border bg-background">

            <nav
                aria-label="Navegación principal"
                className="mx-auto flex max-w-7xl flex-wrap
                           items-center justify-between gap-4
                           px-5 py-4 lg:px-8"
            >

                {/* Identidad del restaurante */}
                <Link
                    href="/"
                    className="flex items-center gap-3 text-primary"
                >

                    <Utensils
                        size={26}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />

                    <span className="font-serif text-xl
                                     font-semibold sm:text-2xl">

                        Restaurante

                    </span>

                </Link>

                {/* Opciones de navegacion */}
                <div className="flex flex-wrap items-center
                                gap-5 sm:gap-7">

                    <Link
                        href="/"
                        className="text-sm font-medium
                                   text-primary hover:text-muted"
                    >

                        Inicio

                    </Link>

                    <Link
                        href="/menu"
                        className="text-sm font-medium
                                   text-primary hover:text-muted"
                    >

                        Menú

                    </Link>

                    {/* Reservar solo para visitantes y clientes */}
                    {!administrador && (

                        <Link
                            href="/disponibilidad"
                            className="text-sm font-medium
                                       text-primary hover:text-muted"
                        >

                            Reservar

                        </Link>

                    )}

                    {/* Opciones de la cuenta */}
                    <EnlacesSesion />

                </div>

            </nav>

        </header>
    );
}