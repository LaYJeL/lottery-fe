import { useKeycloak } from '@react-keycloak/web';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { userService } from '../api/userService';
import { type UserProfileDto } from '../types/user';
import { walletService } from '../api/walletService';
import type { WalletDto } from '../types/wallet';
import type { ProfileUpdateError } from '../components/profile/ProfileEditModal';
import { features } from '../config/features';
import { usePhoneVerification } from '../hooks/usePhoneVerification';
import { getApiErrorMessage, hasErrorCode } from '../utils/apiErrorMessage';
import { buildProfileUpdate, toCountryCode, type ProfileFormData } from '../utils/profile';
import { requestReauth } from '../utils/reauth';
import { PageHeader } from '../components/common/PageHeader';
import { SkeletonRows } from '../components/common/Skeletons';
import { ErrorState } from '../components/common/StateMessages';
import { ui } from '../styles/classes';
import {
    ProfileHeader,
    ProfileStats,
    ProfileInfoCard,
    ProfileEditModal,
    VerificationStatus
} from '../components/profile';

const ProfilePage = () => {
    const { keycloak } = useKeycloak();
    const { t } = useTranslation();

    const [user, setUser] = useState<UserProfileDto | null>(null);
    const [loadError, setLoadError] = useState<unknown>(null);
    const [wallet, setWallet] = useState<WalletDto | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<ProfileUpdateError | null>(null);
    const [formData, setFormData] = useState<ProfileFormData>({
        firstName: '',
        lastName: '',
        middleName: '',
        phoneNumber: '',
        country: '',
        displayName: '',
        birthDate: ''
    });
    const [emailResetState, setEmailResetState] = useState({
        isEditing: false,
        email: '',
        isLoading: false,
        error: ''
    });

    const fetchProfile = useCallback(async () => {
        if (keycloak.authenticated) {
            await userService.getProfile()
                .then(data => {
                    setUser(data);
                    setLoadError(null);

                    let formattedBirthDate = '';
                    if (data.birthDate) {
                        try {
                            const date = new Date(data.birthDate);
                            if (!isNaN(date.getTime())) {
                                formattedBirthDate = date.toISOString().split('T')[0];
                            }
                        } catch {
                            // Invalid birth date format
                        }
                    }

                    setFormData({
                        firstName: data.firstName || '',
                        lastName: data.lastName || '',
                        middleName: data.middleName || '',
                        phoneNumber: data.phoneNumber || '',
                        // Only ISO alpha-2 codes are valid (spec 4.9); legacy names show as unset.
                        country: toCountryCode(data.country),
                        displayName: data.displayName || '',
                        birthDate: formattedBirthDate
                    });
                })
                .catch(setLoadError);
        }
    }, [keycloak.authenticated]);

    const fetchWallet = useCallback(() => {
        // Legacy wallet balance is frozen and hidden unless the legacy flag is on (spec 11.6).
        if (features.legacyMoney && keycloak.authenticated) {
            walletService.getWalletDetails()
                .then(data => setWallet(data))
                .catch(() => { /* Failed to fetch wallet */ });
        }
    }, [keycloak.authenticated]);

    const phoneVerification = usePhoneVerification(fetchProfile);

    useEffect(() => {
        void fetchProfile();
        fetchWallet();
    }, [fetchProfile, fetchWallet]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdating(true);
        setUpdateError(null);
        try {
            const update = buildProfileUpdate(formData, user?.phoneNumber);
            await userService.updateProfile(update);
            // A code sent to the previous number is useless for the new one.
            if (update.phoneNumber !== undefined) phoneVerification.reset();
            await fetchProfile();
            setIsEditModalOpen(false);
        } catch (err) {
            setUpdateError(hasErrorCode(err, 'REAUTH_REQUIRED')
                ? { reauth: true, message: t('profile.reauthRequired') }
                : { reauth: false, message: getApiErrorMessage(err, t) });
        } finally {
            setIsUpdating(false);
        }
    };

    const openEditModal = () => {
        setUpdateError(null);
        setIsEditModalOpen(true);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleToggleNotifications = async () => {
        if (!user) return;
        const newValue = !user.emailNotifications;
        setUser({ ...user, emailNotifications: newValue });

        try {
            await userService.updateProfile({ emailNotifications: newValue });
            await fetchProfile();
        } catch {
            setUser({ ...user, emailNotifications: !newValue });
        }
    };

    const handleUpdateEmail = async () => {
        setEmailResetState(prev => ({ ...prev, isLoading: true, error: '' }));
        try {
            await userService.updateEmail(emailResetState.email);
            await fetchProfile();
            setEmailResetState({ isEditing: false, email: '', isLoading: false, error: '' });
        } catch (err) {
            setEmailResetState(prev => ({ ...prev, error: getApiErrorMessage(err, t) }));
        } finally {
            setEmailResetState(prev => ({ ...prev, isLoading: false }));
        }
    };

    if (!user) {
        return (
            <div className={ui.page}>
                <PageHeader title={t('nav.profile')} subtitle={t('profile.subtitle')} />
                {loadError != null ? <ErrorState message={getApiErrorMessage(loadError, t)} onRetry={fetchProfile} /> : <div className={ui.card}><SkeletonRows /></div>}
            </div>
        );
    }

    return (
        <div className={ui.page}>
            <PageHeader title={t('nav.profile')} subtitle={t('profile.subtitle')} />
            <div className="flex flex-col gap-4">
                <ProfileHeader user={user} wallet={wallet} />
                <ProfileStats user={user} />
                <ProfileInfoCard
                    user={user}
                    emailResetState={emailResetState}
                    onEditProfile={openEditModal}
                    onEmailEditStart={() => setEmailResetState({ isEditing: true, email: user.email, isLoading: false, error: '' })}
                    onEmailEditCancel={() => setEmailResetState(prev => ({ ...prev, isEditing: false }))}
                    onEmailChange={(email) => setEmailResetState(prev => ({ ...prev, email }))}
                    onEmailSave={handleUpdateEmail}
                    onToggleNotifications={handleToggleNotifications}
                />
                <ProfileEditModal
                    isOpen={isEditModalOpen}
                    user={user}
                    formData={formData}
                    isUpdating={isUpdating}
                    updateError={updateError}
                    verificationState={phoneVerification.state}
                    onClose={() => setIsEditModalOpen(false)}
                    onSubmit={handleUpdate}
                    onInputChange={handleInputChange}
                    onSelectChange={handleSelectChange}
                    onSendVerification={phoneVerification.send}
                    onConfirmVerification={phoneVerification.confirm}
                    onVerificationCodeChange={phoneVerification.changeCode}
                    onReauth={requestReauth}
                />
                <VerificationStatus user={user} onEditProfile={openEditModal} />
            </div>
        </div>
    );
};

export default ProfilePage;
