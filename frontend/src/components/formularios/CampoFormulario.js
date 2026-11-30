
import { CircleAlert } from "lucide-react";

export default function CampoFormulario({
    id,
    etiqueta,
    error,
    children,
}) {
    return (
        <div>
            <div
                className={`rounded-xl border bg-surface p-4
                    transition-colors duration-200 focus-within:ring-2
                    ${
                        error
                            ? "border-error focus-within:ring-red-100"
                            : "border-border focus-within:border-primary focus-within:ring-primary/10"
                    }`}
            >
                <label
                    htmlFor={id}
                    className="mb-3 block text-sm font-bold text-primary"
                >
                    {etiqueta}
                </label>

                {children}
            </div>

            {error && (
                <div
                    id={`error-${id}`}
                    role="alert"
                    className="mt-2 flex items-start gap-2 px-1 text-sm text-error"
                >
                    <CircleAlert
                        size={16}
                        strokeWidth={1.8}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    <span>{error}</span>
                </div>
            )}
        </div>
    );
}
