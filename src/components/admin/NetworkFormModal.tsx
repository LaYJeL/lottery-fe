import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import { FormAlert } from '../common/FormAlert';
import { FormActions } from './form/FormActions';
import { GenericConfigFields } from './GenericConfigFields';
import { NetworkBaseFields } from './NetworkBaseFields';
import { adminNetworkService } from '../../api/adminNetworkService';
import { useAdminForm } from '../../hooks/useAdminForm';
import { useMutation } from '../../hooks/useMutation';
import type { AdminNetworkDto } from '../../types/admin';
import { getAdminApiErrorMessage } from '../../utils/apiErrorMessage';
import {
    emptyNetworkForm, networkToForm, toCreateNetworkRequest, tokenNeedsIps, toUpdateNetworkRequest, validateNetworkForm,
    type NetworkFormValues,
} from '../../utils/networkForm';

interface NetworkFormModalProps {
    isOpen: boolean;
    /** Network being edited; null creates a new one. */
    network: AdminNetworkDto | null;
    onClose: () => void;
    onSaved: (network: AdminNetworkDto) => void;
}

export function NetworkFormModal({ isOpen, network, onClose, onSaved }: NetworkFormModalProps) {
    const { t } = useTranslation();
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={network ? t('admin.networks.edit') : t('admin.networks.create')} size="xl">
            {isOpen && <NetworkForm key={network?.id ?? 'new'} network={network} onClose={onClose} onSaved={onSaved} />}
        </Modal>
    );
}

interface NetworkFormProps {
    network: AdminNetworkDto | null;
    onClose: () => void;
    onSaved: (network: AdminNetworkDto) => void;
}

function NetworkForm({ network, onClose, onSaved }: NetworkFormProps) {
    const { t } = useTranslation();
    const form = useAdminForm<NetworkFormValues>(() => (network ? networkToForm(network) : emptyNetworkForm()), validateNetworkForm);
    const mutation = useMutation(
        (values: NetworkFormValues) => (network
            ? adminNetworkService.update(network.id, toUpdateNetworkRequest(values))
            : adminNetworkService.create(toCreateNetworkRequest(values))),
        getAdminApiErrorMessage,
    );
    const { values, errorText, setText, setFlag } = form;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (mutation.isPending || !form.validateAll()) return;
        const result = await mutation.run(values);
        if (result.ok) onSaved(result.data);
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <NetworkBaseFields values={values} errorText={errorText} setText={setText} setFlag={setFlag} isEdit={network !== null} />
            {values.adapterType === 'GENERIC' && (
                <GenericConfigFields values={values} errorText={errorText} setText={setText} showTokenHint={tokenNeedsIps(values)} />
            )}
            <FormAlert message={mutation.error} />
            <FormActions submitLabel={t('common.save')} isPending={mutation.isPending} onCancel={onClose} />
        </form>
    );
}
