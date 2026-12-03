import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import { FormAlert } from '../common/FormAlert';
import { FormActions } from './form/FormActions';
import { OfferFormFields } from './OfferFormFields';
import { adminOfferService } from '../../api/adminOfferService';
import { useAdminForm } from '../../hooks/useAdminForm';
import { useMutation } from '../../hooks/useMutation';
import type { AdminNetworkDto, AdminOfferDto } from '../../types/admin';
import { getAdminApiErrorMessage } from '../../utils/apiErrorMessage';
import {
    emptyOfferForm, offerToForm, toCreateOfferRequest, toUpdateOfferRequest, validateOfferForm, type OfferFormValues,
} from '../../utils/offerForm';

interface OfferFormModalProps {
    isOpen: boolean;
    /** Offer being edited; null creates a new one. */
    offer: AdminOfferDto | null;
    networks: AdminNetworkDto[];
    /** Preselected network for a new offer (the page's network filter), or ''. */
    defaultNetworkId: string;
    onClose: () => void;
    /** Receives the saved offer incl. the server-computed `maxRewardPoints`. */
    onSaved: (offer: AdminOfferDto) => void;
}

export function OfferFormModal({ isOpen, offer, networks, defaultNetworkId, onClose, onSaved }: OfferFormModalProps) {
    const { t } = useTranslation();
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={offer ? t('admin.offers.edit') : t('admin.offers.create')} size="xl">
            {isOpen && (
                <OfferForm key={offer?.id ?? 'new'} offer={offer} networks={networks} defaultNetworkId={defaultNetworkId} onClose={onClose} onSaved={onSaved} />
            )}
        </Modal>
    );
}

type OfferFormProps = Omit<OfferFormModalProps, 'isOpen'>;

function OfferForm({ offer, networks, defaultNetworkId, onClose, onSaved }: OfferFormProps) {
    const { t } = useTranslation();
    const form = useAdminForm<OfferFormValues>(() => (offer ? offerToForm(offer) : emptyOfferForm(defaultNetworkId)), validateOfferForm);
    const mutation = useMutation(
        (values: OfferFormValues) => (offer
            ? adminOfferService.update(offer.id, toUpdateOfferRequest(values))
            : adminOfferService.create(toCreateOfferRequest(values))),
        getAdminApiErrorMessage,
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (mutation.isPending || !form.validateAll()) return;
        const result = await mutation.run(form.values);
        if (result.ok) onSaved(result.data);
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <OfferFormFields form={form} networks={networks} offer={offer} />
            <FormAlert message={mutation.error} />
            <FormActions submitLabel={t('common.save')} isPending={mutation.isPending} onCancel={onClose} />
        </form>
    );
}
