import { useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../common/Reveal";
import { CLIMATE_NOTE, PLANTING_CALENDAR } from "../../constants/plantingCalendar";
import styles from "../../styles/components/home/seasonalPlanting.module.css";

const MONTHS = Array.from({ length: 12 }, (_, i) =>
    new Date(2000, i, 1).toLocaleDateString("en-GB", { month: "long" })
);

export default function SeasonalPlanting() {
    const today = new Date().getMonth();
    const [month, setMonth] = useState(today);

    const shift = (delta) => setMonth((m) => (m + delta + 12) % 12);
    const plants = PLANTING_CALENDAR[month];

    return (
        <section className={styles.section} aria-labelledby="planting-title">
            <Reveal className={styles.header}>
                <p className={styles.eyebrow}>Planting calendar</p>
                <h2 id="planting-title" className={styles.title}>
                    What to plant in{" "}
                    <span className={styles.monthSwitcher}>
                        <button type="button" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
                        <span className={styles.month} aria-live="polite">{MONTHS[month]}</span>
                        <button type="button" onClick={() => shift(1)} aria-label="Next month">›</button>
                    </span>
                </h2>
                <p className={styles.note}>
                    {CLIMATE_NOTE}
                    {month !== today && (
                        <>
                            {" "}
                            <button type="button" className={styles.todayLink} onClick={() => setMonth(today)}>
                                Back to {MONTHS[today]}
                            </button>
                        </>
                    )}
                </p>
            </Reveal>

            <ul className={styles.grid} key={month}>
                {plants.map((plant, index) => (
                    <li key={plant.name} className={styles.card} style={{ animationDelay: `${index * 60}ms` }}>
                        <span className={styles.emoji} aria-hidden="true">{plant.emoji}</span>
                        <h3 className={styles.plantName}>{plant.name}</h3>
                        <p className={styles.tip}>{plant.tip}</p>
                        {plant.search ? (
                            <Link to={`/products?search=${encodeURIComponent(plant.search)}`} className={styles.shopLink}>
                                Shop seeds →
                            </Link>
                        ) : (
                            <span className={styles.soon}>Coming soon to the shop</span>
                        )}
                    </li>
                ))}
            </ul>

            <div className={styles.footer}>
                <Link to="/blog" className={styles.guidesLink}>Read our step-by-step growing guides</Link>
            </div>
        </section>
    );
}
