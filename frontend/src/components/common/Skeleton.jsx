import styles from "../../styles/components/common/skeleton.module.css";

/** Grey shimmering placeholders shown while content loads. */
export function SkeletonCard({ variant = "product" }) {
    return (
        <div className={`${styles.card} ${styles[variant] ?? ""}`} aria-hidden="true">
            <div className={`${styles.block} ${styles.image}`} />
            <div className={`${styles.block} ${styles.line} ${styles.title}`} />
            <div className={`${styles.block} ${styles.line}`} />
            <div className={`${styles.block} ${styles.line} ${styles.short}`} />
            {variant === "product" && <div className={`${styles.block} ${styles.button}`} />}
        </div>
    );
}

export function SkeletonGrid({ count = 8, variant = "product", className = "" }) {
    return (
        <div className={className} role="status" aria-label="Loading">
            {Array.from({ length: count }, (_, i) => (
                <SkeletonCard key={i} variant={variant} />
            ))}
        </div>
    );
}
