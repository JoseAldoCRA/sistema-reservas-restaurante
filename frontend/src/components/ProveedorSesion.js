"use client";

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef,
} from "react";

import { usePathname } from "next/navigation";

const ContextoSesion = createContext(null);

export default function ProveedorSesion({
    children,
    rolInicial = null,
    errorInicial = false,
}) {
    const [rol, setRol] = useState(rolInicial);
    const [errorSesion, setErrorSesion] = useState(errorInicial);

    const ruta = usePathname();
    const ultimaRuta = useRef(ruta);

    useEffect(() => {

        let controlador;

        async function actualizarSesion() {

            controlador?.abort();

            const solicitud = new AbortController();
            controlador = solicitud;

            try {

                const respuesta = await fetch(
                    "/api/auth/perfil",
                    {
                        cache: "no-store",
                        signal: solicitud.signal,
                    }
                );

                if (solicitud.signal.aborted) return;

                if ([401, 403].includes(respuesta.status)) {
                    setRol(null);
                    setErrorSesion(false);
                    return;
                }

                if (!respuesta.ok) {
                    throw new Error();
                }

                const resultado = await respuesta.json();

                if (solicitud.signal.aborted) return;

                const rolUsuario = resultado.datos?.rol;

                if (!["cliente", "administrador"].includes(rolUsuario)) {
                    throw new Error();
                }

                setRol(rolUsuario);
                setErrorSesion(false);

            } catch {

                if (!solicitud.signal.aborted) {
                    setErrorSesion(true);
                }

            }
        }

        // Actualizar al cambiar de pagina
        if (ultimaRuta.current !== ruta) {
            ultimaRuta.current = ruta;
            actualizarSesion();
        }

        // Actualizar al regresar a la ventana
        window.addEventListener("focus", actualizarSesion);

        return () => {
            controlador?.abort();

            window.removeEventListener(
                "focus",
                actualizarSesion
            );
        };

    }, [ruta]);

    return (
        <ContextoSesion.Provider
            value={{ rol, errorSesion }}
        >
            {children}
        </ContextoSesion.Provider>
    );
}

export function useSesion() {

    const contexto = useContext(ContextoSesion);

    if (!contexto) {
        throw new Error(
            "El componente requiere ProveedorSesion"
        );
    }

    return contexto;
}