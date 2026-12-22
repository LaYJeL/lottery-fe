import type { UserProfileDto } from '../../types/user';
import { features } from '../../config/features';
import { ProfileLevel } from '../gamification/ProfileLevel';
import { LegacyProfileStats } from './LegacyProfileStats';

interface ProfileStatsProps {
    user: UserProfileDto;
}

/** The legacy tier has the same names as the points levels, so only one of the two is shown. */
export function ProfileStats({ user }: ProfileStatsProps) {
    return features.legacyMoney ? <LegacyProfileStats user={user} /> : <ProfileLevel />;
}
