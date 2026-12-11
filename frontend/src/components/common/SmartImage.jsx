import { useState } from "react";
import styles from "../../styles/components/common/smartImage.module.css";
import { PLACEHOLDER_IMAGE, srcSetFrom } from "../../utils/images";

/**
 * <img> with lazy loading, responsive WebP sources, a soft placeholder while it
 * loads and a fallback when the image is missing or broken.
 *
 * Pass `item` (a product or category from the API) or an explicit `src`.
 * `sizes` tells the browser how wide the image is drawn so it can pick the
 * smallest variant that still looks sharp. Use `priority` only for the
 * main image above the fold.
 */
export default function SmartImage({
    item,
    src,
    alt = "",
    sizes = "(max-width: 600px) 100vw, 300px",
    className = "",
    priority = false,
    width,
    height,
}) {
    const original = src ?? item?.image_url ?? null;
    const srcSet = src ? undefined : srcSetFrom(item?.image_variants);

    const [failedSrc, setFailedSrc] = useState(null);
    const [loadedSrc, setLoadedSrc] = useState(null);

    const broken = !original || failedSrc === original;
    const finalSrc = broken ? PLACEHOLDER_IMAGE : original;
    const loaded = broken || loadedSrc === original;

    return (
        <img
            src={finalSrc}
            srcSet={broken ? undefined : srcSet}
            sizes={broken || !srcSet ? undefined : sizes}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            fetchPriority={priority ? "high" : "auto"}
            onLoad={() => setLoadedSrc(original)}
            onError={() => setFailedSrc(original)}
            className={`${styles.image} ${loaded ? styles.loaded : ""} ${className}`}
        />
    );
}
