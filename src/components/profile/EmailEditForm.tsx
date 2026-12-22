import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';
import { ui } from '../../styles/classes';

export interface EmailResetState {
    isEditing: boolean;
    email: string;
    isLoading: boolean;
    error: string;
}

interface EmailEditFormProps {
    state: EmailResetState;
    onChange: (email: string) => void;
    onCancel: () => void;
    onSave: () => void;
}

export function EmailEditForm({ state, onChange, onCancel, onSave }: EmailEditFormProps) {
    const { t } = useTranslation();
    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        onSave();
    };

    return (
        <form onSubmit={handleSubmit} className="mt-1 flex flex-col gap-3 sm:flex-row">
            <input
                type="email"
                required
                autoFocus
                value={state.email}
                onChange={event => onChange(event.target.value)}
                aria-label={t('profile.email')}
                aria-invalid={!!state.error}
                autoComplete="email"
                className={`${ui.input} sm:max-w-xs`}
            />
            <div className="flex gap-2">
                <Button type="submit" isLoading={state.isLoading}>{t('common.save')}</Button>
                <Button type="button" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
            </div>
            {state.error && <p role="alert" className="self-center text-sm text-red-300">{state.error}</p>}
        </form>
    );
}
