import { useSettings } from "../contexts/SettingsContext";

export function useCurrencyFormatter() {
    const { settings } = useSettings();
    const currency = settings.currency || "USD";

    const format = (value, opts = {}) =>
        new Intl.NumberFormat(undefined, {
            style: "currency",
            currency,
            maximumFractionDigits: opts.maximumFractionDigits ?? 0,
            ...opts,
        }).format(value || 0);

    const symbol = new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    })
        .formatToParts(0)
        .find((p) => p.type === "currency")?.value || "$";

    return { format, symbol, currency };
}
