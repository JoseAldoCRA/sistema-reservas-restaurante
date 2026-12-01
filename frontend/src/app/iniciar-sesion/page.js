import BarraNavegacion from "@/components/BarraNavegacion";
import FormularioAutenticacion from "@/components/formularios/FormularioAutenticacion";
import { obtenerSesion } from "@/servicios/sesionServidor";
import { redirect } from "next/navigation";

export const metadata = {
    title: "Iniciar sesión",
};

export default async function IniciarSesion({ searchParams }) {

    const parametros = await searchParams;

    const usuario = await obtenerSesion();

    // Evitar iniciar sesion cuando ya existe una sesion activa
    if (usuario) {
        redirect(
            usuario.rol === "administrador"
                ? "/administracion"
                : "/cliente"
        );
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

                <FormularioAutenticacion />

            </main>
        </>
    );
}