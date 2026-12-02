"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import {
    Dialog,
    DialogPanel,
    DialogTitle,
    DialogBackdrop,
} from "@headlessui/react";

import {
    Plus,
    Pencil,
    Trash2,
    Search,
    Eye,
    EyeOff,
    Utensils,
    Save,
    X,
    LoaderCircle,
    CircleCheck,
    AlertCircle,
    ImagePlus,
    Upload,
} from "lucide-react";

const formularioInicial = {
    nombre: "",
    descripcion: "",
    precio: "",
    categoria: "",
    imagen_url: "",
    disponible: true,
};

const categoriasBase = [
    "Entradas",
    "Pastas",
    "Platos fuertes",
    "Postres",
    "Bebidas",
];

const estiloCampo =
    "w-full rounded-lg border border-[#E1DFDB] " +
    "bg-white px-4 py-3 text-sm outline-none " +
    "focus:border-[#5C442F]";

const estiloBoton =
    "inline-flex items-center justify-center gap-2 " +
    "rounded-lg border border-[#E1DFDB] px-3 py-2 " +
    "text-sm text-[#5C442F] hover:bg-[#F9F7F3] " +
    "disabled:opacity-50";

const estiloPrincipal =
    "inline-flex items-center justify-center gap-2 " +
    "rounded-lg bg-[#5C442F] px-5 py-3 text-sm " +
    "font-medium text-white hover:bg-[#634C37] " +
    "disabled:opacity-50";

const formatoPrecio = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
});

// Validar las rutas de las fotografias
function imagenMenuValida(valor) {

    if (typeof valor !== "string") {
        return false;
    }

    if (
        /^\/imagenes\/platillos\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i
            .test(valor)
    ) {
        return true;
    }

    try {

        const url = new URL(valor);

        const origen = new URL(
            process.env.NEXT_PUBLIC_SUPABASE_URL
        ).origin;

        return (
            url.protocol === "https:" &&
            url.origin === origen &&
            /^\/storage\/v1\/object\/public\/platillos\/[a-f0-9-]{36}\.webp$/
                .test(url.pathname) &&
            !url.username &&
            !url.password &&
            !url.search &&
            !url.hash
        );

    } catch {
        return false;
    }
}

