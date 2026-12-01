BEGIN;

-- Habilitar Row Level Security
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificaciones ENABLE ROW LEVEL SECURITY;

-- Impedir el acceso directo mediante roles publicos
REVOKE ALL PRIVILEGES ON TABLE
    public.usuarios,
    public.menus,
    public.mesas,
    public.reservas,
    public.notificaciones
FROM PUBLIC, anon, authenticated;

-- Permitir el acceso mediante el backend
GRANT USAGE ON SCHEMA public TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.usuarios,
    public.menus,
    public.mesas,
    public.reservas,
    public.notificaciones
TO service_role;

-- Proteger las secuencias de identificadores
DO $$
DECLARE
    tabla TEXT;
    secuencia REGCLASS;
BEGIN
    FOREACH tabla IN ARRAY ARRAY[
        'usuarios',
        'menus',
        'mesas',
        'reservas',
        'notificaciones'
    ]
    LOOP
        secuencia := pg_get_serial_sequence(
            'public.' || tabla, 'id'
        )::regclass;

        IF secuencia IS NOT NULL THEN
            EXECUTE format(
                'REVOKE ALL PRIVILEGES ON SEQUENCE %s
                 FROM PUBLIC, anon, authenticated',
                secuencia
            );

            EXECUTE format(
                'GRANT USAGE, SELECT ON SEQUENCE %s
                 TO service_role',
                secuencia
            );
        END IF;
    END LOOP;
END $$;

COMMIT;