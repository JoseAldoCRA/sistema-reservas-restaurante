import { Lora, Lato } from "next/font/google";
import "react-day-picker/style.css";
import "./globals.css";

import ProveedorSesion from "../components/ProveedorSesion";
import { obtenerSesion } from "../servicios/sesionServidor";

// Configuracion de la tipografia Lora
const lora = Lora({
    subsets: ["latin"],
    variable: "--font-lora",
    display: "swap",
});

// Configuracion de la tipografia Lato
const lato = Lato({
    subsets: ["latin"],
    weight: ["300", "400", "700", "900"],
    variable: "--font-lato",
    display: "swap",
});

// Metadatos del sistema
export const metadata = {
    title: "Restaurante | Sistema de Reservas",
    description:
        "Consulta nuestro menú, verifica la disponibilidad de mesas y reserva tu próxima experiencia.",
};

// Estructura principal del sistema
export default async function RootLayout({ children }) {

    let rolInicial = null;
    let errorInicial = false;

    // Verificar la sesion desde el servidor
    try {
        const usuario = await obtenerSesion();

        rolInicial = usuario?.rol ?? null;

    } catch {
        errorInicial = true;
    }

    return (
        <html lang="es" data-scroll-behavior="smooth">

            <body className={`${lora.variable} ${lato.variable} antialiased`}>

                <ProveedorSesion
                    rolInicial={rolInicial}
                    errorInicial={errorInicial}
                >
                    {children}
                </ProveedorSesion>

            </body>

        </html>
    );
}