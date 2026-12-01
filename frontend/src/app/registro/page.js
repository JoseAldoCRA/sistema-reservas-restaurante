import BarraNavegacion from "@/components/BarraNavegacion";
import FormularioAutenticacion from "@/components/formularios/FormularioAutenticacion";

import { obtenerSesion } from "@/servicios/sesionServidor";

import {
    obtenerDatosReserva,
    rutaConReserva,
} from "@/servicios/reservaPendiente";

import { redirect } from "next/navigation";

export const metadata = {
    title: "Crear cuenta",
};

export default async function Registro({ searchParams }) {

    const parametros = await searchParams;

    const reserva = obtenerDatosReserva(parametros);

    const usuario = await obtenerSesion();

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

                {reserva && (
                    <div
                        role="status"
                        className="mx-auto mb-5 max-w-md rounded-lg
                                   border border-[#E1DFDB] bg-white
                                   p-4 text-sm text-[#5C442F]"
                    >
                        Crea tu cuenta para continuar con tu reservación.
                        No perderás los datos seleccionados.
                    </div>
                )}

                <FormularioAutenticacion
                    registro={true}
                    reserva={reserva}
                />

            </main>
        </>
    );
}