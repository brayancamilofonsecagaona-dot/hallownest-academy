import { useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

export interface Column<T> {
    key: string;
    header: string;
    /** Valor usado para ordenar; si falta, la columna no se puede ordenar. */
    sortValue?: (row: T) => string | number;
    render: (row: T) => ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    rows: T[];
    columns: Column<T>[];
    rowKey: (row: T) => number | string;
    actions?: (row: T) => ReactNode;
    pageSize?: number;
}

/** Tabla con ordenamiento por columna y paginación en cliente. */
export function DataTable<T>({ rows, columns, rowKey, actions, pageSize = 8 }: DataTableProps<T>) {
    const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
    const [page, setPage] = useState(0);

    const sorted = useMemo(() => {
        const col = columns.find((c) => c.key === sort?.key);
        if (!col?.sortValue || !sort) return rows;
        const get = col.sortValue;
        return [...rows].sort((a, b) => {
            const va = get(a);
            const vb = get(b);
            return (typeof va === "number" && typeof vb === "number"
                ? va - vb
                : String(va).localeCompare(String(vb), "es", { sensitivity: "base" })) * sort.dir;
        });
    }, [rows, columns, sort]);

    const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const current = Math.min(page, pages - 1);
    const visible = sorted.slice(current * pageSize, (current + 1) * pageSize);

    const toggleSort = (key: string) =>
        setSort((s) => (s?.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : null));

    return (
        <div className="table-card">
            <div className="table-scroll">
                <table className="table">
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th key={col.key} className={col.className} aria-sort={sort?.key === col.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                                    {col.sortValue ? (
                                        <button className="th-sort" onClick={() => toggleSort(col.key)}>
                                            {col.header}
                                            {sort?.key !== col.key ? <ChevronsUpDown size={14} /> : sort.dir === 1 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                                        </button>
                                    ) : (
                                        col.header
                                    )}
                                </th>
                            ))}
                            {actions && <th className="table__actions-col"><span className="sr-only">Acciones</span></th>}
                        </tr>
                    </thead>
                    <tbody>
                        {visible.map((row) => (
                            <tr key={rowKey(row)}>
                                {columns.map((col) => (
                                    <td key={col.key} className={col.className} data-label={col.header}>
                                        {col.render(row)}
                                    </td>
                                ))}
                                {actions && <td className="table__actions">{actions(row)}</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {pages > 1 && (
                <footer className="pagination">
                    <span>
                        {current * pageSize + 1}–{Math.min((current + 1) * pageSize, sorted.length)} de {sorted.length}
                    </span>
                    <div className="pagination__buttons">
                        <button className="btn btn--ghost btn--sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
                            Anterior
                        </button>
                        <button className="btn btn--ghost btn--sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
                            Siguiente
                        </button>
                    </div>
                </footer>
            )}
        </div>
    );
}
