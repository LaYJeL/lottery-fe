import { SlidingMarker } from './SlidingMarker';
import { focusRing } from '../../styles/classes';

interface SegmentedControlProps<T extends string> {
    label: string;
    items: readonly { key: T; label: string }[];
    active: T;
    onChange: (key: T) => void;
}

/** One-of-many switch; the background slides to the pressed button. */
export function SegmentedControl<T extends string>({ label, items, active, onChange }: SegmentedControlProps<T>) {
    return (
        <div role="group" aria-label={label} className="relative mb-4 inline-flex max-w-full rounded-xl bg-black/25 p-1">
            <SlidingMarker activeKey={active} className="inset-y-1 rounded-lg bg-indigo-600" />
            {items.map(item => (
                <button
                    key={item.key}
                    type="button"
                    aria-pressed={item.key === active}
                    className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-colors ${focusRing} ${
                        item.key === active ? 'text-white' : 'text-slate-300 hover:text-white'
                    }`}
                    onClick={() => onChange(item.key)}
                >
                    {item.label}
                </button>
            ))}
        </div>
    );
}
