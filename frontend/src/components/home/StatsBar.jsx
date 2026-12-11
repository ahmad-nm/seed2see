import { useEffect, useState } from "react";
import useReveal from "../../hooks/useReveal";
import styles from "../../styles/components/home/StatsBar.module.css";

const ICONS = {
    farmers: (
        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />
    ),
    land: (
        <>
            <path d="M3 20h18" />
            <path d="M5 20c0-4 3-7 7-7s7 3 7 7" />
            <path d="M12 13V6m0 0c0-2 2-3 4-3 0 2-2 3-4 3Zm0 0c0-2-2-3-4-3 0 2 2 3 4 3Z" />
        </>
    ),
    heart: (
        <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
    ),
    crops: (
        <>
            <path d="M12 21V9" />
            <path d="M12 13c-3 0-5-2-5-5 3 0 5 2 5 5Zm0 0c3 0 5-2 5-5-3 0-5 2-5 5Z" />
            <path d="M12 8c-2 0-3-1.5-3-3.5C11 4.5 12 6 12 8Zm0 0c2 0 3-1.5 3-3.5-2 0-3 1.5-3 3.5Z" />
        </>
    ),
};

const STATS = [
    { value: "10K+", label: "Farmers Supported", icon: "farmers" },
    { value: "500K+", label: "Acres of Land Improved", icon: "land" },
    { value: "95%", label: "Customer Satisfaction", icon: "heart" },
    { value: "50+", label: "Crop Types Supported", icon: "crops" },
];

/** "500K+" -> { number: 500, suffix: "K+" } */
function splitValue(value) {
    const match = /^(\d+(?:\.\d+)?)(.*)$/.exec(value);
    return match ? { number: Number(match[1]), suffix: match[2] } : { number: null, suffix: value };
}

function CountUp({ value, start }) {
    const { number, suffix } = splitValue(value);
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        if (!start || number === null) return undefined;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const duration = reduceMotion ? 0 : 1600;
        const startTime = performance.now();
        let frame;

        const tick = (now) => {
            const progress = duration ? Math.min((now - startTime) / duration, 1) : 1;
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out
            setCurrent(Math.round(number * eased));
            if (progress < 1) frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [start, number]);

    if (number === null) return value;

    return (
        <>
            {/* Screen readers get the final value right away */}
            <span aria-hidden="true">{current}{suffix}</span>
            <span className={styles.srOnly}>{value}</span>
        </>
    );
}

export default function StatsBar() {
    const [ref, visible] = useReveal({ threshold: 0.3 });

    return (
        <section className={styles.statsContainer} ref={ref}>
            <div className={styles.statsGrid}>
                {STATS.map((stat, index) => (
                    <div
                        key={stat.label}
                        className={`${styles.statItem} ${visible ? styles.statVisible : ""}`}
                        style={{ transitionDelay: `${index * 90}ms` }}
                    >
                        <div className={styles.statIcon} aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                {ICONS[stat.icon]}
                            </svg>
                        </div>
                        <h3 className={styles.statValue}>
                            <CountUp value={stat.value} start={visible} />
                        </h3>
                        <p className={styles.statLabel}>{stat.label}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
