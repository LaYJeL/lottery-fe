import type { ReactNode } from 'react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, Calendar, Mail, MapPin, Pencil, Phone, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { UserProfileDto } from '../../types/user';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';
import { HexTile } from '../brand/HexTile';
import { Button } from '../ui/Button';
import { Switch } from '../ui/Switch';
import { EmailEditForm, type EmailResetState } from './EmailEditForm';

interface ProfileInfoCardProps {
    user: UserProfileDto;
    emailResetState: EmailResetState;
    onEditProfile: () => void;
    onEmailEditStart: () => void;
    onEmailEditCancel: () => void;
    onEmailChange: (email: string) => void;
    onEmailSave: () => void;
    onToggleNotifications: () => void;
}

interface InfoRowProps {
    icon: LucideIcon;
    label: string;
    labelId?: string;
    children: ReactNode;
    action?: ReactNode;
}

function InfoRow({ icon: Icon, label, labelId, children, action }: InfoRowProps) {
    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 last:pb-0">
            <HexTile tone="neutral"><Icon size={18} /></HexTile>
            <div className="min-w-0 flex-1">
                <p id={labelId} className="text-sm text-slate-400">{label}</p>
                <div className="break-words text-white">{children}</div>
            </div>
            {action}
        </div>
    );
}

export function ProfileInfoCard({
    user,
    emailResetState,
    onEditProfile,
    onEmailEditStart,
    onEmailEditCancel,
    onEmailChange,
    onEmailSave,
    onToggleNotifications,
}: ProfileInfoCardProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const notificationsId = useId();
    const notSet = <span className="text-slate-400">{t('profile.notSet')}</span>;
    const fullName = [user.firstName, user.lastName, user.middleName].filter(Boolean).join(' ');

    return (
        <section className={ui.card}>
            <div className="flex items-center justify-between gap-4">
                <h2 className={ui.sectionTitle}>{t('profile.infoTitle')}</h2>
                <Button size="sm" variant="secondary" leftIcon={<Pencil size={14} aria-hidden="true" />} onClick={onEditProfile}>{t('profile.editTitle')}</Button>
            </div>
            <div className="mt-2 divide-y divide-white/8">
                <InfoRow icon={User} label={t('profile.fullName')}>{fullName || notSet}</InfoRow>
                <InfoRow
                    icon={Mail}
                    label={t('profile.email')}
                    action={!emailResetState.isEditing && (
                        <button type="button" className={ui.smallButton} aria-label={t('profile.editEmail')} onClick={onEmailEditStart}>{t('profile.edit')}</button>
                    )}
                >
                    {emailResetState.isEditing
                        ? <EmailEditForm state={emailResetState} onChange={onEmailChange} onCancel={onEmailEditCancel} onSave={onEmailSave} />
                        : <span className="break-all">{user.email}</span>}
                </InfoRow>
                <InfoRow icon={Phone} label={t('profile.phone')}>{user.phoneNumber || notSet}</InfoRow>
                <InfoRow icon={Calendar} label={t('profile.birthDate')}>{user.birthDate ? fmt.date(user.birthDate) : notSet}</InfoRow>
                <InfoRow icon={MapPin} label={t('profile.country')}>
                    {user.country ? t(`countries.${user.country}`, { defaultValue: user.country }) : notSet}
                </InfoRow>
                <InfoRow
                    icon={Bell}
                    label={t('profile.notifications')}
                    labelId={notificationsId}
                    action={<Switch isOn={user.emailNotifications} labelledBy={notificationsId} onToggle={onToggleNotifications} />}
                >
                    {t('profile.notificationsText')}
                </InfoRow>
            </div>
        </section>
    );
}
