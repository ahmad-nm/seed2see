import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "../../styles/components/layout/aboutTab.module.css";
import { fetchCategories } from "../../services/categoryService";

// Links to pages that do not exist yet (FAQ, Privacy Policy, Terms…)
// were removed so the footer has no dead links. Add them back as the pages are built.

export default function AboutTab() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        let cancelled = false;

        fetchCategories()
            .then((response) => {
                if (!cancelled) setCategories(response.data.slice(0, 5));
            })
            .catch(() => {
                // The footer still works without categories
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                {/* Links Grid */}
                <div className={styles.linksGrid}>
                    {/* Quick Links */}
                    <div className={styles.linkSection}>
                        <h4 className={styles.sectionTitle}>Quick Links</h4>
                        <ul className={styles.linkList}>
                            <li>
                                <Link to="/">Home</Link>
                            </li>
                            <li>
                                <Link to="/about">About Us</Link>
                            </li>
                            <li>
                                <Link to="/products">Products</Link>
                            </li>
                            <li>
                                <Link to="/contact">Contact</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Products: real categories from the shop */}
                    <div className={styles.linkSection}>
                        <h4 className={styles.sectionTitle}>Products</h4>
                        <ul className={styles.linkList}>
                            {categories.map((category) => (
                                <li key={category.id}>
                                    <Link to={`/products/category/${category.slug}`}>{category.name}</Link>
                                </li>
                            ))}
                            <li>
                                <Link to="/products">All Products</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Help & Support */}
                    <div className={styles.linkSection}>
                        <h4 className={styles.sectionTitle}>Help & Support</h4>
                        <ul className={styles.linkList}>
                            <li>
                                <Link to="/blog">Growing Guides</Link>
                            </li>
                            <li>
                                <Link to="/contact">Customer Support</Link>
                            </li>
                            <li>
                                <Link to="/profile">My Account</Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Copyright */}
                <div className={styles.copyright}>
                    <p>
                        &copy; {new Date().getFullYear()} Seed2See. All rights reserved.
                    </p>
                    <p className={styles.tagline}>
                        Growing sustainable connections from seed to harvest.
                    </p>
                </div>
            </div>
        </footer>
    );
}
