import type {
    AdminNetworkDto, CreateNetworkRequest, GenericPostbackConfig, GenericSignatureMode, NetworkAdapterType, NetworkPostbackMode,
    UpdateNetworkRequest,
} from '../types/admin';
import { fractionToPercent, isIpOrCidr, percentToFraction } from './admin';
import {
    blankToNull, compactErrors, CURRENCY_CODE, integerInRange, matches, parseDecimal, parseInteger, positiveDecimal, requiredText,
    splitList, type FieldError, type FieldErrors,
} from './formValidation';

/** Flat form state; the GENERIC postback config fields live next to the network fields. */
export interface NetworkFormValues {
    code: string;
    name: string;
    adapterType: NetworkAdapterType;
    secretRef: string;
    allowedIps: string;
    payoutCurrency: string;
    marginPercent: string;
    holdDays: string;
    maxPayoutPerConversion: string;
    postbackMode: NetworkPostbackMode;
    active: boolean;
    clickIdParam: string;
    txnIdParam: string;
    payoutParam: string;
    currencyParam: string;
    statusParam: string;
    approvedValues: string;
    pendingValues: string;
    reversedValues: string;
    signatureMode: GenericSignatureMode;
    signatureParam: string;
    redactParams: string;
}

export const ADAPTER_TYPES: NetworkAdapterType[] = ['GENERIC', 'BITLABS', 'CPX_RESEARCH'];
export const POSTBACK_MODES: NetworkPostbackMode[] = ['ACTIVE', 'QUARANTINE', 'DISABLED'];
/** `HMAC_SHA256` is the default in the admin form (spec 5.4). */
export const SIGNATURE_MODES: GenericSignatureMode[] = ['HMAC_SHA256', 'TOKEN'];

const SLUG = /^[a-z0-9]{2,32}$/;
const PARAM = /^[A-Za-z0-9_]{1,64}$/;
const MAX_NAME = 120;
const MAX_HOLD_DAYS = 180;

/**
 * Documented server defaults (`app.points.min-margin` / `max-margin` / `min-hold-days`, spec 3), shown as hints only:
 * the bounds are server config, so the client keeps its looser checks and the server decides.
 */
export const SERVER_DEFAULT_MARGIN_PERCENT = { min: 20, max: 50 } as const;
export const SERVER_DEFAULT_HOLD_DAYS = { min: 7, max: MAX_HOLD_DAYS } as const;

const GENERIC_DEFAULTS = {
    clickIdParam: '', txnIdParam: '', payoutParam: '', currencyParam: '', statusParam: '',
    approvedValues: '', pendingValues: '', reversedValues: '', signatureMode: 'HMAC_SHA256' as GenericSignatureMode,
    signatureParam: '', redactParams: '',
};

export const emptyNetworkForm = (): NetworkFormValues => ({
    code: '', name: '', adapterType: 'GENERIC', secretRef: '', allowedIps: '', payoutCurrency: 'USD', marginPercent: '30',
    holdDays: '30', maxPayoutPerConversion: '', postbackMode: 'ACTIVE', active: true, ...GENERIC_DEFAULTS,
});

const joinList = (values: string[]): string => values.join(', ');

export function networkToForm(network: AdminNetworkDto): NetworkFormValues {
    const config = network.postbackConfig;
    return {
        code: network.code,
        name: network.name,
        adapterType: network.adapterType,
        secretRef: network.secretRef,
        allowedIps: network.allowedIps.join('\n'),
        payoutCurrency: network.payoutCurrency,
        marginPercent: String(fractionToPercent(network.platformMargin)),
        holdDays: String(network.holdDays),
        maxPayoutPerConversion: String(network.maxPayoutPerConversion),
        postbackMode: network.postbackMode,
        active: network.active,
        ...(config ? {
            clickIdParam: config.clickIdParam,
            txnIdParam: config.txnIdParam,
            payoutParam: config.payoutParam ?? '',
            currencyParam: config.currencyParam ?? '',
            statusParam: config.statusParam ?? '',
            approvedValues: joinList(config.approvedValues),
            pendingValues: joinList(config.pendingValues),
            reversedValues: joinList(config.reversedValues),
            signatureMode: config.signatureMode,
            signatureParam: config.signatureParam,
            redactParams: joinList(config.redactParams),
        } : GENERIC_DEFAULTS),
    };
}

