import { useTranslation } from 'react-i18next';
import { ShieldCheck, User } from 'lucide-react';
import { VerificationLevel, type UserProfileDto } from '../../types/user';
import type { WalletDto } from '../../types/wallet';
import { features } from '../../config/features';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';
import { HexTile } from '../brand/HexTile';

interface ProfileHeaderProps {
    user: UserProfileDto;
    wallet: WalletDto | null;
}

interface Fact {
    label: string;
    value: string;
}

export function ProfileHeader({ user, wallet }: ProfileHeaderProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
    const initials = [user.firstName, user.lastName].map(name => name?.charAt(0) ?? '').join('');

    const facts: Fact[] = [
        { label: t('tasks.reputation'), value: fmt.points(user.reputation) },
        { label: t('profile.tasksCompleted'), value: fmt.points(user.tasksCompleted) },
        ...(features.legacyMoney ? [{ label: t('profile.balance'), value: `$${wallet?.balance?.toFixed(2) || '0.00'}` }] : []),
        { label: t('profile.memberSince'), value: fmt.date(user.createdAt) },
        { label: t('profile.accountStatus'), value: t(`profile.accountStatuses.${user.accountStatus}`) },
    ];

    return (
        <section className={`${ui.hero} flex flex-col gap-6 sm:flex-row sm:items-center`}>
            <HexTile tone="night" className="h-24 w-24">
                {initials ? <span className="font-display text-2xl font-semibold">{initials}</span> : <User size={36} />}
            </HexTile>
            <div className="min-w-0 flex-1">
                <h2 className="flex items-center gap-2 text-2xl font-semibold">
                    <span className="min-w-0 break-words">{fullName || user.displayName || t('dashboard.defaultName')}</span>
                    {user.verificationLevel === VerificationLevel.VERIFIED && (
                        <ShieldCheck size={22} className="shrink-0 text-green-300" role="img" aria-label={t('profile.verification.verified')} />
                    )}
                </h2>
                <p className="mt-1 break-all text-indigo-100">{user.email}</p>
                <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-4">
                    {facts.map(fact => (
                        <div key={fact.label}>
                            <dt className="text-sm text-indigo-100">{fact.label}</dt>
                            <dd className="mt-0.5 font-semibold tabular-nums">{fact.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
