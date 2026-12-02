import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { offerService } from '../api/offerService';
import { getApiErrorMessage } from '../utils/apiErrorMessage';
import { isHttpsUrl } from '../utils/safeUrl';

export interface UseOfferClickReturn {
    pendingOfferId: string | null;
    /** Set when the browser blocked the new tab; the page shows it in a Modal. */
    blockedUrl: string | null;
    clearBlockedUrl: () => void;
    startOffer: (offerId: string) => Promise<void>;
}

/**
 * Popup-safe offer click flow (spec 11.6): the tab is opened synchronously in
 * the click handler (so it is not treated as an unsolicited popup), then
 * pointed at the tracking URL once the backend has recorded the click.
 */
export function useOfferClick(onError: (message: string) => void): UseOfferClickReturn {
    const { t } = useTranslation();
    const [pendingOfferId, setPendingOfferId] = useState<string | null>(null);
    const [blockedUrl, setBlockedUrl] = useState<string | null>(null);

    const startOffer = useCallback(async (offerId: string) => {
        const popup = window.open('about:blank', '_blank');
        setPendingOfferId(offerId);
        try {
            const { redirectUrl } = await offerService.clickOffer(offerId);
            if (!isHttpsUrl(redirectUrl)) {
                popup?.close();
                onError(t('offers.invalidLink'));
                return;
            }
            if (popup) {
                popup.opener = null;
                popup.location.href = redirectUrl;
            } else {
                setBlockedUrl(redirectUrl);
            }
        } catch (err) {
            popup?.close();
            onError(getApiErrorMessage(err, t));
        } finally {
            setPendingOfferId(null);
        }
    }, [onError, t]);

    const clearBlockedUrl = useCallback(() => setBlockedUrl(null), []);

    return { pendingOfferId, blockedUrl, clearBlockedUrl, startOffer };
}
