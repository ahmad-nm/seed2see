import { useEffect, useState } from "react";
import styles from "../../styles/components/home/featuredProducts.module.css";
import { fetchProducts } from "../../services/productService";
import { useNavigate } from "react-router-dom";
import SmartImage from "../common/SmartImage";

const FEATURED_COUNT = 3;

function pickRandom(list, count) {
    const copy = [...list];

    // Fisher–Yates shuffle (unbiased, unlike sort(() => Math.random() - 0.5))
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy.slice(0, count);
}

export default function FeaturedProducts() {
    const [products, setProducts] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;

        async function getProducts() {
            try {
                const response = await fetchProducts({ page: 1 });
                const all = response.data.data;

                // Prefer products that actually have a photo
                const withImages = all.filter((p) => p.image_url);
                const pool = withImages.length >= FEATURED_COUNT ? withImages : all;

                if (!cancelled) setProducts(pickRandom(pool, FEATURED_COUNT));
            } catch (error) {
                console.error("Error fetching products:", error);
            }
        }

        getProducts();

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section className={styles.featuredProducts}>
            <h2>Featured Products</h2>
            <div className={styles.productsGrid}>
                {products.map((product) => (
                    <div key={product.id} className={styles.productCard} onClick={() => navigate('/products/' + product.slug)}>
                        <SmartImage
                            item={product}
                            alt={product.name}
                            className={styles.productImage}
                            sizes="(max-width: 768px) 90vw, 400px"
                        />
                        <h3 className={styles.productName}>{product.name}</h3>
                        <p className={styles.productDescription}>{product.description}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
