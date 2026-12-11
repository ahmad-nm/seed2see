import { Link, useLocation } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import styles from "../../styles/pages/Auth/authPage.module.css";

export default function AuthPage() {
    const location = useLocation();

    // Derived straight from the URL: no extra render before the animation starts
    const isLogin = location.pathname !== "/register";

    // `replace` swaps the current history entry instead of adding one, so the
    // browser's back button leaves the auth page instead of replaying every toggle.
    // `state` keeps where the visitor came from (e.g. /checkout) across toggles.
    const toggleProps = { replace: true, state: location.state };

    return (
        <div className={styles.container}>
            <title>{isLogin ? "Login | Seed2See" : "Create Account | Seed2See"}</title>

            <Link to="/" className={styles.backHome}>← Back to Seed2See</Link>

            <div
                className={`${styles.card} ${
                    isLogin ? styles.loginMode : styles.registerMode
                }`}
            >
                {/* FORM SIDE: keyed so the new form fades in while the panels slide */}
                <div className={styles.formPanel}>
                    <div key={isLogin ? "login" : "register"} className={styles.formSwap}>
                        {isLogin ? <Login /> : <Register />}
                    </div>

                    <p className={styles.mobileSwitch}>
                        {isLogin ? "New to Seed2See? " : "Already have an account? "}
                        <Link to={isLogin ? "/register" : "/login"} {...toggleProps}>
                            {isLogin ? "Create an account" : "Log in"}
                        </Link>
                    </p>
                </div>

                {/* BRANDING SIDE */}
                <div className={styles.brandingPanel}>
                    <div className={styles.brandingContent}>
                        <h1 className={styles.brandName}>🌱 Seed2See</h1>

                        <p className={styles.tagline}>
                            Plant Today.<br />{" "}
                            Impact Tomorrow.
                        </p>

                        <p className={styles.desc}>
                            {isLogin
                                ? "New here? Join our mission to promote sustainable living and environmental awareness."
                                : "Already part of the community? Welcome back. Log in to continue."}
                        </p>

                        <Link
                            to={isLogin ? "/register" : "/login"}
                            {...toggleProps}
                            className={styles.toggleButton}
                        >
                            {isLogin ? "Create Account" : "Log In"}
                        </Link>

                        <p className={styles.footerText}>
                            &copy; {new Date().getFullYear()} Seed2See. All rights reserved.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
