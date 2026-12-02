import { useCallback, type ReactNode } from 'react';
import type { ButtonVariant } from '../../ui/Button';
import { FormAlert } from '../../common/FormAlert';
import { TextAreaField } from './FormFields';
import { FormActions } from './FormActions';
import { useAdminForm } from '../../../hooks/useAdminForm';
import { useMutation } from '../../../hooks/useMutation';
import { compactErrors, requiredText } from '../../../utils/formValidation';
import { getAdminApiErrorMessage } from '../../../utils/apiErrorMessage';

interface NoteFormValues {
    note: string;
}

interface NoteFormProps<R> {
    /** Context shown above the field (what is being decided). */
    children?: ReactNode;
    label: string;
    submitLabel: string;
    maxLength: number;
    variant?: ButtonVariant;
    /** Sends the request with the trimmed note; a rejection is shown inline via `getApiErrorMessage`. */
    onSubmit: (note: string) => Promise<R>;
    onSuccess: (result: R) => void;
    onCancel: () => void;
}

/** Dialog body with one required note/reason (reject, phone override, conversion review). */
export function NoteForm<R>({ children, label, submitLabel, maxLength, variant, onSubmit, onSuccess, onCancel }: NoteFormProps<R>) {
    const validate = useCallback(
        (values: NoteFormValues) => compactErrors<NoteFormValues>({ note: requiredText(values.note, maxLength) }),
        [maxLength],
    );
    const form = useAdminForm<NoteFormValues>(() => ({ note: '' }), validate);
    const mutation = useMutation(onSubmit, getAdminApiErrorMessage);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (mutation.isPending || !form.validateAll()) return;
        const result = await mutation.run(form.values.note.trim());
        if (result.ok) onSuccess(result.data);
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {children}
            <TextAreaField
                name="note"
                label={label}
                value={form.values.note}
                onValueChange={form.setText}
                error={form.errorText('note')}
                maxLength={maxLength}
                required
            />
            <FormAlert message={mutation.error} />
            <FormActions submitLabel={submitLabel} isPending={mutation.isPending} onCancel={onCancel} variant={variant} />
        </form>
    );
}
