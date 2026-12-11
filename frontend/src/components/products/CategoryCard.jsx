import { useNavigate } from "react-router-dom";
import styles from "../../styles/components/products/categoryCard.module.css";
import SmartImage from "../common/SmartImage";

export default function CategoryCard({ category }) {
    const navigate = useNavigate();

    const handleCategoryClick = () => {
        if (category.slug) {
            navigate(`/products/category/${category.slug}`);
        }
    }

    return (
        <div className={styles.categoryCard} onClick={handleCategoryClick}>
            <SmartImage
                item={category}
                alt={category.name}
                className={styles.categoryImage}
                sizes="(max-width: 600px) 90vw, 300px"
            />
            <h2 className={styles.categoryTitle}>{category.name}</h2>
        </div>
    );
}
