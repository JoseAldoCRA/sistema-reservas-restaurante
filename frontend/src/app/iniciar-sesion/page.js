import BarraNavegacion from "@/components/BarraNavegacion";
import FormularioAutenticacion from "@/components/formularios/FormularioAutenticacion";

import { obtenerSesion } from "@/servicios/sesionServidor";

import {
    obtenerDatosReserva,
    rutaConReserva,
} from "@/servicios/reservaPendiente";

import { redirect } from "next/navigation";

export const metadata = {
    title: "Iniciar sesión",
};

export default async function IniciarSesion({ searchParams }) {

    const parametros = await searchParams;

    const reserva = obtenerDatosReserva(parametros);

    const usuario = await obtenerSesion();

    // Redireccionar usuarios con sesion activa
    if (usuario) {

        if (usuario.rol === "administrador") {
            redirect("/administracion");
        }

        if (reserva) {
            redirect(
                rutaConReserva("/confirmar-reserva", reserva)
            );
        }

        redirect("/cliente");
    }

    return (
        <>
            <BarraNavegacion />

            <main className="min-h-[80vh] bg-[#F9F7F3]
                             px-5 py-12 lg:py-16">

                {parametros.registro === "correcto" && (
                    <div
                        role="status"
                        className="mx-auto mb-5 max-w-md rounded-lg
                                   bg-green-50 p-4 text-sm text-green-800"
                    >
                        Tu cuenta fue registrada correctamente.
                        Ya puedes iniciar sesión.
                    </div>
                )}

                {reserva && (
                    <div
                        role="status"
                        className="mx-auto mb-5 max-w-md rounded-lg
                                   border border-[#E1DFDB] bg-white
                                   p-4 text-sm text-[#5C442F]"
                    >
                        Inicia sesión para continuar con tu reservación.
                        Conservaremos los datos que seleccionaste.
                    </div>
                )}

                <FormularioAutenticacion reserva={reserva} />

            </main>
        </>
    );
}