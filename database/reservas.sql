BEGIN;

CREATE OR REPLACE FUNCTION public.crear_reserva_segura(
    p_usuario_id INTEGER,
    p_mesa_id INTEGER,
    p_fecha DATE,
    p_hora_inicio TIME,
    p_numero_personas INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_usuario public.usuarios%ROWTYPE;
    v_mesa public.mesas%ROWTYPE;
    v_reserva public.reservas%ROWTYPE;
    v_hora_fin TIME;
BEGIN

    -- Validar parametros obligatorios
    IF p_usuario_id IS NULL
        OR p_mesa_id IS NULL
        OR p_fecha IS NULL
        OR p_hora_inicio IS NULL
        OR p_numero_personas IS NULL
        OR p_numero_personas <= 0
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT400',
            MESSAGE = 'Datos de reserva invalidos';
    END IF;

    -- Verificar que el usuario sea un cliente activo
    SELECT *
    INTO v_usuario
    FROM public.usuarios
    WHERE id = p_usuario_id
    FOR SHARE;

    IF NOT FOUND
        OR NOT v_usuario.activo
        OR v_usuario.rol <> 'cliente'
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT403',
            MESSAGE = 'El usuario no puede realizar reservas';
    END IF;

    -- Consultar y bloquear temporalmente la fila de la mesa
    SELECT *
    INTO v_mesa
    FROM public.mesas
    WHERE id = p_mesa_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT404',
            MESSAGE = 'La mesa no existe';
    END IF;

    -- Verificar estado y capacidad
    IF NOT v_mesa.activa THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT409',
            MESSAGE = 'La mesa no se encuentra activa';
    END IF;

    IF v_mesa.capacidad < p_numero_personas THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT400',
            MESSAGE = 'La mesa no tiene capacidad suficiente';
    END IF;

    -- Verificar horario del restaurante
    IF p_hora_inicio < TIME '12:00:00'
        OR p_hora_inicio > TIME '21:00:00'
        OR EXTRACT(MINUTE FROM p_hora_inicio) <> 0
        OR EXTRACT(SECOND FROM p_hora_inicio) <> 0
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT400',
            MESSAGE = 'El horario solicitado no es valido';
    END IF;

    -- Impedir reservas en horarios transcurridos
    IF (p_fecha + p_hora_inicio) <=
        timezone('America/Mexico_City', clock_timestamp())
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT400',
            MESSAGE = 'La fecha y el horario ya han transcurrido';
    END IF;

    -- Verificar disponibilidad directamente en PostgreSQL
    IF EXISTS (
        SELECT 1
        FROM public.reservas
        WHERE mesa_id = p_mesa_id
          AND fecha = p_fecha
          AND hora_inicio = p_hora_inicio
          AND estado = 'confirmada'
    ) THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT409',
            MESSAGE = 'La mesa ya no esta disponible';
    END IF;

    -- Calcular la hora de finalizacion
    v_hora_fin := p_hora_inicio + INTERVAL '1 hour';

    -- Registrar la reserva
    INSERT INTO public.reservas (
        usuario_id,
        mesa_id,
        fecha,
        hora_inicio,
        hora_fin,
        numero_personas,
        estado
    )
    VALUES (
        p_usuario_id,
        p_mesa_id,
        p_fecha,
        p_hora_inicio,
        v_hora_fin,
        p_numero_personas,
        'confirmada'
    )
    RETURNING * INTO v_reserva;

    -- Generar la notificacion interna
    INSERT INTO public.notificaciones (
        reserva_id,
        mensaje,
        estado,
        fecha_envio
    )
    VALUES (
        v_reserva.id,
        format(
            'Tu reserva de la mesa %s para el %s a las %s ha sido confirmada.',
            v_mesa.numero,
            p_fecha,
            p_hora_inicio
        ),
        'enviada',
        NOW()
    );

    RETURN to_jsonb(v_reserva);

END;
$$;

-- Impedir la ejecucion directa desde el frontend
REVOKE ALL ON FUNCTION public.crear_reserva_segura(
    INTEGER, INTEGER, DATE, TIME, INTEGER
)
FROM PUBLIC, anon, authenticated;

-- Permitir la ejecucion exclusivamente desde el backend
GRANT EXECUTE ON FUNCTION public.crear_reserva_segura(
    INTEGER, INTEGER, DATE, TIME, INTEGER
)
TO service_role;

COMMIT;

BEGIN;

-- Consultar reservaciones segun el usuario y sus permisos
CREATE OR REPLACE FUNCTION public.consultar_reservas_seguras(
    p_usuario_id INTEGER,
    p_tipo TEXT,
    p_reserva_id INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_usuario public.usuarios%ROWTYPE;
    v_ahora TIMESTAMP;
    v_resultado JSONB;
BEGIN

    SELECT *
    INTO v_usuario
    FROM public.usuarios
    WHERE id = p_usuario_id
    FOR SHARE;

    IF NOT FOUND OR NOT v_usuario.activo THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT403',
            MESSAGE = 'Usuario no autorizado';
    END IF;

    IF p_tipo IS NULL
        OR p_tipo NOT IN ('propias', 'todas', 'detalle')
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT400',
            MESSAGE = 'Tipo de consulta invalido';
    END IF;

    IF (p_tipo = 'propias' AND v_usuario.rol <> 'cliente')
        OR (p_tipo = 'todas' AND v_usuario.rol <> 'administrador')
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT403',
            MESSAGE = 'Permisos insuficientes';
    END IF;

    IF p_tipo = 'detalle'
        AND (p_reserva_id IS NULL OR p_reserva_id <= 0)
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT400',
            MESSAGE = 'Identificador de reserva invalido';
    END IF;

    v_ahora := timezone(
        'America/Mexico_City',
        clock_timestamp()
    );

    -- Actualizar reservas cuyo horario ya termino
    UPDATE public.reservas
    SET estado = 'finalizada'
    WHERE estado = 'confirmada'
      AND fecha + hora_fin <= v_ahora
      AND (
          v_usuario.rol = 'administrador'
          OR usuario_id = p_usuario_id
      )
      AND (
          p_tipo <> 'detalle'
          OR id = p_reserva_id
      );

    -- Consultar datos de las reservas y mesas
    SELECT COALESCE(
        jsonb_agg(
            to_jsonb(r) || jsonb_build_object(
                'mesa', jsonb_build_object(
                    'id', m.id,
                    'numero', m.numero,
                    'capacidad', m.capacidad
                ),
                'usuario', jsonb_build_object(
                    'id', u.id,
                    'nombre', u.nombre
                )
            )
            ORDER BY r.fecha, r.hora_inicio, r.id
        ),
        '[]'::jsonb
    )
    INTO v_resultado
    FROM public.reservas r
    JOIN public.mesas m ON m.id = r.mesa_id
    JOIN public.usuarios u ON u.id = r.usuario_id
    WHERE
        (
            v_usuario.rol = 'administrador'
            OR r.usuario_id = p_usuario_id
        )
        AND (
            p_tipo = 'todas'
            OR (
                p_tipo = 'propias'
                AND r.estado = 'confirmada'
                AND r.fecha + r.hora_fin > v_ahora
            )
            OR (
                p_tipo = 'detalle'
                AND r.id = p_reserva_id
            )
        );

    IF p_tipo = 'detalle' THEN

        IF jsonb_array_length(v_resultado) = 0 THEN
            RAISE EXCEPTION USING
                ERRCODE = 'PT404',
                MESSAGE = 'Reserva no encontrada';
        END IF;

        RETURN v_resultado -> 0;

    END IF;

    RETURN v_resultado;

END;
$$;


-- Cancelar exclusivamente una reserva propia
CREATE OR REPLACE FUNCTION public.cancelar_reserva_segura(
    p_usuario_id INTEGER,
    p_reserva_id INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_usuario public.usuarios%ROWTYPE;
    v_reserva public.reservas%ROWTYPE;
BEGIN

    SELECT *
    INTO v_usuario
    FROM public.usuarios
    WHERE id = p_usuario_id
    FOR SHARE;

    IF NOT FOUND
        OR NOT v_usuario.activo
        OR v_usuario.rol <> 'cliente'
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT403',
            MESSAGE = 'No tienes permisos para cancelar reservas';
    END IF;

    -- Bloquear la reserva durante su cancelacion
    SELECT *
    INTO v_reserva
    FROM public.reservas
    WHERE id = p_reserva_id
      AND usuario_id = p_usuario_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT404',
            MESSAGE = 'Reserva no encontrada';
    END IF;

    IF v_reserva.estado <> 'confirmada' THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT409',
            MESSAGE = 'La reserva no se encuentra activa';
    END IF;

    -- Impedir cancelaciones despues de iniciar el horario
    IF v_reserva.fecha + v_reserva.hora_inicio <=
        timezone('America/Mexico_City', clock_timestamp())
    THEN
        RAISE EXCEPTION USING
            ERRCODE = 'PT409',
            MESSAGE = 'El horario de la reserva ya ha iniciado';
    END IF;

    UPDATE public.reservas
    SET estado = 'cancelada'
    WHERE id = p_reserva_id
    RETURNING * INTO v_reserva;

    RETURN to_jsonb(v_reserva);

END;
$$;


-- Proteger las funciones de PostgreSQL
REVOKE ALL ON FUNCTION public.consultar_reservas_seguras(
    INTEGER, TEXT, INTEGER
)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.cancelar_reserva_segura(
    INTEGER, INTEGER
)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.consultar_reservas_seguras(
    INTEGER, TEXT, INTEGER
)
TO service_role;

GRANT EXECUTE ON FUNCTION public.cancelar_reserva_segura(
    INTEGER, INTEGER
)
TO service_role;

COMMIT;