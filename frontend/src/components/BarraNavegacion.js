
import Link from "next/link";
import { Utensils } from "lucide-react";

export default function BarraNavegacion() {
  return (
    <header className="w-full border-b border-border bg-background">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8"
      >
        {/* Identidad del restaurante */}
        <Link
          href="/"
          className="flex items-center gap-3 text-primary"
        >
          <Utensils
            size={26}
            strokeWidth={1.7}
            aria-hidden="true"
          />

          <span className="font-serif text-xl font-semibold sm:text-2xl">
            Restaurante
          </span>
        </Link>

        {/* Opciones de navegación */}
        <div className="flex flex-wrap items-center gap-5 sm:gap-7">
          <Link
            href="/"
            className="text-sm font-medium text-primary hover:text-muted"
          >
            Inicio
          </Link>

          <Link
            href="/menu"
            className="text-sm font-medium text-primary hover:text-muted"
          >
            Menú
          </Link>

          <Link
            href="/disponibilidad"
            className="text-sm font-medium text-primary hover:text-muted"
          >
            Reservar
          </Link>

          <Link
            href="/iniciar-sesion"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-secondary"
          >
            Iniciar sesión
          </Link>
        </div>
      </nav>
    </header>
  );
}
