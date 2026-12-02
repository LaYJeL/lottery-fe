import { useTranslation } from 'react-i18next';

interface OfferwallFrameProps {
    url: string;
}

/**
 * Third-party offerwall in a sandbox WITHOUT `allow-top-navigation`: the provider
 * page can open offers in new tabs but can never navigate the app window (spec 11.6).
 * Callers must pass an https URL (checked with `isHttpsUrl`).
 */
export function OfferwallFrame({ url }: OfferwallFrameProps) {
    const { t } = useTranslation();
    return (
        <iframe
            src={url}
            title={t('offerwall.iframeTitle')}
            className="w-full h-[80vh] rounded-xl border-0 bg-white"
            allow="clipboard-write"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="no-referrer"
        />
    );
}
