import { Link } from "react-router-dom";
import styles from "../../styles/components/home/cta.module.css";

export default function CTA() {
    return (
        <section className={styles.CTA}>
            <div className={styles.ctaOverlay}></div>
            <div className={styles.ctaContent}>
                <h2 className={styles.ctaTitle}>JOIN US  to  drive sustainable success</h2>
                <p className={styles.ctaDescription}>
                    Join thousands of farmers transforming their agricultural practices.
                    Start your journey toward sustainable farming and better yields today.
                </p>

                <div className={styles.buttonGroup}>
                    <Link to="/register" className={`${styles.ctaButton} ${styles.primary}`}>
                        Get Started
                    </Link>
                    <Link to="/about" className={`${styles.ctaButton} ${styles.secondary}`}>
                        Learn More
                    </Link>
                </div>
            </div>
        </section>
    );
}
