import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import BarraNavegacion from "@/components/BarraNavegacion";
import GestionMenus from "@/components/GestionMenus";

import {
    obtenerSesion,
    solicitarAPIProtegida,
} from "@/servicios/sesionServidor";

export const metadata = {
    title: "Gestión de menús",
};

export default async function AdministrarMenus() {

    let usuario;
    let menus = [];
    let error = "";
    let estadoConsulta = 200;

    // Verificar la sesion
    try {

        usuario = await obtenerSesion();

    } catch {

        error = "No fue posible verificar tu sesión.";

    }

    if (!error && !usuario) {
        redirect("/iniciar-sesion");
    }

    if (!error && usuario.rol !== "administrador") {
        redirect("/cliente");
    }

    // Consultar los platillos
    if (!error) {

        try {

            const resultado = await solicitarAPIProtegida(
                "/menus/admin"
            );

            estadoConsulta = resultado.estado;

            if (
                !resultado.correcto ||
                !Array.isArray(resultado.contenido.datos)
            ) {
                throw new Error();
            }

            menus = resultado.contenido.datos;

        } catch {

            error = "No fue posible consultar los platillos.";

        }
    }

    if (estadoConsulta === 401) {
        redirect("/iniciar-sesion");
    }

    return (
        <>
            <BarraNavegacion />

            <main className="min-h-[80vh] bg-[#F9F7F3]
                             px-5 py-10 lg:px-8">

                <div className="mx-auto max-w-7xl">

                    <Link
                        href="/administracion"
                        className="mb-6 inline-flex items-center
                                   gap-2 text-sm text-[#5C442F]
                                   hover:underline"
                    >
                        <ArrowLeft size={17} />
                        Regresar al panel administrativo
                    </Link>

                    <header className="mb-8">

                        <h1 className="font-serif text-3xl
                                       font-semibold text-[#5C442F]">
                            Gestión de menús
                        </h1>

                        <p className="mt-2 text-[#796D5E]">
                            Administra los platillos del restaurante,
                            sus precios y disponibilidad.
                        </p>

                    </header>

                    {error ? (

                        <div
                            role="alert"
                            className="rounded-lg bg-red-50 p-5
                                       text-sm text-red-700"
                        >
                            {error}
                        </div>

                    ) : (

                        <GestionMenus menusIniciales={menus} />

                    )}

                </div>

            </main>
        </>
    );
}