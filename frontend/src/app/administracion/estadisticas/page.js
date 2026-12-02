import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import BarraNavegacion from "@/components/BarraNavegacion";
import EstadisticasMesas from "@/components/EstadisticasMesas";

import {
    obtenerSesion,
    solicitarAPIProtegida,
} from "@/servicios/sesionServidor";

export const metadata = {
    title: "Estadísticas de demanda",
};

export default async function AdministrarEstadisticas() {

    let usuario;
    let estadisticas = [];
    let error = "";
    let estadoConsulta = 200;

    // Verificar la sesion del usuario
    try {

        usuario = await obtenerSesion();

    } catch {

        error = "No fue posible verificar tu sesión.";

    }

    // Verificar autenticacion
    if (!error && !usuario) {
        redirect("/iniciar-sesion");
    }

    // Verificar permisos administrativos
    if (!error && usuario.rol !== "administrador") {
        redirect("/cliente");
    }

    // Consultar las estadisticas desde el backend
    if (!error) {

        try {

            const resultado = await solicitarAPIProtegida(
                "/estadisticas/mesas"
            );

            estadoConsulta = resultado.estado;

            if (
                !resultado.correcto ||
                !Array.isArray(resultado.contenido)
            ) {
                throw new Error();
            }

            estadisticas = resultado.contenido;

        } catch {

            error = "No fue posible consultar las estadísticas de demanda.";

        }
    }

    // Controlar sesiones invalidas o permisos insuficientes
    if (estadoConsulta === 401) {
        redirect("/iniciar-sesion");
    }

    if (estadoConsulta === 403) {
        redirect("/cliente");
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
                            Estadísticas de demanda
                        </h1>

                        <p className="mt-2 text-[#796D5E]">
                            Consulta la frecuencia de aparición de
                            las mesas en los resultados de
                            disponibilidad.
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

                        <EstadisticasMesas
                            estadisticas={estadisticas}
                        />

                    )}

                </div>

            </main>
        </>
    );
}