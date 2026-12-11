import { formatPrice } from '../../utils/format';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styles from '../../styles/components/products/productCard.module.css';
import { useCart } from '../../context/CartContext';
import SmartImage from '../common/SmartImage';

export default function ProductCard({ product }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { addToCart } = useCart();

    const isCategoryPage = location.pathname.includes('/products/category/');
    const category = product.category;
    const categoryLabel = category?.name ?? '';

    const outOfStock = Number(product.stock) <= 0;
    const lowStock = !outOfStock && Number(product.stock) <= 5;

    return (
        <div className={styles.productCard}>
            <button
                className={styles.addToCartButton}
                onClick={() => addToCart(product)}
                aria-label={outOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
                disabled={outOfStock}
            >
                +
            </button>

            <div className={styles.imageWrapper} onClick={() => navigate(`/products/${product.slug}`)}>
                <SmartImage
                    item={product}
                    alt={product.name}
                    className={styles.productImage}
                    sizes="(max-width: 600px) 90vw, 260px"
                />

                <div className={styles.badges}>
                    {outOfStock && <span className={`${styles.badge} ${styles.badgeOut}`}>Out of stock</span>}
                    {lowStock && <span className={`${styles.badge} ${styles.badgeLow}`}>Only {product.stock} left</span>}
                    {product.is_sustainable ? <span className={`${styles.badge} ${styles.badgeEco}`} title="Sustainable product">🌱 Eco</span> : null}
                </div>
            </div>

            {!isCategoryPage && category?.slug && (
                <Link to={`/products/category/${category.slug}`} className={styles.categoryChip}>
                    {categoryLabel}
                </Link>
            )}

            <h2 className={styles.productTitle}>{product.name}</h2>
            <p className={styles.productDescription}>{product.description}</p>
            <p className={styles.productPrice}>{formatPrice(product.price)}</p>

            <div className={styles.productActionButtons}>
                <button
                    className={`${styles.productCardButton} ${styles.detailsButton}`}
                    style={{ width: "100%" }}
                    onClick={() => navigate(`/products/${product.slug}`)}
                >
                    View Details →
                </button>
            </div>
        </div>
    );
}
