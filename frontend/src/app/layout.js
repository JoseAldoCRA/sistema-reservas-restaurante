
import { Lora, Lato } from "next/font/google";
import "react-day-picker/style.css";
import "./globals.css";

const lora = Lora({
    subsets: ["latin"],
    variable: "--font-lora",
    display: "swap",
});

const lato = Lato({
    subsets: ["latin"],
    weight: ["300", "400", "700", "900"],
    variable: "--font-lato",
    display: "swap",
});

export const metadata = {
    title: "Restaurante | Sistema de Reservas",
    description:
        "Consulta nuestro menú, verifica la disponibilidad de mesas y reserva tu próxima experiencia.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="es">
            <body className={`${lora.variable} ${lato.variable}`}>
                {children}
            </body>
        </html>
    );
}
