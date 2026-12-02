"use client";

import {
    Dialog,
    DialogPanel,
    DialogTitle,
    DialogBackdrop,
} from "@headlessui/react";

import {
    X,
    Save,
    Trash2,
    LoaderCircle,
    AlertTriangle,
} from "lucide-react";

const estiloCampo =
    "w-full rounded-lg border border-[#E1DFDB] " +
    "bg-white px-4 py-3 text-sm outline-none " +
    "focus:border-[#5C442F]";

const estiloBoton =
    "inline-flex items-center justify-center gap-2 " +
    "rounded-lg border border-[#E1DFDB] px-4 py-3 " +
    "text-sm text-[#5C442F] hover:bg-[#F9F7F3] " +
    "disabled:opacity-50";

export default function ModalMesa({
    modal,
    formulario,
    ocupado,
    bloqueado,
    aviso,
    onCambiarCampo,
    onCerrar,
    onGuardar,
    onEliminar,
}) {
    const esRegistro = modal?.tipo === "registro";
    const esEliminar = modal?.tipo === "eliminacion";

    const titulo = esEliminar
        ? "Eliminar mesa"
        : esRegistro
            ? "Registrar mesa"
            : "Editar mesa";

    return (
        <Dialog
            open={modal !== null}
            onClose={onCerrar}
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
                        className="w-full max-w-lg rounded-2xl
                                   bg-white p-6 shadow-xl sm:p-8"
                    >
                        <header className="mb-6 flex items-start
                                           justify-between gap-4">

                            <div>
                                <DialogTitle
                                    className="font-serif text-2xl
                                               font-semibold
                                               text-[#5C442F]"
                                >
                                    {titulo}
                                </DialogTitle>

                                <p className="mt-2 text-sm
                                              text-[#796D5E]">
                                    {esEliminar
                                        ? "Confirma esta operacion."
                                        : esRegistro
                                            ? "Completa los datos de la nueva mesa."
                                            : "Actualiza los datos de la mesa."}
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Cerrar ventana"
                                disabled={ocupado}
                                onClick={onCerrar}
                                className="rounded-lg p-2
                                           text-[#796D5E]
                                           hover:bg-[#F9F7F3]
                                           disabled:opacity-50"
                            >
                                <X size={22} />
                            </button>

                        </header>

                        {aviso && (
                            <div className="mb-5">
                                {aviso}
                            </div>
                        )}

                        {esEliminar ? (

                            <div>
                                <div className="flex items-start
                                                gap-3 rounded-xl
                                                bg-amber-50 p-4
                                                text-sm text-amber-900">

                                    <AlertTriangle
                                        size={22}
                                        className="shrink-0"
                                    />

                                    <div>
                                        <p>
                                            ¿Deseas eliminar la mesa{" "}
                                            <strong>
                                                {modal.mesa.numero}
                                            </strong>?
                                        </p>

                                        <p className="mt-3">
                                            La mesa quedará inactiva y
                                            dejará de aparecer en las
                                            consultas de disponibilidad.
                                        </p>

                                        <p className="mt-3">
                                            Se conservará su historial
                                            de reservaciones y podrá
                                            activarse nuevamente.
                                        </p>
                                    </div>

                                </div>

                                <div className="mt-6 flex flex-wrap
                                                justify-end gap-3">

                                    <button
                                        type="button"
                                        onClick={onCerrar}
                                        disabled={ocupado}
                                        className={estiloBoton}
                                        data-autofocus
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="button"
                                        onClick={onEliminar}
                                        disabled={bloqueado}
                                        className="inline-flex items-center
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
                                            : "Eliminar mesa"}
                                    </button>

                                </div>
                            </div>

                        ) : (

                            <form onSubmit={onGuardar}>

                                <fieldset
                                    disabled={bloqueado}
                                    className="grid gap-5 sm:grid-cols-2"
                                >
                                    <label className="space-y-2 text-sm">
                                        <span>Número de mesa</span>

                                        <input
                                            type="number"
                                            name="numero"
                                            min={1}
                                            max={2147483647}
                                            step={1}
                                            required
                                            value={formulario.numero}
                                            onChange={onCambiarCampo}
                                            placeholder="Ej. 13"
                                            className={estiloCampo}
                                        />
                                    </label>

                                    <label className="space-y-2 text-sm">
                                        <span>Capacidad</span>

                                        <input
                                            type="number"
                                            name="capacidad"
                                            min={1}
                                            max={2147483647}
                                            step={1}
                                            required
                                            value={formulario.capacidad}
                                            onChange={onCambiarCampo}
                                            placeholder="Ej. 4"
                                            className={estiloCampo}
                                        />
                                    </label>

                                    {esRegistro && (
                                        <label className="flex items-center
                                                          gap-3 text-sm
                                                          sm:col-span-2">

                                            <input
                                                type="checkbox"
                                                name="activa"
                                                checked={formulario.activa}
                                                onChange={onCambiarCampo}
                                                className="h-4 w-4
                                                           accent-[#5C442F]"
                                            />

                                            Mesa activa para reservaciones

                                        </label>
                                    )}
                                </fieldset>

                                <div className="mt-6 flex flex-wrap
                                                justify-end gap-3
                                                border-t border-[#E1DFDB]
                                                pt-5">

                                    <button
                                        type="button"
                                        onClick={onCerrar}
                                        disabled={ocupado}
                                        className={estiloBoton}
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={bloqueado}
                                        className="inline-flex items-center
                                                   justify-center gap-2
                                                   rounded-lg bg-[#5C442F]
                                                   px-5 py-3 text-sm
                                                   font-medium text-white
                                                   hover:bg-[#634C37]
                                                   disabled:opacity-50"
                                    >
                                        {ocupado
                                            ? <LoaderCircle
                                                size={18}
                                                className="animate-spin"
                                              />
                                            : <Save size={18} />}

                                        {ocupado
                                            ? "Guardando..."
                                            : esRegistro
                                                ? "Registrar mesa"
                                                : "Guardar cambios"}
                                    </button>

                                </div>

                            </form>

                        )}

                    </DialogPanel>
                </div>
            </div>
        </Dialog>
    );
}