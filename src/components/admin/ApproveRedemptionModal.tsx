import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import { FormAlert } from '../common/FormAlert';
import { TextAreaField, TextField } from './form/FormFields';
import { FormActions } from './form/FormActions';
import { RedemptionSummary } from './RedemptionSummary';
import { adminRedemptionService } from '../../api/adminRedemptionService';
import { useAdminForm } from '../../hooks/useAdminForm';
import { useMutation } from '../../hooks/useMutation';
import type { AdminRedemptionDto, ApproveRedemptionRequest } from '../../types/admin';
import { getAdminApiErrorMessage } from '../../utils/apiErrorMessage';
import { blankToNull, compactErrors, optionalText, type FieldErrors } from '../../utils/formValidation';

interface ApproveRedemptionModalProps {
    /** Redemption to approve; null = closed. */
    redemption: AdminRedemptionDto | null;
    onClose: () => void;
    onApproved: (redemption: AdminRedemptionDto) => void;
}

interface ApproveValues {
    voucherCode: string;
    fulfillmentReference: string;
    adminNote: string;
}

// Column sizes of redemption_requests (spec 5.6).
const MAX_VOUCHER = 512;
const MAX_REFERENCE = 255;
const MAX_NOTE = 1000;

function validateApprove(values: ApproveValues): FieldErrors<ApproveValues> {
    if (values.voucherCode.trim() === '' && values.fulfillmentReference.trim() === '') {
        return { voucherCode: { key: 'admin.redemptions.codeOrReferenceRequired' } };
    }
    return compactErrors<ApproveValues>({
        voucherCode: optionalText(values.voucherCode, MAX_VOUCHER),
        fulfillmentReference: optionalText(values.fulfillmentReference, MAX_REFERENCE),
        adminNote: optionalText(values.adminNote, MAX_NOTE),
    });
}

export function ApproveRedemptionModal({ redemption, onClose, onApproved }: ApproveRedemptionModalProps) {
    const { t } = useTranslation();
    return (
        <Modal isOpen={redemption !== null} onClose={onClose} title={t('admin.redemptions.approveTitle')} size="lg">
            {redemption && <ApproveForm key={redemption.id} redemption={redemption} onClose={onClose} onApproved={onApproved} />}
        </Modal>
    );
}

interface ApproveFormProps {
    redemption: AdminRedemptionDto;
    onClose: () => void;
    onApproved: (redemption: AdminRedemptionDto) => void;
}

function ApproveForm({ redemption, onClose, onApproved }: ApproveFormProps) {
    const { t } = useTranslation();
    const form = useAdminForm<ApproveValues>(() => ({ voucherCode: '', fulfillmentReference: '', adminNote: '' }), validateApprove);
    const mutation = useMutation(
        (req: ApproveRedemptionRequest) => adminRedemptionService.approve(redemption.id, req),
        getAdminApiErrorMessage,
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (mutation.isPending || !form.validateAll()) return;
        const result = await mutation.run({
            voucherCode: blankToNull(form.values.voucherCode),
            fulfillmentReference: blankToNull(form.values.fulfillmentReference),
            adminNote: blankToNull(form.values.adminNote),
        });
        if (result.ok) onApproved(result.data);
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <RedemptionSummary redemption={redemption} />
            <TextField
                name="voucherCode"
                label={t('admin.redemptions.voucherCode')}
                value={form.values.voucherCode}
                onValueChange={form.setText}
                error={form.errorText('voucherCode')}
                maxLength={MAX_VOUCHER}
                autoComplete="off"
                className="font-mono"
            />
            <TextField
                name="fulfillmentReference"
                label={t('admin.redemptions.reference')}
                value={form.values.fulfillmentReference}
                onValueChange={form.setText}
                error={form.errorText('fulfillmentReference')}
                maxLength={MAX_REFERENCE}
                autoComplete="off"
            />
            <TextAreaField
                name="adminNote"
                label={t('admin.redemptions.note')}
                value={form.values.adminNote}
                onValueChange={form.setText}
                error={form.errorText('adminNote')}
                maxLength={MAX_NOTE}
            />
            <FormAlert message={mutation.error} />
            <FormActions submitLabel={t('admin.redemptions.approve')} isPending={mutation.isPending} onCancel={onClose} variant="success" />
        </form>
    );
}
