import { useKeycloak } from '@react-keycloak/web';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { BrandMark } from '../components/brand/BrandMark';
import { WelcomeReward } from '../components/welcome/WelcomeReward';
import { WelcomeSteps } from '../components/welcome/WelcomeSteps';
import { Button } from '../components/ui/Button';

const REASONS = ['secure', 'reputationSystem', 'payments'] as const;

const WelcomePage = () => {
    const { keycloak } = useKeycloak();
    const { t } = useTranslation();
    const start = () => { void keycloak.login(); };

    // Clipped because the sparks may fly past the edge of a phone screen.
    return (
        <div className="overflow-x-clip">
            <div className="mx-auto w-full max-w-6xl px-4 text-white sm:px-6">
                <header className="flex h-20 items-center justify-between gap-4">
                    <p className="group inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
                        <BrandMark className="h-8 w-8" />
                        {t('nav.brand')}
                    </p>
                    <LanguageSwitcher />
                </header>

                <main>
                    <section className="grid grid-cols-1 items-center gap-12 pb-20 pt-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pb-28 lg:pt-0">
                        <div>
                            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-5xl">
                                {t('welcome.title')}
                            </h1>
                            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300 text-pretty">{t('welcome.subtitle')}</p>
                            <Button
                                size="lg"
                                className="group mt-9"
                                onClick={start}
                                rightIcon={<ArrowRight size={20} className="transition-transform duration-300 ease-out-expo motion-safe:group-hover:translate-x-1" aria-hidden="true" />}
                            >
                                {t('welcome.cta')}
                            </Button>
                        </div>
                        <WelcomeReward />
                    </section>

                    <WelcomeSteps />

                    <section className="grid grid-cols-1 gap-x-16 gap-y-8 py-20 lg:grid-cols-[1fr_1.6fr] lg:py-28">
                        <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight text-balance sm:text-3xl">{t('welcome.whyChooseUs.title')}</h2>
                        <dl className="divide-y divide-white/10">
                            {REASONS.map(reason => (
                                <div key={reason} className="grid grid-cols-1 gap-x-8 gap-y-1 py-6 first:pt-0 last:pb-0 sm:grid-cols-[14rem_1fr]">
                                    <dt className="text-lg font-semibold">{t(`welcome.whyChooseUs.${reason}.title`)}</dt>
                                    <dd className="leading-relaxed text-slate-300">{t(`welcome.whyChooseUs.${reason}.description`)}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                </main>
            </div>
        </div>
    );
};

export default WelcomePage;