// Mostrar la fotografia de un platillo
function ImagenPlatillo({ menu }) {

    const [errorImagen, setErrorImagen] = useState(false);

    const imagenValida = imagenMenuValida(menu.imagen_url);

    return (
        <div className="relative aspect-video w-full
                        overflow-hidden bg-[#F9F7F3]">

            {imagenValida && !errorImagen ? (

                <Image
                    src={menu.imagen_url}
                    alt={menu.nombre}
                    fill
                    sizes="(max-width: 768px) 100vw,
                           (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                    onError={() => setErrorImagen(true)}
                />

            ) : (

                <div className="flex h-full flex-col
                                items-center justify-center
                                gap-3 text-[#796D5E]">

                    <Utensils size={35} />

                    <span className="text-sm">
                        Imagen no disponible
                    </span>

                </div>

            )}

        </div>
    );
}

// Mostrar mensajes de las operaciones
function Aviso({ mensaje, tipo, incierto }) {

    if (!mensaje) return null;

    const estilos = {
        exito: "bg-green-50 text-green-800",
        error: "bg-red-50 text-red-700",
        advertencia: "bg-amber-50 text-amber-800",
    };

    return (
        <div
            role={tipo === "exito" ? "status" : "alert"}
            className={`flex items-start gap-3 rounded-lg
                        p-4 text-sm ${estilos[tipo]}`}
        >

            {tipo === "exito"
                ? <CircleCheck size={20} className="shrink-0" />
                : <AlertCircle size={20} className="shrink-0" />}

            <div>

                {mensaje}

                {incierto && (
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-2 block font-semibold underline"
                    >
                        Actualizar página
                    </button>
                )}

            </div>

        </div>
    );
}

export default function GestionMenus({ menusIniciales = [] }) {

    const router = useRouter();

    const [menus, setMenus] = useState(menusIniciales);

    const [busqueda, setBusqueda] = useState("");
    const [categoriaSeleccionada, setCategoriaSeleccionada] =
        useState("");

    const [formulario, setFormulario] =
        useState(formularioInicial);

    const [modal, setModal] = useState(null);

    const [archivoImagen, setArchivoImagen] = useState(null);
    const [vistaPrevia, setVistaPrevia] = useState("");

    // Liberar la memoria de las vistas previas
    useEffect(() => {

        return () => {

            if (vistaPrevia) {
                URL.revokeObjectURL(vistaPrevia);
            }

        };

    }, [vistaPrevia]);

    const [ocupado, setOcupado] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [tipoMensaje, setTipoMensaje] = useState("exito");
    const [incierto, setIncierto] = useState(false);

    const procesando = useRef(false);

    const bloqueado = ocupado || incierto;

    // Obtener las categorias registradas
    const categorias = [
        ...new Set([
            ...categoriasBase,
            ...menus.map((menu) => menu.categoria),
        ]),
    ];

    const categoriaActiva =
        categorias.includes(categoriaSeleccionada)
            ? categoriaSeleccionada
            : "";

    // Normalizar textos para el buscador
    function normalizar(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    // Filtrar platillos
    const menusFiltrados = menus.filter((menu) => {

        const texto = normalizar(busqueda);

        const coincideBusqueda =
            normalizar(menu.nombre).includes(texto) ||
            normalizar(menu.categoria).includes(texto);

        const coincideCategoria =
            !categoriaActiva ||
            menu.categoria === categoriaActiva;

        return coincideBusqueda && coincideCategoria;
    });

    function cambiarCampo(evento) {

        const { name, value, checked, type } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    // Limpiar la fotografia seleccionada
    function limpiarSeleccionImagen() {

        setArchivoImagen(null);
        setVistaPrevia("");
    }

    // Seleccionar una fotografia
    function seleccionarImagen(evento) {

        const archivo = evento.target.files?.[0];

        evento.target.value = "";

        if (!archivo || bloqueado) return;

        setMensaje("");

        if (
            !["image/jpeg", "image/png", "image/webp"]
                .includes(archivo.type)
        ) {

            setTipoMensaje("error");

            setMensaje(
                "Selecciona una imagen JPG, PNG o WEBP."
            );

            return;
        }

        if (
            archivo.size === 0 ||
            archivo.size > 5 * 1024 * 1024
        ) {

            setTipoMensaje("error");

            setMensaje(
                "La fotografía debe pesar como máximo 5 MB."
            );

            return;
        }

        setArchivoImagen(archivo);

        setVistaPrevia(
            URL.createObjectURL(archivo)
        );
    }

    // Quitar la fotografia del platillo
    function quitarImagen() {

        limpiarSeleccionImagen();

        setFormulario((anterior) => ({
            ...anterior,
            imagen_url: "",
        }));
    }

    // Abrir el formulario de registro
    function nuevoPlatillo() {

        if (bloqueado) return;

        limpiarSeleccionImagen();

        setMensaje("");
        setFormulario({ ...formularioInicial });

        setModal({
            tipo: "registro",
        });
    }

    // Abrir el formulario de edicion
    function editarPlatillo(menu) {

        if (bloqueado) return;

        limpiarSeleccionImagen();

        setMensaje("");

        setFormulario({
            nombre: menu.nombre,
            descripcion: menu.descripcion || "",
            precio: String(menu.precio),
            categoria: menu.categoria,
            imagen_url: menu.imagen_url || "",
            disponible: menu.disponible,
        });

        setModal({
            tipo: "edicion",
            menu,
        });
    }

    // Abrir la confirmacion de eliminacion
    function solicitarEliminacion(menu) {

        if (bloqueado) return;

        setMensaje("");

        setModal({
            tipo: "eliminacion",
            menu,
        });
    }

    // Cerrar la ventana modal
    function cerrarModal() {

        if (procesando.current) return;

        limpiarSeleccionImagen();

        setModal(null);
        setFormulario({ ...formularioInicial });

        if (!incierto) {
            setMensaje("");
        }
    }

    // Enviar operaciones administrativas
    async function operar(metodo, id, datos) {

        if (procesando.current || incierto) {
            return false;
        }

        procesando.current = true;

        setOcupado(true);
        setMensaje("");

        try {

            // Subir la fotografia antes de guardar el platillo
            if (
                archivoImagen &&
                ["POST", "PUT"].includes(metodo)
            ) {

                const respuestaImagen = await fetch(
                    "/api/menus/imagen",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/octet-stream",
                        },
                        body: archivoImagen,
                        cache: "no-store",
                    }
                );

                const resultadoImagen =
                    await respuestaImagen.json();

                if (respuestaImagen.status === 401) {

                    window.location.assign("/iniciar-sesion");

                    return false;
                }

                if (respuestaImagen.status >= 500) {
                    throw new Error("Resultado incierto");
                }

                if (!respuestaImagen.ok) {

                    setTipoMensaje("error");

                    setMensaje(
                        resultadoImagen.mensaje ||
                        "No fue posible cargar la fotografía."
                    );

                    return false;
                }

                const imagen_url =
                    resultadoImagen.datos?.imagen_url;

                if (
                    respuestaImagen.status !== 201 ||
                    !imagenMenuValida(imagen_url)
                ) {
                    throw new Error("Respuesta de imagen invalida");
                }

                // Incorporar la URL a los datos del platillo
                datos = {
                    ...datos,
                    imagen_url,
                };

                setFormulario((anterior) => ({
                    ...anterior,
                    imagen_url,
                }));

                limpiarSeleccionImagen();
            }

            const url = id === null
                ? "/api/menus"
                : `/api/menus?id=${id}`;

            const respuesta = await fetch(url, {
                method: metodo,
                headers: datos !== undefined
                    ? {
                        "Content-Type": "application/json",
                    }
                    : {},
                body: datos !== undefined
                    ? JSON.stringify(datos)
                    : undefined,
                cache: "no-store",
            });

            const resultado = await respuesta.json();

            if (respuesta.status === 401) {

                window.location.assign("/iniciar-sesion");

                return false;
            }

            if (respuesta.status >= 500) {
                throw new Error("Resultado incierto");
            }

            if (!respuesta.ok) {

                setTipoMensaje("error");

                setMensaje(
                    resultado.mensaje ||
                    "No fue posible completar la operación."
                );

                return false;
            }

            if (!resultado.datos?.id) {
                throw new Error("Respuesta inesperada");
            }

            // Actualizar los platillos de la interfaz
            setMenus((anteriores) => {

                if (metodo === "DELETE") {

                    return anteriores.filter(
                        (menu) => menu.id !== id
                    );
                }

                if (metodo === "POST") {

                    return [
                        ...anteriores,
                        resultado.datos,
                    ];
                }

                return anteriores.map((menu) =>
                    menu.id === id
                        ? resultado.datos
                        : menu
                );
            });

            setTipoMensaje(
                resultado.advertencia
                    ? "advertencia"
                    : "exito"
            );

            setMensaje(
                resultado.mensaje +
                (resultado.advertencia
                    ? ` ${resultado.advertencia}`
                    : "")
            );

            router.refresh();

            // Mostrar la confirmacion al inicio de la pagina
            requestAnimationFrame(() => {

                window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                });

            });

            return true;

        } catch {

            setIncierto(true);
            setTipoMensaje("error");

            setMensaje(
                "No fue posible verificar el resultado. " +
                "Actualiza la página antes de repetir la operación."
            );

            return false;

        } finally {

            procesando.current = false;
            setOcupado(false);

        }
    }

    // Registrar o editar un platillo
    async function guardarPlatillo(evento) {

        evento.preventDefault();

        if (
            !modal ||
            !["registro", "edicion"].includes(modal.tipo)
        ) {
            return;
        }

        const esEdicion = modal.tipo === "edicion";

        const correcto = await operar(
            esEdicion ? "PUT" : "POST",
            esEdicion ? modal.menu.id : null,
            formulario
        );

        if (correcto) {

            setModal(null);
            setFormulario({ ...formularioInicial });

        }
    }

    // Activar o desactivar un platillo
    async function cambiarDisponibilidad(menu) {

        await operar(
            "PATCH",
            menu.id,
            {
                disponible: !menu.disponible,
            }
        );
    }

    // Eliminar definitivamente un platillo
    async function eliminarPlatillo() {

        if (modal?.tipo !== "eliminacion") {
            return;
        }

        const correcto = await operar(
            "DELETE",
            modal.menu.id
        );

        if (correcto) {
            setModal(null);
        }
    }

    return (
        <section className="space-y-6">

            {/* Mensajes generales */}
            {!modal && (
                <Aviso
                    mensaje={mensaje}
                    tipo={tipoMensaje}
                    incierto={incierto}
                />
            )}

            {/* Encabezado de operaciones */}
            <div className="flex flex-wrap items-center
                            justify-between gap-4">

                <p className="text-sm text-[#796D5E]">

                    {menus.length} platillos registrados

                </p>

                <button
                    type="button"
                    onClick={nuevoPlatillo}
                    disabled={bloqueado}
                    className={estiloPrincipal}
                >
                    <Plus size={19} />
                    Nuevo platillo
                </button>

            </div>

            {/* Buscador */}
            <div className="flex items-center gap-3 rounded-lg
                            border border-[#E1DFDB] bg-white
                            px-4 py-3">

                <Search size={20} className="text-[#796D5E]" />

                <input
                    type="search"
                    aria-label="Buscar platillo"
                    placeholder="Buscar por nombre o categoría..."
                    value={busqueda}
                    onChange={(evento) =>
                        setBusqueda(evento.target.value)
                    }
                    className="w-full bg-transparent
                               text-sm outline-none"
                />

            </div>

            {/* Filtros por categoria */}
            <div className="flex flex-wrap gap-2">

                {["", ...categorias].map((categoria) => {

                    const seleccionado =
                        categoriaActiva === categoria;

                    return (
                        <button
                            key={categoria}
                            type="button"
                            aria-pressed={seleccionado}
                            onClick={() =>
                                setCategoriaSeleccionada(categoria)
                            }
                            className={`rounded-full border
                                        px-4 py-2 text-sm
                                        transition-colors ${seleccionado
                                    ? "border-[#5C442F] bg-[#5C442F] text-white"
                                    : "border-[#E1DFDB] bg-white text-[#5C442F] hover:bg-[#F9F7F3]"
                                }`}
                        >

                            {categoria || "Todos"}

                        </button>
                    );
                })}

            </div>

            <p className="text-sm text-[#796D5E]">

                Mostrando {menusFiltrados.length} de {menus.length} platillos

            </p>

            {/* Tarjetas de platillos */}
            <div className="grid gap-6 sm:grid-cols-2
                            lg:grid-cols-3">

                {menusFiltrados.map((menu) => (

                    <article
                        key={menu.id}
                        className="flex flex-col overflow-hidden
                                   rounded-2xl border border-[#E1DFDB]
                                   bg-white shadow-sm"
                    >

                        <ImagenPlatillo
                            key={`${menu.id}-${menu.imagen_url}`}
                            menu={menu}
                        />

                        <div className="flex flex-1 flex-col p-5">

                            <p className="mb-2 text-xs font-medium
                                          text-[#796D5E]">

                                {menu.categoria}

                            </p>

                            <h2 className="break-words font-serif
                                           text-xl font-semibold
                                           text-[#5C442F]">

                                {menu.nombre}

                            </h2>

                            <p className="mb-5 mt-3 break-words
                                          text-sm leading-relaxed
                                          text-[#796D5E]">

                                {menu.descripcion || "Sin descripción"}

                            </p>

                            <div className="mt-auto flex flex-wrap
                                            items-center justify-between
                                            gap-2">

                                <span className="text-lg font-semibold
                                                 text-[#5C442F]">

                                    {formatoPrecio.format(menu.precio)}

                                </span>

                                <span
                                    className={`rounded-full
                                                px-3 py-1 text-xs ${menu.disponible
                                            ? "bg-green-50 text-green-700"
                                            : "bg-red-50 text-red-700"
                                        }`}
                                >

                                    {menu.disponible
                                        ? "Disponible"
                                        : "No disponible"}

                                </span>

                            </div>

                            {/* Operaciones administrativas */}
                            <div className="mt-5 flex flex-wrap gap-2
                                            border-t border-[#E1DFDB]
                                            pt-4">

                                <button
                                    type="button"
                                    disabled={bloqueado}
                                    onClick={() => editarPlatillo(menu)}
                                    className={estiloBoton}
                                >
                                    <Pencil size={15} />
                                    Editar
                                </button>

                                <button
                                    type="button"
                                    disabled={bloqueado}
                                    onClick={() =>
                                        cambiarDisponibilidad(menu)
                                    }
                                    className={estiloBoton}
                                >

                                    {menu.disponible
                                        ? <EyeOff size={15} />
                                        : <Eye size={15} />}

                                    {menu.disponible
                                        ? "Desactivar"
                                        : "Activar"}

                                </button>

                                <button
                                    type="button"
                                    disabled={bloqueado}
                                    onClick={() =>
                                        solicitarEliminacion(menu)
                                    }
                                    className="inline-flex items-center
                                               gap-2 rounded-lg border
                                               border-red-200 px-3 py-2
                                               text-sm text-red-700
                                               hover:bg-red-50
                                               disabled:opacity-50"
                                >
                                    <Trash2 size={15} />
                                    Eliminar
                                </button>

                            </div>

                        </div>

                    </article>

                ))}

            </div>

            {menusFiltrados.length === 0 && (

                <div className="rounded-xl border border-[#E1DFDB]
                                bg-white p-10 text-center">

                    <Utensils
                        size={36}
                        className="mx-auto mb-4 text-[#796D5E]"
                    />

                    <p className="text-[#796D5E]">

                        No se encontraron platillos.

                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            setBusqueda("");
                            setCategoriaSeleccionada("");
                        }}
                        className="mt-4 text-sm text-[#5C442F]
                                   underline"
                    >
                        Limpiar filtros
                    </button>

                </div>

            )}

            {/* Ventana modal */}
            <Dialog
                open={modal !== null}
                onClose={cerrarModal}
                className="relative z-[100]"
            >

                <DialogBackdrop
                    className="fixed inset-0 bg-black/40
                               backdrop-blur-sm"
                />

                <div className="fixed inset-0 overflow-y-auto">

                    <div className="flex min-h-full items-center
                                    justify-center p-4">

                        <DialogPanel
                            className={`w-full rounded-2xl bg-white
                                        p-6 shadow-xl sm:p-8 ${modal?.tipo === "eliminacion"
                                    ? "max-w-md"
                                    : "max-w-2xl"
                                }`}
                        >

                            <header className="mb-6 flex items-start
                                               justify-between gap-4">

                                <div>

                                    <DialogTitle
                                        className="font-serif text-2xl
                                                   font-semibold
                                                   text-[#5C442F]"
                                    >

                                        {modal?.tipo === "eliminacion"
                                            ? "Eliminar platillo"
                                            : modal?.tipo === "edicion"
                                                ? "Editar platillo"
                                                : "Registrar platillo"}

                                    </DialogTitle>

                                    <p className="mt-2 text-sm
                                                  text-[#796D5E]">

                                        {modal?.tipo === "eliminacion"
                                            ? "Confirma esta operación."
                                            : modal?.tipo === "edicion"
                                                ? "Actualiza la información del platillo."
                                                : "Completa la información del nuevo platillo."}

                                    </p>

                                </div>

                                <button
                                    type="button"
                                    aria-label="Cerrar ventana"
                                    disabled={ocupado}
                                    onClick={cerrarModal}
                                    className="rounded-lg p-2
                                               text-[#796D5E]
                                               hover:bg-[#F9F7F3]
                                               disabled:opacity-50"
                                >

                                    <X size={22} />

                                </button>

                            </header>

                            {mensaje && (

                                <div className="mb-5">

                                    <Aviso
                                        mensaje={mensaje}
                                        tipo={tipoMensaje}
                                        incierto={incierto}
                                    />

                                </div>

                            )}

                            {modal?.tipo === "eliminacion" ? (

                                <div>

                                    <div className="rounded-xl
                                                    bg-red-50 p-4
                                                    text-sm text-red-800">

                                        ¿Deseas eliminar definitivamente
                                        el platillo{" "}

                                        <strong>
                                            {modal.menu.nombre}
                                        </strong>?

                                        <p className="mt-2">

                                            Esta acción no se puede deshacer.

                                        </p>

                                    </div>

                                    <div className="mt-6 flex flex-wrap
                                                    justify-end gap-3">

                                        <button
                                            type="button"
                                            disabled={ocupado}
                                            onClick={cerrarModal}
                                            className={estiloBoton}
                                            data-autofocus
                                        >
                                            Conservar platillo
                                        </button>

                                        <button
                                            type="button"
                                            disabled={bloqueado}
                                            onClick={eliminarPlatillo}
                                            className="flex items-center
                                                       gap-2 rounded-lg
                                                       bg-red-700 px-5 py-3
                                                       text-sm text-white
                                                       hover:bg-red-800
                                                       disabled:opacity-50"
                                        >

                                            {ocupado
                                                ? <LoaderCircle
                                                    size={18}
                                                    className="animate-spin"
                                                />
                                                : <Trash2 size={18} />}

                                            {ocupado
                                                ? "Eliminando..."
                                                : "Eliminar platillo"}

                                        </button>

                                    </div>

                                </div>

                            ) : (

                                <form onSubmit={guardarPlatillo}>

                                    <fieldset
                                        disabled={bloqueado}
                                        className="grid gap-5
                                                   sm:grid-cols-2"
                                    >

                                        <label className="space-y-2
                                                          text-sm
                                                          sm:col-span-2">

                                            <span>Nombre del platillo</span>

                                            <input
                                                name="nombre"
                                                value={formulario.nombre}
                                                onChange={cambiarCampo}
                                                maxLength={100}
                                                required
                                                className={estiloCampo}
                                                placeholder="Nombre del platillo"
                                            />

                                        </label>

                                        <label className="space-y-2 text-sm">

                                            <span>Categoría</span>

                                            <input
                                                name="categoria"
                                                list="categorias-menu"
                                                value={formulario.categoria}
                                                onChange={cambiarCampo}
                                                maxLength={50}
                                                required
                                                className={estiloCampo}
                                                placeholder="Seleccionar categoría"
                                            />

                                            <datalist id="categorias-menu">

                                                {categorias.map((categoria) => (

                                                    <option
                                                        key={categoria}
                                                        value={categoria}
                                                    />

                                                ))}

                                            </datalist>

                                        </label>

                                        <label className="space-y-2 text-sm">

                                            <span>Precio (MXN)</span>

                                            <input
                                                type="number"
                                                name="precio"
                                                min="0.01"
                                                max="99999999.99"
                                                step="0.01"
                                                value={formulario.precio}
                                                onChange={cambiarCampo}
                                                required
                                                placeholder="0.00"
                                                className={estiloCampo}
                                            />

                                        </label>

                                        <label className="space-y-2 text-sm
                                                          sm:col-span-2">

                                            <span>Descripción</span>

                                            <textarea
                                                name="descripcion"
                                                value={formulario.descripcion}
                                                onChange={cambiarCampo}
                                                maxLength={2000}
                                                rows={3}
                                                placeholder="Describe el platillo..."
                                                className={estiloCampo}
                                            />

                                        </label>

                                        <div className="space-y-3 sm:col-span-2">

                                            <p className="text-sm">
                                                Fotografía del platillo (opcional)
                                            </p>

                                            {vistaPrevia ? (

                                                <div className="relative h-48 overflow-hidden
                        rounded-xl border border-[#E1DFDB]
                        bg-[#F9F7F3]">

                                                    <Image
                                                        src={vistaPrevia}
                                                        alt="Vista previa de la fotografía"
                                                        fill
                                                        unoptimized
                                                        className="object-contain"
                                                    />

                                                </div>

                                            ) : formulario.imagen_url ? (

                                                <div className="overflow-hidden rounded-xl
                        border border-[#E1DFDB]">

                                                    <ImagenPlatillo
                                                        key={formulario.imagen_url}
                                                        menu={formulario}
                                                    />

                                                </div>

                                            ) : (

                                                <div className="flex flex-col items-center
                        justify-center gap-3 rounded-xl
                        border-2 border-dashed
                        border-[#E1DFDB] bg-[#F9F7F3]
                        p-8 text-center">

                                                    <ImagePlus
                                                        size={38}
                                                        className="text-[#796D5E]"
                                                    />

                                                    <p className="text-sm text-[#5C442F]">
                                                        Agrega una fotografía del platillo
                                                    </p>

                                                    <p className="text-xs text-[#796D5E]">
                                                        Selecciona una imagen de tu dispositivo.
                                                    </p>

                                                </div>

                                            )}

                                            <div className="flex flex-wrap items-center gap-3">

                                                <label className={`${estiloBoton}
                          cursor-pointer
                          focus-within:ring-2
                          focus-within:ring-[#5C442F]`}>

                                                    <Upload size={17} />

                                                    {vistaPrevia || formulario.imagen_url
                                                        ? "Cambiar fotografía"
                                                        : "Seleccionar imagen"}

                                                    <input
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        onChange={seleccionarImagen}
                                                        disabled={bloqueado}
                                                        aria-label="Seleccionar fotografía"
                                                        className="sr-only"
                                                    />

                                                </label>

                                                {(vistaPrevia || formulario.imagen_url) && (

                                                    <button
                                                        type="button"
                                                        onClick={quitarImagen}
                                                        disabled={bloqueado}
                                                        className="flex items-center gap-2
                           rounded-lg border border-red-200
                           px-3 py-2 text-sm text-red-700
                           hover:bg-red-50"
                                                    >

                                                        <Trash2 size={16} />
                                                        Quitar fotografía

                                                    </button>

                                                )}

                                            </div>

                                            {archivoImagen && (

                                                <p className="break-all text-xs text-[#796D5E]">

                                                    Archivo seleccionado: {archivoImagen.name}

                                                </p>

                                            )}

                                            <p className="text-xs text-[#796D5E]">
                                                Formatos JPG, PNG y WEBP. Máximo 5 MB.
                                            </p>

                                        </div>

                                        <label className="flex items-center
                                                          gap-3 text-sm
                                                          sm:col-span-2">

                                            <input
                                                type="checkbox"
                                                name="disponible"
                                                checked={formulario.disponible}
                                                onChange={cambiarCampo}
                                                className="h-4 w-4
                                                           accent-[#5C442F]"
                                            />

                                            Disponible en el menú público

                                        </label>

                                    </fieldset>

                                    <div className="mt-6 flex flex-wrap
                                                    justify-end gap-3
                                                    border-t border-[#E1DFDB]
                                                    pt-5">

                                        <button
                                            type="button"
                                            disabled={ocupado}
                                            onClick={cerrarModal}
                                            className={estiloBoton}
                                        >
                                            Cancelar
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={bloqueado}
                                            className={estiloPrincipal}
                                        >

                                            {ocupado
                                                ? <LoaderCircle
                                                    size={18}
                                                    className="animate-spin"
                                                />
                                                : <Save size={18} />}

                                            {ocupado
                                                ? "Guardando..."
                                                : modal?.tipo === "edicion"
                                                    ? "Guardar cambios"
                                                    : "Registrar platillo"}

                                        </button>

                                    </div>

                                </form>

                            )}

                        </DialogPanel>

                    </div>

                </div>

            </Dialog>

        </section>
    );
}