import Link from "next/link";
import { redirect } from "next/navigation";

import {
    ArrowLeft,
    AlertCircle,
} from "lucide-react";

import BarraNavegacion from "@/components/BarraNavegacion";
import GestionReservas from "@/components/GestionReservas";

import {
    obtenerSesion,
    solicitarAPIProtegida,
} from "@/servicios/sesionServidor";

export const metadata = {
    title: "Gestión de reservas",
    description: "Consulta administrativa de reservaciones.",
};

// Pantalla administrativa de reservas
export default async function PaginaReservas() {

    let usuario;
    let reservas = [];
    let error = "";

    // Verificar la sesion
    try {
        usuario = await obtenerSesion();
    } catch {
        error = "No fue posible verificar tu sesión.";
    }

    if (!error) {

        // Impedir el acceso a visitantes
        if (!usuario) {
            redirect("/iniciar-sesion");
        }

        // Impedir el acceso a clientes
        if (usuario.rol !== "administrador") {
            redirect("/cliente");
        }

        let resultado;

        // Consultar las reservas desde el backend
        try {
            resultado = await solicitarAPIProtegida(
                "/reservas"
            );
        } catch {
            error = "No fue posible consultar las reservaciones.";
        }

        if (resultado) {

            if (resultado.estado === 401) {
                redirect("/iniciar-sesion");
            }

            if (resultado.estado === 403) {
                redirect("/cliente");
            }

            if (
                !resultado.correcto ||
                !Array.isArray(resultado.contenido?.datos)
            ) {
                error = "No fue posible obtener las reservaciones.";
            } else {
                reservas = resultado.contenido.datos;
            }

        }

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
                        <ArrowLeft size={18} />
                        Regresar al panel administrativo
                    </Link>

                    <header className="mb-8">

                        <h1 className="text-3xl font-semibold
                                       text-[#5C442F]">
                            Gestión de reservas
                        </h1>

                        <p className="mt-2 text-[#796D5E]">
                            Consulta las reservaciones registradas
                            en el restaurante.
                        </p>

                    </header>

                    {error ? (

                        <div
                            role="alert"
                            className="flex items-start gap-3
                                       rounded-xl border border-red-200
                                       bg-red-50 p-5 text-red-700"
                        >
                            <AlertCircle
                                size={22}
                                className="shrink-0"
                            />

                            <div>
                                <p className="font-medium">
                                    {error}
                                </p>

                                <p className="mt-1 text-sm">
                                    Intenta nuevamente en unos momentos.
                                </p>
                            </div>

                        </div>

                    ) : (

                        <GestionReservas reservas={reservas} />

                    )}

                </div>

            </main>

        </>
    );

}