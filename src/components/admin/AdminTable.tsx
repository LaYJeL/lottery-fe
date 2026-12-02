import type { ReactNode } from 'react';

interface AdminTableProps {
    /** Screen-reader caption describing the table. */
    caption: string;
    columns: string[];
    children: ReactNode;
}

/** Scrollable data table used by the admin pages (rows are `<tr>` children styled with `ui.td`). */
export function AdminTable({ caption, columns, children }: AdminTableProps) {
    return (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-800/70 shadow-lg shadow-black/10">
            <table className="min-w-full text-left text-sm">
                <caption className="sr-only">{caption}</caption>
                <thead className="bg-white/5">
                    <tr>
                        {columns.map(column => (
                            <th key={column} scope="col" className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">{children}</tbody>
            </table>
        </div>
    );
}
