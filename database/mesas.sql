BEGIN;

CREATE OR REPLACE FUNCTION public.modificar_mesa_segura(
    p_id INTEGER,
    p_numero INTEGER,
    p_capacidad INTEGER,
    p_activa BOOLEAN
)
RETURNS SETOF public.mesas
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_mesa public.mesas%ROWTYPE;
    v_numero INTEGER;
    v_capacidad INTEGER;
    v_activa BOOLEAN;
    v_ahora TIMESTAMP;
BEGIN

    IF p_id IS NULL OR p_id <= 0 THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT400',
            MESSAGE = 'Identificador de mesa invalido';
    END IF;

    -- Bloquear la mesa durante la modificacion
    SELECT m.*
    INTO v_mesa
    FROM public.mesas AS m
    WHERE m.id = p_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT404',
            MESSAGE = 'La mesa no existe';
    END IF;

    -- Conservar los atributos que no se modifican
    v_numero := COALESCE(p_numero, v_mesa.numero);
    v_capacidad := COALESCE(p_capacidad, v_mesa.capacidad);
    v_activa := COALESCE(p_activa, v_mesa.activa);

    IF v_numero <= 0 OR v_capacidad <= 0 THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT400',
            MESSAGE = 'El numero y la capacidad deben ser positivos';
    END IF;

    v_ahora := clock_timestamp()
        AT TIME ZONE 'America/Mexico_City';

    -- Proteger las reservaciones pendientes o en curso
    IF v_activa = FALSE AND EXISTS (
        SELECT 1
        FROM public.reservas AS r
        WHERE r.mesa_id = p_id
          AND r.estado = 'confirmada'
          AND (r.fecha + r.hora_fin) > v_ahora
    ) THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT409',
            MESSAGE = 'La mesa tiene reservaciones confirmadas pendientes o en curso';
    END IF;

    -- Evitar que la nueva capacidad afecte reservaciones
    IF EXISTS (
        SELECT 1
        FROM public.reservas AS r
        WHERE r.mesa_id = p_id
          AND r.estado = 'confirmada'
          AND (r.fecha + r.hora_fin) > v_ahora
          AND r.numero_personas > v_capacidad
    ) THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT409',
            MESSAGE = 'La capacidad es insuficiente para las reservaciones existentes';
    END IF;

    -- Actualizar y devolver la mesa
    RETURN QUERY
    UPDATE public.mesas AS m
    SET numero = v_numero,
        capacidad = v_capacidad,
        activa = v_activa
    WHERE m.id = p_id
    RETURNING m.*;

END;
$$;

-- Impedir la ejecucion desde clientes no autorizados
REVOKE ALL ON FUNCTION public.modificar_mesa_segura(
    INTEGER, INTEGER, INTEGER, BOOLEAN
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.modificar_mesa_segura(
    INTEGER, INTEGER, INTEGER, BOOLEAN
) TO service_role;

COMMIT;