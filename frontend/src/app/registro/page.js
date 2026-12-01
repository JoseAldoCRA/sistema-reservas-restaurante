import BarraNavegacion from "@/components/BarraNavegacion";
import FormularioAutenticacion from "@/components/formularios/FormularioAutenticacion";
import { obtenerSesion } from "@/servicios/sesionServidor";
import { redirect } from "next/navigation";

export const metadata = {
    title: "Crear cuenta",
};

export default async function Registro() {

    const usuario = await obtenerSesion();

    // El registro esta destinado a los visitantes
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

                <FormularioAutenticacion registro={true} />

            </main>
        </>
    );
}