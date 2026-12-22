import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { PhoneVerificationState } from '../../hooks/usePhoneVerification';
import type { UserProfileDto } from '../../types/user';
import type { ProfileFormData } from '../../utils/profile';
import { CountrySelect } from './CountrySelect';
import { PhoneVerificationField } from './PhoneVerificationField';
import { ui } from '../../styles/classes';

export interface ProfileUpdateError {
    /** true when the backend answered REAUTH_REQUIRED (phone change needs a fresh login). */
    reauth: boolean;
    message: string;
}

interface ProfileEditModalProps {
    isOpen: boolean;
    user: UserProfileDto;
    formData: ProfileFormData;
    isUpdating: boolean;
    updateError: ProfileUpdateError | null;
    verificationState: PhoneVerificationState;
    onClose: () => void;
    onSubmit: (e: React.FormEvent) => void;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSelectChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    onSendVerification: () => void;
    onConfirmVerification: () => void;
    onVerificationCodeChange: (code: string) => void;
    onReauth: () => void;
}

type TextField = 'firstName' | 'lastName' | 'middleName' | 'displayName';

const TEXT_FIELDS: { name: TextField; labelKey: string; autoComplete: string }[] = [
    { name: 'firstName', labelKey: 'profile.firstName', autoComplete: 'given-name' },
    { name: 'lastName', labelKey: 'profile.lastName', autoComplete: 'family-name' },
    { name: 'middleName', labelKey: 'profile.middleName', autoComplete: 'additional-name' },
    { name: 'displayName', labelKey: 'profile.displayName', autoComplete: 'nickname' },
];

export function ProfileEditModal({
    isOpen,
    user,
    formData,
    isUpdating,
    updateError,
    verificationState,
    onClose,
    onSubmit,
    onInputChange,
    onSelectChange,
    onSendVerification,
    onConfirmVerification,
    onVerificationCodeChange,
    onReauth,
}: ProfileEditModalProps) {
    const { t } = useTranslation();
    const idPrefix = useId();

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('profile.editTitle')} size="lg">
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {TEXT_FIELDS.map(field => (
                        <div key={field.name}>
                            <label htmlFor={`${idPrefix}-${field.name}`} className={ui.label}>{t(field.labelKey)}</label>
                            <input
                                id={`${idPrefix}-${field.name}`}
                                type="text"
                                name={field.name}
                                value={formData[field.name]}
                                onChange={onInputChange}
                                autoComplete={field.autoComplete}
                                className={ui.input}
                            />
                        </div>
                    ))}
                </div>
                <PhoneVerificationField
                    phoneNumber={formData.phoneNumber}
                    savedPhoneNumber={user.phoneNumber ?? ''}
                    isVerified={!!user.onboardingStatus?.phoneVerified}
                    verificationState={verificationState}
                    onInputChange={onInputChange}
                    onSendVerification={onSendVerification}
                    onConfirmVerification={onConfirmVerification}
                    onVerificationCodeChange={onVerificationCodeChange}
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor={`${idPrefix}-birthDate`} className={ui.label}>{t('profile.birthDate')}</label>
                        <input
                            id={`${idPrefix}-birthDate`}
                            type="date"
                            name="birthDate"
                            value={formData.birthDate || ''}
                            onChange={onInputChange}
                            className={`${ui.input} [color-scheme:dark]`}
                        />
                    </div>
                    <CountrySelect value={formData.country} onChange={onSelectChange} />
                </div>

                {updateError && (updateError.reauth ? (
                    <div role="alert" className="flex flex-col gap-3 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-4 sm:flex-row sm:items-center">
                        <ShieldCheck size={20} className="shrink-0 text-indigo-300" aria-hidden="true" />
                        <p className="flex-1 text-sm text-indigo-100">{updateError.message}</p>
                        <Button type="button" onClick={onReauth}>{t('profile.reauthButton')}</Button>
                    </div>
                ) : (
                    <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{updateError.message}</p>
                ))}

                <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button type="button" variant="secondary" onClick={onClose}>{t('common.cancel')}</Button>
                    <Button type="submit" isLoading={isUpdating} disabled={isUpdating}>{t('common.save')}</Button>
                </div>
            </form>
        </Modal>
    );
}
