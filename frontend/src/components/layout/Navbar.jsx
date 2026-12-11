import { useEffect, useState } from "react";
import styles from "../../styles/components/layout/navbar.module.css";
import logo from "../../assets/Logo.webp";
import { useAuth } from "../../context/AuthContext";
import { logout } from "../../services/authService";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const [prevScrollY, setPrevScrollY] = useState(0);
    const navigate = useNavigate();

    const { user } = useAuth();
    const { setUser } = useAuth();

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // Navbar becomes solid after scrolling 50px
            setScrolled(currentScrollY > 50);

            // Show navbar when scrolling up, hide when scrolling down
            if (currentScrollY < prevScrollY) {
                // Scrolling up
                setIsVisible(true);
            } else if (currentScrollY > prevScrollY && currentScrollY > 100) {
                // Scrolling down (only hide after scrolling past 100px)
                setIsVisible(false);
            }

            setPrevScrollY(currentScrollY);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [prevScrollY]);

    async function handleLogout() {
        try {
            await logout();

            setUser(null);

            navigate("/");
        } catch (error) {
            console.error(error.response?.data);
        }
    }

    return (
        <nav
            className={`${styles.navbar} ${scrolled ? styles.solid : styles.transparent} ${isVisible ? styles.visible : styles.hidden}`}
        >
            <div className={styles.navSection}>
                <div className={styles.links}>
                    <Link to="/">Home</Link>
                    <Link to="/products">Products</Link>
                    <Link to="/about">About Us</Link>
                </div>
            </div>

            <div className={styles.logo}>
                <img src={logo} className={styles.logoImg} alt="Seed2See Logo" />
            </div>

            <div className={styles.navSection}>
                <div className={styles.links}>
                    <Link to="/contact">Contact</Link>

                    {user ? (
                        <>
                            <Link to="/profile">Profile</Link>
                            <a onClick={handleLogout}>
                                Logout
                            </a>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Login</Link>
                            <Link to="/register">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
