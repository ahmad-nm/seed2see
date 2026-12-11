import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import styles from "../../styles/components/layout/navbar.module.css";
import logo from "../../assets/Logo.webp";
import { useAuth } from "../../context/AuthContext";
import { logout } from "../../services/authService";

const LEFT_LINKS = [
    { to: "/", label: "Home", end: true },
    { to: "/products", label: "Products" },
    { to: "/blog", label: "Guides" },
    { to: "/about", label: "About Us" },
];

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const [menuOpen, setMenuOpen] = useState(false);
    const prevScrollY = useRef(0);
    const navigate = useNavigate();

    const { user, setUser } = useAuth();

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // Navbar becomes solid after scrolling 50px
            setScrolled(currentScrollY > 50);

            // Show navbar when scrolling up, hide when scrolling down (only past 100px)
            if (currentScrollY < prevScrollY.current) {
                setIsVisible(true);
            } else if (currentScrollY > prevScrollY.current && currentScrollY > 100) {
                setIsVisible(false);
            }

            prevScrollY.current = currentScrollY;
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close the mobile menu with Escape and lock page scroll while it is open
    useEffect(() => {
        if (!menuOpen) return undefined;

        const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [menuOpen]);

    async function handleLogout(event) {
        event.preventDefault();
        setMenuOpen(false);

        try {
            await logout();

            setUser(null);

            navigate("/");
        } catch (error) {
            console.error(error.response?.data);
        }
    }

    const closeMenu = () => setMenuOpen(false);
    const linkClass = ({ isActive }) => (isActive ? styles.active : undefined);

    const rightLinks = (
        <>
            <NavLink to="/contact" className={linkClass} onClick={closeMenu}>Contact</NavLink>

            {user ? (
                <>
                    <NavLink to="/profile" className={linkClass} onClick={closeMenu}>Profile</NavLink>
                    <a href="/" onClick={handleLogout}>
                        Logout
                    </a>
                </>
            ) : (
                <>
                    <NavLink to="/login" className={linkClass} onClick={closeMenu}>Login</NavLink>
                    <NavLink to="/register" className={linkClass} onClick={closeMenu}>Register</NavLink>
                </>
            )}
        </>
    );

    const leftLinks = LEFT_LINKS.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} className={linkClass} onClick={closeMenu}>
            {label}
        </NavLink>
    ));

    return (
        <nav
            className={`${styles.navbar} ${scrolled || menuOpen ? styles.solid : styles.transparent} ${isVisible || menuOpen ? styles.visible : styles.hidden} ${menuOpen ? styles.menuIsOpen : ""}`}
            aria-label="Main"
        >
            <div className={styles.navSection}>
                <div className={styles.links}>{leftLinks}</div>
            </div>

            <div className={styles.logo}>
                <Link to="/" aria-label="Seed2See home" onClick={closeMenu}>
                    <img src={logo} className={styles.logoImg} alt="Seed2See Logo" width="42" height="50" />
                </Link>
            </div>

            <div className={styles.navSection}>
                <div className={styles.links}>{rightLinks}</div>
            </div>

            {/* Phones & tablets */}
            <button
                type="button"
                className={`${styles.menuButton} ${menuOpen ? styles.menuButtonOpen : ""}`}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMenuOpen((open) => !open)}
            >
                <span />
                <span />
                <span />
            </button>

            <div
                id="mobile-menu"
                className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ""}`}
                hidden={!menuOpen}
            >
                {leftLinks}
                <hr />
                {rightLinks}
            </div>
        </nav>
    );
}
