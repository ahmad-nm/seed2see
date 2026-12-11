import { Link } from "react-router-dom";
import styles from "../../styles/pages/notFound.module.css";

export default function NotFound() {
    return (
        <section className={styles.page}>
            <title>Page not found | Seed2See</title>
            <meta name="robots" content="noindex" />

            <div className={styles.sprout} aria-hidden="true">🌱</div>
            <p className={styles.code}>404</p>
            <h1 className={styles.title}>This seed didn&apos;t sprout</h1>
            <p className={styles.text}>
                The page you&apos;re looking for doesn&apos;t exist or has been moved.
            </p>

            <div className={styles.actions}>
                <Link to="/" className={styles.primary}>Back to home</Link>
                <Link to="/products" className={styles.secondary}>Browse products</Link>
                <Link to="/blog" className={styles.secondary}>Read our guides</Link>
            </div>
        </section>
    );
}
