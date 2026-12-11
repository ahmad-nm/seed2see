import { useState } from "react";
import { subscribeToNewsletter } from "../../services/newsletterService";
import styles from "../../styles/components/common/newsletterSignup.module.css";

export default function NewsletterSignup({
    title = "Get seasonal growing tips",
    text = "One friendly email a month: what to sow, new guides and products. No spam, unsubscribe anytime.",
    compact = false,
}) {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState("idle"); // idle | sending | done | error
    const [message, setMessage] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setStatus("sending");
        setMessage("");

        try {
            const response = await subscribeToNewsletter(email);
            setStatus("done");
            setMessage(response.data.message);
            setEmail("");
        } catch (error) {
            setStatus("error");
            setMessage(
                error.response?.status === 429
                    ? "Too many attempts. Please try again in a minute."
                    : error.response?.data?.errors?.email?.[0] || "Something went wrong. Please try again."
            );
        }
    }

    return (
        <section className={`${styles.newsletter} ${compact ? styles.compact : ""}`} aria-labelledby="newsletter-title">
            <div className={styles.inner}>
                <div className={styles.copy}>
                    <span className={styles.icon} aria-hidden="true">🌱</span>
                    <h2 id="newsletter-title" className={styles.title}>{title}</h2>
                    <p className={styles.text}>{text}</p>
                </div>

                {status === "done" ? (
                    <p className={styles.success} role="status">✓ {message}</p>
                ) : (
                    <form className={styles.form} onSubmit={handleSubmit} noValidate>
                        <label htmlFor="newsletter-email" className={styles.srOnly}>Email address</label>
                        <input
                            id="newsletter-email"
                            className={styles.input}
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <button className={styles.button} type="submit" disabled={status === "sending" || !email}>
                            {status === "sending" ? "Subscribing…" : "Subscribe"}
                        </button>
                        {status === "error" && <p className={styles.error} role="alert">{message}</p>}
                    </form>
                )}
            </div>
        </section>
    );
}
