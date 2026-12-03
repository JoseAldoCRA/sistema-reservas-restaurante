"use client";

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef,
    useCallback,
} from "react";

import { usePathname } from "next/navigation";

const ContextoSesion = createContext(null);

// Intervalo minimo entre verificaciones exitosas
// del estado visual de la sesion
const INTERVALO_VERIFICACION = 10000;

export default function ProveedorSesion({
    children,
    rolInicial = null,
    errorInicial = false,
}) {
    const [rol, setRol] = useState(rolInicial);
    const [errorSesion, setErrorSesion] = useState(errorInicial);

    const ruta = usePathname();

    const ultimaRuta = useRef(ruta);
    const ultimaVerificacion = useRef(0);
    const solicitudActiva = useRef(null);

    // Actualizar el estado visual de la sesion
    const actualizarSesion = useCallback(async () => {

        // Evitar solicitudes simultaneas
        if (solicitudActiva.current) {
            return;
        }

        // Evitar verificaciones demasiado frecuentes
        if (
            Date.now() - ultimaVerificacion.current <
            INTERVALO_VERIFICACION
        ) {
            return;
        }

        const solicitud = new AbortController();

        solicitudActiva.current = solicitud;

        try {

            const respuesta = await fetch(
                "/api/auth/perfil",
                {
                    cache: "no-store",
                    signal: solicitud.signal,
                }
            );

            if (solicitud.signal.aborted) return;

            // Sesion inexistente, expirada o no autorizada
            if ([401, 403].includes(respuesta.status)) {

                setRol(null);
                setErrorSesion(false);

                ultimaVerificacion.current = Date.now();

                return;
            }

            if (!respuesta.ok) {
                throw new Error();
            }

            const resultado = await respuesta.json();

            if (solicitud.signal.aborted) return;

            const rolUsuario = resultado.datos?.rol;

            if (
                !["cliente", "administrador"].includes(rolUsuario)
            ) {
                throw new Error();
            }

            setRol(rolUsuario);
            setErrorSesion(false);

            ultimaVerificacion.current = Date.now();

        } catch {

            if (!solicitud.signal.aborted) {
                setErrorSesion(true);
            }

        } finally {

            if (solicitudActiva.current === solicitud) {
                solicitudActiva.current = null;
            }

        }

    }, []);

    // Verificar al cambiar de pagina
    useEffect(() => {

        if (ultimaRuta.current !== ruta) {

            ultimaRuta.current = ruta;

            actualizarSesion();
        }

    }, [ruta, actualizarSesion]);

    // Verificar al recuperar el foco de la ventana
    useEffect(() => {

        window.addEventListener(
            "focus",
            actualizarSesion
        );

        return () => {

            window.removeEventListener(
                "focus",
                actualizarSesion
            );

            solicitudActiva.current?.abort();
            solicitudActiva.current = null;

        };

    }, [actualizarSesion]);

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