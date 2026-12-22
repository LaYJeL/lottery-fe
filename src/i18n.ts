import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import ru from './locales/ru.json';
import ua from './locales/ua.json';

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            ru: { translation: ru },
            ua: { translation: ua }
        },
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false
        }
    });

/** Screen readers and hyphenation follow the page language; `ua` is this app's own code for Ukrainian (`uk`). */
const setPageLanguage = (language: string) => {
    document.documentElement.lang = language === 'ua' ? 'uk' : language;
};
setPageLanguage(i18n.language);
i18n.on('languageChanged', setPageLanguage);

export default i18n;
