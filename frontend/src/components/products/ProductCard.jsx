import { useNavigate, useLocation } from 'react-router-dom';
import styles from '../../styles/components/products/productCard.module.css';
import { useCart } from '../../context/CartContext';
import SmartImage from '../common/SmartImage';

export default function ProductCard({ product }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { addToCart } = useCart();

    const isCategoryPage = location.pathname.includes('/products/category/');

    // The category can be missing (e.g. it was deleted): don't crash the card
    const category = product.category;
    const categoryLabel = category?.name ?? '';

    return (
        <div className={styles.productCard}>
            <button className={styles.addToCartButton} onClick={() => addToCart(product)}>
                +
            </button>

            <SmartImage
                item={product}
                alt={product.name}
                className={styles.productImage}
                sizes="(max-width: 600px) 90vw, 260px"
            />

            <h2 className={styles.productTitle}>{product.name}</h2>
            <p className={styles.productDescription}>{product.description}</p>
            <p className={styles.productPrice}>${Number(product.price).toFixed(2)}</p>

            <div className={styles.productActionButtons}>
                {!isCategoryPage && category?.slug ? (
                    <div className={styles.tooltipWrapper}>
                        <button
                            className={`${styles.productCardButton} ${styles.categoryButton}`}
                            onClick={() => navigate(`/products/category/${category.slug}`)}
                        >
                            View {categoryLabel} Products
                        </button>

                        <div className={styles.tooltip}>
                            {categoryLabel} Products
                        </div>
                    </div>
                ) : (
                    <div className={styles.tooltipWrapper}>
                        <button
                            className={`${styles.productCardButton} ${styles.categoryButton}`}
                            onClick={() => navigate(`/products`)}
                        >
                            View All Products
                        </button>

                        <div className={styles.tooltip}>
                            All Products
                        </div>
                    </div>
                )}

                <button
                    className={`${styles.productCardButton} ${styles.detailsButton}`}
                    onClick={() => navigate(`/products/${product.slug}`)}
                >
                    View Details →
                </button>
            </div>
        </div>
    );
}
