import { Link, useParams } from "react-router-dom";
import styles from "../../styles/pages/productDetails.module.css";
import { fetchProductBySlug, fetchProducts } from "../../services/productService";
import { useEffect, useState } from "react";
import { useCart } from "../../context/CartContext";
import Hero from "../../components/common/Hero";
import SmartImage from "../../components/common/SmartImage";
import ProductsGrid from "../../components/products/ProductsGrid";
import { pickImage } from "../../utils/images";
import { formatPrice } from "../../utils/format";

export default function ProductDetails() {
    const { productSlug } = useParams();
    const { addToCart, cart } = useCart();
    const [product, setProduct] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                setLoading(true);
                setError(null);
                const data = await fetchProductBySlug(productSlug);
                if (cancelled) return;
                setProduct(data);

                // "You may also like": other products from the same category
                if (data.category_id) {
                    const response = await fetchProducts({ category_id: data.category_id });
                    if (!cancelled) {
                        setRelated(response.data.data.filter((p) => p.id !== data.id).slice(0, 4));
                    }
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.response?.status === 404 ? "notfound" : "error");
                    console.error(err);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, [productSlug]);

    if (loading) {
        return (
            <div className={styles.loadingPage} aria-busy="true">
                <div className={styles.loadingHero} />
                <div className={styles.loadingCard}>
                    <div className={styles.loadingImage} />
                    <div className={styles.loadingLines}><div /><div /><div /></div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className={styles.missing}>
                <title>Product not found | Seed2See</title>
                <h1>{error === "notfound" ? "We couldn’t find that product" : "Something went wrong"}</h1>
                <p>{error === "notfound" ? "It may have sold out for good or been renamed." : "Please refresh and try again."}</p>
                <Link to="/products" className={styles.missingButton}>Browse all products</Link>
            </div>
        );
    }

    const stock = Number(product.stock);
    const inCart = cart.find((i) => i.id === product.id)?.qty ?? 0;
    const outOfStock = stock <= 0;
    const allInCart = !outOfStock && inCart >= stock;

    return (
        <div className={styles.productDetailsContainer}>
            <title>{`${product.name} | Seed2See`}</title>
            {product.description && <meta name="description" content={product.description.slice(0, 160)} />}

            <Hero
                title={product.name}
                subtitle={product.category?.name}
                backgroundImage={pickImage(product, 1600)}
            />

            <div className={styles.productDetailsCardContainer}>
                <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
                    <Link to="/products">Products</Link>
                    {product.category && (
                        <>
                            <span aria-hidden="true">/</span>
                            <Link to={`/products/category/${product.category.slug}`}>{product.category.name}</Link>
                        </>
                    )}
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">{product.name}</span>
                </nav>

                <div className={styles.card}>
                    <div className={styles.imageSection}>
                        <SmartImage
                            item={product}
                            alt={product.name}
                            className={styles.image}
                            sizes="(max-width: 860px) 100vw, 600px"
                            priority
                        />
                    </div>

                    <div className={styles.infoSection}>
                        <h1 className={styles.title}>{product.name}</h1>

                        <div className={styles.price}>{formatPrice(product.price)}</div>

                        <p className={styles.description}>
                            {product.description || "No description available."}
                        </p>

                        <div className={styles.meta}>
                            <span className={`${styles.stock} ${outOfStock ? styles.stockOut : stock <= 5 ? styles.stockLow : styles.stockOk}`}>
                                {outOfStock ? "Out of stock" : stock <= 5 ? `Only ${stock} left` : "In stock"}
                            </span>

                            {product.is_sustainable ? (
                                <span className={`${styles.badge} ${styles.sustainable}`}>🌱 Sustainable</span>
                            ) : null}
                        </div>

                        {product.carbon_score !== null && product.carbon_score !== undefined && (
                            <div className={styles.carbon}>
                                🌍 Carbon score: <strong>{product.carbon_score}</strong>
                                <span className={styles.carbonHint}> (lower is better)</span>
                            </div>
                        )}

                        <button
                            className={styles.button}
                            onClick={() => addToCart(product)}
                            disabled={outOfStock || allInCart}
                        >
                            {outOfStock ? "Out of stock" : allInCart ? "All available stock is in your cart" : inCart > 0 ? `Add another (${inCart} in cart)` : "Add to Cart"}
                        </button>

                        {product.category && (
                            <Link to={`/products/category/${product.category.slug}`} className={styles.moreLink}>
                                More {product.category.name} →
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {related.length > 0 && (
                <section className={styles.related}>
                    <h2 className={styles.relatedTitle}>You may also like</h2>
                    <ProductsGrid products={related} />
                </section>
            )}
        </div>
    );
}
