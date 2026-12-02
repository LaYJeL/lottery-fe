import { useId, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toIntlLocale } from '../../utils/format';
import { ui } from '../../styles/classes';

interface CountrySelectProps {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

/** Country picker whose option values are ISO-3166 alpha-2 codes and labels are translated names (spec 4.9). */
export function CountrySelect({ value, onChange }: CountrySelectProps) {
    const { t, i18n } = useTranslation();
    const id = useId();
    const locale = toIntlLocale(i18n.resolvedLanguage);

    const codes = useMemo(() => {
        const names = t('countries', { returnObjects: true }) as Record<string, string>;
        return Object.keys(names).sort((a, b) => names[a].localeCompare(names[b], locale));
    }, [t, locale]);

    return (
        <div>
            <label htmlFor={id} className={ui.label}>{t('profile.country')}</label>
            <select id={id} name="country" value={value} onChange={onChange} className={`${ui.input} cursor-pointer [&>option]:bg-slate-800`}>
                <option value="">{t('profile.selectCountry')}</option>
                {codes.map(code => (
                    <option key={code} value={code}>{t(`countries.${code}`)}</option>
                ))}
            </select>
        </div>
    );
}
