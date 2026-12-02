import { redirect } from "next/navigation";
import Link from "next/link";

import {
    UserRound,
    ShieldCheck,
    Mail,
    CalendarDays,
    Utensils,
    Armchair,
    ClipboardList,
    Bell,
    ChartNoAxesColumn,
    LayoutDashboard,
} from "lucide-react";

import BarraNavegacion from "@/components/BarraNavegacion";
import { obtenerSesion } from "@/servicios/sesionServidor";

// Componente reutilizable para las opciones del panel
function OpcionPanel({
    icono: Icono,
    titulo,
    descripcion,
    href,
}) {
    const contenido = (
        <>
            <div className="rounded-xl bg-[#F9F7F3]
                            p-3 text-[#5C442F]">
                <Icono size={26} />
            </div>

            <div>
                <h3 className="text-lg font-semibold text-[#5C442F]">
                    {titulo}
                </h3>

                <p className="mt-1 text-sm text-[#796D5E]">
                    {descripcion}
                </p>

                {!href && (
                    <p className="mt-2 text-xs text-[#796D5E]">
                        Próximamente
                    </p>
                )}
            </div>
        </>
    );

    const estilo =
        "flex items-start gap-4 rounded-xl border " +
        "border-[#E1DFDB] bg-white p-6";

    if (!href) {
        return (
            <div className={`${estilo} opacity-70`}>
                {contenido}
            </div>
        );
    }

    return (
        <Link
            href={href}
            className={`${estilo} transition-colors
                        hover:border-[#5C442F]`}
        >
            {contenido}
        </Link>
    );
}

// Pantallas protegidas del sistema
export default async function PantallaCuenta({
    tipo = "perfil",
}) {
    let usuario;

    try {
        usuario = await obtenerSesion();
    } catch {
        return (
            <>
                <BarraNavegacion />

                <main className="mx-auto max-w-7xl px-5 py-16">
                    <p role="alert" className="text-red-700">
                        No fue posible verificar tu sesión.
                        Intenta nuevamente en unos momentos.
                    </p>
                </main>
            </>
        );
    }

    // Impedir el acceso a visitantes
    if (!usuario) {
        redirect("/iniciar-sesion");
    }

    // Verificar los permisos del administrador
    if (
        tipo === "administracion" &&
        usuario.rol !== "administrador"
    ) {
        redirect("/cliente");
    }

    // Verificar los permisos del cliente
    if (
        tipo === "cliente" &&
        usuario.rol !== "cliente"
    ) {
        redirect("/administracion");
    }

    const administrador =
        usuario.rol === "administrador";

    const titulo =
        tipo === "perfil"
            ? "Mi perfil"
            : tipo === "administracion"
                ? "Panel administrativo"
                : "Mi cuenta";

    const opcionesCliente = [
        {
            icono: CalendarDays,
            titulo: "Realizar una reserva",
            descripcion: "Consulta las mesas disponibles.",
            href: "/disponibilidad",
        },
        {
            icono: ClipboardList,
            titulo: "Mis reservas",
            descripcion: "Consulta y administra tus reservaciones.",
            href: "/mis-reservas",
        },
        {
            icono: Bell,
            titulo: "Notificaciones",
            descripcion: "Consulta las confirmaciones de tus reservas.",
            href: "/notificaciones",
        },
        {
            icono: UserRound,
            titulo: "Mi perfil",
            descripcion: "Consulta la información de tu cuenta.",
            href: "/mi-perfil",
        },
    ];

    const opcionesAdministrador = [
        {
            icono: Utensils,
            titulo: "Gestión de menús",
            descripcion: "Administra los platillos del restaurante.",
            href: "/administracion/menus",
        },
        {
            icono: Armchair,
            titulo: "Gestión de mesas",
            descripcion: "Administra las mesas y su disponibilidad.",
            href: "/administracion/mesas",
        },
        {
            icono: ClipboardList,
            titulo: "Gestión de reservas",
            descripcion: "Consulta las reservaciones registradas.",
            href: "/administracion/reservas",
        },
        {
            icono: ChartNoAxesColumn,
            titulo: "Estadísticas",
            descripcion: "Consulta la demanda de las mesas.",
            href: "/administracion/estadisticas",
        },
        {
            icono: UserRound,
            titulo: "Mi perfil",
            descripcion: "Consulta la información de tu cuenta.",
            href: "/mi-perfil",
        },
    ];

    const opciones = administrador
        ? opcionesAdministrador
        : opcionesCliente;

    return (
        <>
            <BarraNavegacion />

            <main className="min-h-[80vh] bg-[#F9F7F3]
                             px-5 py-10 lg:px-8">

                <div className="mx-auto max-w-7xl">

                    <header className="mb-8">
                        <h1 className="text-3xl font-semibold
                                       text-[#5C442F]">
                            {titulo}
                        </h1>

                        <p className="mt-2 text-[#796D5E]">
                            Bienvenido, {usuario.nombre}.
                        </p>
                    </header>

                    {tipo === "perfil" ? (
                        <>
                            <section className="rounded-2xl border
                                                border-[#E1DFDB]
                                                bg-white p-6 sm:p-8">

                                <div className="mb-8 flex items-center gap-4">

                                    <div className="rounded-full
                                                    bg-[#F9F7F3]
                                                    p-5 text-[#5C442F]">

                                        {administrador
                                            ? <ShieldCheck size={32} />
                                            : <UserRound size={32} />}
                                    </div>

                                    <div>
                                        <h2 className="text-xl font-semibold">
                                            {usuario.nombre}
                                        </h2>

                                        <p className="text-sm text-[#796D5E]">
                                            {administrador
                                                ? "Administrador"
                                                : "Cliente"}
                                        </p>
                                    </div>

                                </div>

                                <div className="grid gap-6 sm:grid-cols-2">

                                    <div>
                                        <p className="mb-2 flex items-center
                                                      gap-2 text-sm
                                                      text-[#796D5E]">
                                            <Mail size={17} />
                                            Correo electrónico
                                        </p>

                                        <p className="break-all font-medium">
                                            {usuario.correo}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-sm
                                                      text-[#796D5E]">
                                            Estado de la cuenta
                                        </p>

                                        <p className="font-medium text-green-700">
                                            {usuario.activo
                                                ? "Activa"
                                                : "Desactivada"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-2 flex items-center
                                                      gap-2 text-sm
                                                      text-[#796D5E]">
                                            <CalendarDays size={17} />
                                            Fecha de registro
                                        </p>

                                        <p className="font-medium">
                                            {new Intl.DateTimeFormat(
                                                "es-MX",
                                                {
                                                    dateStyle: "long",
                                                    timeZone: "America/Mexico_City",
                                                }
                                            ).format(
                                                new Date(
                                                    usuario.fecha_registro
                                                )
                                            )}
                                        </p>
                                    </div>

                                </div>

                            </section>

                            <section className="mt-6">
                                <OpcionPanel
                                    icono={LayoutDashboard}
                                    titulo="Regresar al panel"
                                    descripcion="Accede a las opciones de tu cuenta."
                                    href={administrador
                                        ? "/administracion"
                                        : "/cliente"}
                                />
                            </section>
                        </>
                    ) : (
                        <section className="grid gap-5 sm:grid-cols-2
                                            lg:grid-cols-3">

                            {opciones.map((opcion) => (
                                <OpcionPanel
                                    key={opcion.titulo}
                                    {...opcion}
                                />
                            ))}

                        </section>
                    )}

                </div>

            </main>
        </>
    );
}