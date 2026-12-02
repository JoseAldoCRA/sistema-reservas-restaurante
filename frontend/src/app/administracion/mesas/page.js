import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import BarraNavegacion from "@/components/BarraNavegacion";
import GestionMesas from "@/components/GestionMesas";

import {
    obtenerSesion,
    solicitarAPIProtegida,
} from "@/servicios/sesionServidor";

export const metadata = {
    title: "Gestión de mesas",
};

export default async function AdministrarMesas() {

    let usuario;
    let mesas = [];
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

    // Consultar los p
    if (!error) {

        try {

            const resultado = await solicitarAPIProtegida(
                "/mesas"
            );

            estadoConsulta = resultado.estado;

            if (
                !resultado.correcto ||
                !Array.isArray(resultado.contenido.datos)
            ) {
                throw new Error();
            }

            mesas = resultado.contenido.datos;

        } catch {

            error = "No fue posible consultar las mesas.";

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
                            Gestión de mesas
                        </h1>

                        <p className="mt-2 text-[#796D5E]">
                            Administra las mesas del restaurante,
                            su capacidad y su estado operativo.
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

                        <GestionMesas mesasIniciales={mesas} />

                    )}

                </div>

            </main>
        </>
    );
}