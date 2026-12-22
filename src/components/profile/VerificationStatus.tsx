import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Shield, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { VerificationLevel, type UserOnboardingDto, type UserProfileDto } from '../../types/user';
import { features } from '../../config/features';
import { ui } from '../../styles/classes';
import { HexTile } from '../brand/HexTile';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface VerificationStatusProps {
    user: UserProfileDto;
    onEditProfile: () => void;
}

interface StatusRowProps {
    icon: LucideIcon;
    title: string;
    isDone: boolean;
    doneLabel: string;
    children: ReactNode;
    action?: ReactNode;
}

function StatusRow({ icon: Icon, title, isDone, doneLabel, children, action }: StatusRowProps) {
    return (
        <li className="flex flex-wrap items-start gap-x-4 gap-y-3 py-4 last:pb-0">
            <HexTile tone={isDone ? 'success' : 'warning'}><Icon size={18} /></HexTile>
            <div className="min-w-0 flex-1">
                <p className="font-medium text-white">{title}</p>
                <div className="text-sm text-slate-400">{children}</div>
            </div>
            {isDone ? <Badge variant="success">{doneLabel}</Badge> : action}
        </li>
    );
}

function missingSteps(status: UserOnboardingDto | undefined): string[] {
    const steps: string[] = [];
    if (!status?.firstNamePresent) steps.push('profile.verification.missing.firstName');
    if (!status?.lastNamePresent) steps.push('profile.verification.missing.lastName');
    if (!status?.countryPresent) steps.push('profile.verification.missing.country');
    if (!status?.phonePresent) steps.push('profile.verification.missing.phone');
    else if (!status.phoneVerified) steps.push('profile.verification.missing.phoneConfirmation');
    if (!status?.emailPresent) steps.push('profile.verification.missing.email');
    // Payment methods belong to the frozen legacy wallet (spec 11.6).
    if (features.legacyMoney && !status?.paymentMethodPresent) steps.push('profile.verification.missing.paymentMethod');
    return steps;
}

export function VerificationStatus({ user, onEditProfile }: VerificationStatusProps) {
    const { t } = useTranslation();
    const isEmailVerified = !!user.onboardingStatus?.emailVerified;
    const isIdentityVerified = user.verificationLevel === VerificationLevel.VERIFIED;
    const missing = missingSteps(user.onboardingStatus);

    return (
        <section className={ui.card}>
            <h2 className={ui.sectionTitle}>{t('profile.verification.title')}</h2>
            <ul className="mt-2 divide-y divide-white/8">
                <StatusRow icon={Mail} title={t('profile.email')} isDone={isEmailVerified} doneLabel={t('profile.verification.verified')}>
                    {t(isEmailVerified ? 'profile.verification.emailDone' : 'profile.verification.emailOpen')}
                </StatusRow>
                <StatusRow
                    icon={User}
                    title={t('profile.verification.personal')}
                    isDone={missing.length === 0}
                    doneLabel={t('profile.verification.complete')}
                    action={<Button size="sm" onClick={onEditProfile}>{t('profile.verification.update')}</Button>}
                >
                    {missing.length === 0 ? t('profile.verification.personalDone') : (
                        <>
                            <p>{t('profile.verification.personalOpen')}</p>
                            <ul className="mt-1 list-disc pl-5">
                                {missing.map(key => <li key={key}>{t(key)}</li>)}
                            </ul>
                        </>
                    )}
                </StatusRow>
                {/* There is no way to start an identity check yet, so the row appears only for those who passed it. */}
                {isIdentityVerified && (
                    <StatusRow icon={Shield} title={t('profile.verification.identity')} isDone doneLabel={t('profile.verification.verified')}>
                        {t('profile.verification.identityDone')}
                    </StatusRow>
                )}
            </ul>
        </section>
    );
}
