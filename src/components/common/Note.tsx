import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { ui } from '../../styles/classes';

interface NoteProps {
    children: ReactNode;
}

/** Good-to-know text above a list. */
export function Note({ children }: NoteProps) {
    return (
        <div className={`${ui.note} mb-4 max-w-3xl`}>
            <Info size={18} className="mt-px shrink-0 text-indigo-300" aria-hidden="true" />
            <div>{children}</div>
        </div>
    );
}
