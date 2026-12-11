export const PLACEHOLDER_IMAGE = "/placeholder.svg";

/**
 * Build a srcset string from the API's image_variants:
 * [{ width: 400, url: "..." }, ...] -> "...-w400.webp 400w, ...-w800.webp 800w"
 */
export function srcSetFrom(variants) {
    if (!Array.isArray(variants) || variants.length === 0) return undefined;

    return variants.map((v) => `${v.url} ${v.width}w`).join(", ");
}

/**
 * Smallest variant that is at least `minWidth` wide (falls back to the largest one),
 * then to the original upload. Useful for CSS backgrounds that cannot use srcset.
 */
export function pickImage(item, minWidth = 800) {
    const variants = item?.image_variants;

    if (Array.isArray(variants) && variants.length > 0) {
        const match = variants.find((v) => v.width >= minWidth) ?? variants[variants.length - 1];
        return match.url;
    }

    return item?.image_url || null;
}