/** One allowed IP / CIDR per line (commas are accepted too). */
export const parseAllowedIps = (value: string): string[] => splitList(value);

/** TOKEN signatures are only accepted from allow-listed IPs; the form shows a hint, the backend enforces it (spec 9.2). */
export const tokenNeedsIps = (values: Pick<NetworkFormValues, 'adapterType' | 'signatureMode' | 'allowedIps'>): boolean =>
    values.adapterType === 'GENERIC' && values.signatureMode === 'TOKEN' && parseAllowedIps(values.allowedIps).length === 0;

const err = (name: string): FieldError => ({ key: `admin.validation.${name}` });

function marginError(value: string): FieldError | undefined {
    if (value.trim() === '') return err('required');
    const percent = parseDecimal(value);
    return percent !== null && percent >= 0 && percent < 100 ? undefined : err('marginRange');
}

/** The CPX hash covers only the transaction id, so the backend accepts CPX networks only with an IP allowlist. */
function allowedIpsError(values: NetworkFormValues): FieldError | undefined {
    const ips = parseAllowedIps(values.allowedIps);
    if (values.adapterType === 'CPX_RESEARCH' && ips.length === 0) return { key: 'admin.networks.cpxNeedsIps' };
    return ips.every(isIpOrCidr) ? undefined : { key: 'admin.networks.ipInvalid' };
}

function optionalParam(value: string): FieldError | undefined {
    return value.trim() === '' || PARAM.test(value.trim()) ? undefined : err('paramName');
}

export function validateNetworkForm(values: NetworkFormValues): FieldErrors<NetworkFormValues> {
    const generic = values.adapterType === 'GENERIC';
    return compactErrors<NetworkFormValues>({
        code: matches(values.code, SLUG, 'slug'),
        name: requiredText(values.name, MAX_NAME),
        secretRef: matches(values.secretRef, SLUG, 'slug'),
        allowedIps: allowedIpsError(values),
        payoutCurrency: matches(values.payoutCurrency, CURRENCY_CODE, 'currency'),
        marginPercent: marginError(values.marginPercent),
        holdDays: integerInRange(values.holdDays, 1, MAX_HOLD_DAYS),
        maxPayoutPerConversion: positiveDecimal(values.maxPayoutPerConversion),
        ...(generic ? {
            clickIdParam: matches(values.clickIdParam, PARAM, 'paramName'),
            txnIdParam: matches(values.txnIdParam, PARAM, 'paramName'),
            payoutParam: optionalParam(values.payoutParam),
            currencyParam: optionalParam(values.currencyParam),
            statusParam: optionalParam(values.statusParam),
            signatureParam: matches(values.signatureParam, PARAM, 'paramName'),
        } : {}),
    });
}

function toPostbackConfig(values: NetworkFormValues): GenericPostbackConfig | null {
    if (values.adapterType !== 'GENERIC') return null;
    return {
        clickIdParam: values.clickIdParam.trim(),
        txnIdParam: values.txnIdParam.trim(),
        payoutParam: blankToNull(values.payoutParam),
        currencyParam: blankToNull(values.currencyParam),
        statusParam: blankToNull(values.statusParam),
        approvedValues: splitList(values.approvedValues),
        pendingValues: splitList(values.pendingValues),
        reversedValues: splitList(values.reversedValues),
        signatureMode: values.signatureMode,
        signatureParam: values.signatureParam.trim(),
        redactParams: splitList(values.redactParams),
    };
}

/** Update body from validated values; margin percent → fraction (14.1 → 0.141, spec 11.1). */
export const toUpdateNetworkRequest = (values: NetworkFormValues): UpdateNetworkRequest => ({
    name: values.name.trim(),
    secretRef: values.secretRef.trim(),
    allowedIps: parseAllowedIps(values.allowedIps),
    payoutCurrency: values.payoutCurrency.trim(),
    platformMargin: percentToFraction(parseDecimal(values.marginPercent) ?? 0),
    holdDays: parseInteger(values.holdDays) ?? 0,
    maxPayoutPerConversion: parseDecimal(values.maxPayoutPerConversion) ?? 0,
    postbackMode: values.postbackMode,
    active: values.active,
    postbackConfig: toPostbackConfig(values),
});

export const toCreateNetworkRequest = (values: NetworkFormValues): CreateNetworkRequest => ({
    code: values.code.trim(),
    adapterType: values.adapterType,
    ...toUpdateNetworkRequest(values),
});
