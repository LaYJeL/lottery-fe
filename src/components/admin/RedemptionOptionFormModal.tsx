import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import { FormAlert } from '../common/FormAlert';
import { CheckboxField, TextAreaField, TextField } from './form/FormFields';
import { FormActions } from './form/FormActions';
import { adminRedemptionOptionService } from '../../api/adminRedemptionOptionService';
import { useAdminForm } from '../../hooks/useAdminForm';
import { useFormatters } from '../../hooks/useFormatters';
import { useMutation } from '../../hooks/useMutation';
import type { AdminRedemptionOptionDto, UpsertRedemptionOptionRequest } from '../../types/admin';
import { getAdminApiErrorMessage } from '../../utils/apiErrorMessage';
import {
    emptyOptionForm, impliedPointsPerUnit, MAX_IMAGE_URL, MAX_OPTION_TITLE, optionToForm, toOptionRequest, validateOptionForm,
    type RedemptionOptionFormValues,
} from '../../utils/redemptionOptionForm';

interface RedemptionOptionFormModalProps {
    isOpen: boolean;
    /** Option being edited; null creates a new one. */
    option: AdminRedemptionOptionDto | null;
    onClose: () => void;
    onSaved: (option: AdminRedemptionOptionDto) => void;
}

export function RedemptionOptionFormModal({ isOpen, option, onClose, onSaved }: RedemptionOptionFormModalProps) {
    const { t } = useTranslation();
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={option ? t('admin.options.edit') : t('admin.options.create')} size="xl">
            {isOpen && <OptionForm key={option?.id ?? 'new'} option={option} onClose={onClose} onSaved={onSaved} />}
        </Modal>
    );
}

interface OptionFormProps {
    option: AdminRedemptionOptionDto | null;
    onClose: () => void;
    onSaved: (option: AdminRedemptionOptionDto) => void;
}

type UpperField = 'code' | 'faceCurrency';

function OptionForm({ option, onClose, onSaved }: OptionFormProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const form = useAdminForm<RedemptionOptionFormValues>(() => (option ? optionToForm(option) : emptyOptionForm()), validateOptionForm);
    const mutation = useMutation(
        (req: UpsertRedemptionOptionRequest) => (option
            ? adminRedemptionOptionService.update(option.id, req)
            : adminRedemptionOptionService.create(req)),
        getAdminApiErrorMessage,
    );
    const { setText, setFlag, values, errorText } = form;
    const setUpper = useCallback((name: UpperField, value: string) => setText(name, value.toUpperCase()), [setText]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (mutation.isPending || !form.validateAll()) return;
        const result = await mutation.run(toOptionRequest(values));
        if (result.ok) onSaved(result.data);
    };

    const implied = impliedPointsPerUnit(values);
    // The stored floor only applies while face value and currency are unchanged (it is computed from them server-side).
    const floor = option && Number(values.faceValue) === option.faceValue && values.faceCurrency === option.faceCurrency
        ? option.minPointsCost
        : null;
    const costHint = [
        implied !== null ? t('admin.options.impliedRate', { rate: fmt.decimal(implied) }) : null,
        floor !== null ? t('admin.options.minPointsCost', { points: fmt.points(floor) }) : null,
    ].filter(Boolean).join(' · ');

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                    name="code" label={t('admin.options.code')} value={values.code} onValueChange={setUpper} error={errorText('code')}
                    disabled={option !== null} hint={option ? t('admin.options.codeImmutable') : null} maxLength={64} autoComplete="off" className="font-mono"
                />
                <TextField name="title" label={t('admin.options.titleField')} value={values.title} onValueChange={setText} error={errorText('title')} maxLength={MAX_OPTION_TITLE} />
            </div>
            <TextAreaField name="description" label={t('admin.options.description')} value={values.description} onValueChange={setText} error={errorText('description')} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <TextField
                    name="pointsCost" label={t('admin.options.pointsCost')} value={values.pointsCost} onValueChange={setText} error={errorText('pointsCost')}
                    type="number" inputMode="numeric" min={1} step={1} hint={costHint || null}
                />
                <TextField
                    name="faceValue" label={t('admin.options.faceValue')} value={values.faceValue} onValueChange={setText} error={errorText('faceValue')}
                    type="number" inputMode="decimal" min={0} step="0.01"
                />
                <TextField
                    name="faceCurrency" label={t('admin.options.faceCurrency')} value={values.faceCurrency} onValueChange={setUpper}
                    error={errorText('faceCurrency')} maxLength={3} autoComplete="off" className="uppercase"
                />
            </div>
            <TextField
                name="imageUrl" label={t('admin.options.imageUrl')} value={values.imageUrl} onValueChange={setText} error={errorText('imageUrl')}
                type="url" inputMode="url" maxLength={MAX_IMAGE_URL} placeholder={t('admin.urlPlaceholder')}
            />
            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
                <TextField
                    name="sortOrder" label={t('admin.options.sortOrder')} value={values.sortOrder} onValueChange={setText} error={errorText('sortOrder')}
                    type="number" inputMode="numeric" step={1}
                />
                <div className="pb-3"><CheckboxField name="active" label={t('admin.options.active')} checked={values.active} onCheckedChange={setFlag} /></div>
            </div>
            <FormAlert message={mutation.error} />
            <FormActions submitLabel={t('common.save')} isPending={mutation.isPending} onCancel={onClose} />
        </form>
    );
}
