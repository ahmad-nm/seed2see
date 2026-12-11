export function formatDate(value, options = { day: "numeric", month: "long", year: "numeric" }) {
    if (!value) return "";

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", options);
}

export function formatPrice(value) {
    return `$${Number(value ?? 0).toFixed(2)}`;
}
