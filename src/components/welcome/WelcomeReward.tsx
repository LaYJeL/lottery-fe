import { HoneycombCard } from '../brand/HoneycombCard';
import { Burst } from '../common/Burst';
import { LevelMedal } from '../gamification/LevelMedal';
import type { UserLevel } from '../../types/gamification';

/** The medals land one after another while the card fills up; the sparks close the sequence after about three seconds. */
const MEDALS: { level: UserLevel; className: string }[] = [
    { level: 'BRONZE', className: 'h-14 w-14 sm:h-16 sm:w-16 [--delay:500ms]' },
    { level: 'SILVER', className: 'h-16 w-16 sm:h-20 sm:w-20 [--delay:900ms]' },
    { level: 'GOLD', className: 'h-20 w-20 sm:h-28 sm:w-28 [--delay:1300ms]' },
];

/** What the service is about in one picture: a gift card filled with honeycomb points and the three levels. */
export function WelcomeReward() {
    return (
        <div className="relative mx-auto w-full max-w-md pb-10 sm:pb-14 lg:max-w-none" aria-hidden="true">
            <div className="lg:-rotate-3">
                <HoneycombCard progress={1} className="shadow-2xl shadow-black/50" />
            </div>
            <div className="absolute bottom-0 right-3 flex items-end gap-1 sm:right-6 sm:gap-2">
                {MEDALS.map(({ level, className }) => (
                    <span key={level} className="relative drop-shadow-xl">
                        <LevelMedal level={level} className={className} isAnimated />
                        {level === 'GOLD' && <Burst className="text-gold-light [--reach:90px] [--delay:1700ms]" />}
                    </span>
                ))}
            </div>
        </div>
    );
}
