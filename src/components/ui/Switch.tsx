import { focusRing } from '../../styles/classes';

interface SwitchProps {
    isOn: boolean;
    /** Id of the element that names the setting. */
    labelledBy: string;
    onToggle: () => void;
}

export function Switch({ isOn, labelledBy, onToggle }: SwitchProps) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={isOn}
            aria-labelledby={labelledBy}
            onClick={onToggle}
            className={`group relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${focusRing} ${isOn ? 'bg-indigo-500' : 'bg-slate-600'}`}
        >
            {/* The knob stretches while it is pressed. */}
            <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow duration-200 ease-out-expo group-active:w-6 motion-safe:transition-[left,right,width] ${isOn ? 'left-6 group-active:left-5' : 'left-1'}`}
                aria-hidden="true"
            />
        </button>
    );
}
