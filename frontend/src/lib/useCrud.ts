import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";

interface CrudService<T, Input> {
    list: () => Promise<T[]>;
    create: (data: Input) => Promise<T>;
    update: (id: number, data: Partial<Input>) => Promise<T>;
    remove: (id: number) => Promise<void>;
}

/**
 * Estado y acciones CRUD para una lista: carga inicial, crear/editar/eliminar
 * con actualización optimista del estado local y avisos (toasts).
 */
export function useCrud<T extends { id: number }, Input>(service: CrudService<T, Input>, label: string) {
    const toast = useToast();
    const [items, setItems] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const reload = useCallback(async () => {
        setLoading(true);
        try {
            setItems(await service.list());
            setError(null);
        } catch (err) {
            setError(getErrorMessage(err, `No se pudieron cargar los ${label}s`));
        } finally {
            setLoading(false);
        }
    }, [service, label]);

    useEffect(() => {
        void reload();
    }, [reload]);

    /** Crea o actualiza. Lanza el error para que el formulario muestre los errores por campo. */
    const save = useCallback(
        async (data: Input, id?: number) => {
            if (id) {
                const updated = await service.update(id, data);
                setItems((list) => list.map((x) => (x.id === id ? updated : x)));
                toast.success(`${label} actualizado`);
            } else {
                const created = await service.create(data);
                setItems((list) => [created, ...list]);
                toast.success(`${label} creado`);
            }
        },
        [service, label, toast]
    );

    const remove = useCallback(
        async (id: number) => {
            try {
                await service.remove(id);
                setItems((list) => list.filter((x) => x.id !== id));
                toast.success(`${label} eliminado`);
            } catch (err) {
                toast.error(getErrorMessage(err, `No se pudo eliminar el ${label.toLowerCase()}`));
            }
        },
        [service, label, toast]
    );

    return { items, loading, error, reload, save, remove };
}
