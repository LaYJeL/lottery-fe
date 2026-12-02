import { useTranslation } from 'react-i18next';
import { Button, type ButtonVariant } from '../../ui/Button';

interface FormActionsProps {
    submitLabel: string;
    isPending: boolean;
    onCancel: () => void;
    variant?: ButtonVariant;
}

/** Cancel + submit row for admin dialogs; the submit button is disabled while the request is pending. */
export function FormActions({ submitLabel, isPending, onCancel, variant = 'primary' }: FormActionsProps) {
    const { t } = useTranslation();
    return (
        <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onCancel} disabled={isPending}>{t('common.cancel')}</Button>
            <Button type="submit" variant={variant} isLoading={isPending} disabled={isPending}>{submitLabel}</Button>
        </div>
    );
}
