import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Hero from "../../components/common/Hero";
import { pickImage } from "../../utils/images";
import styles from "../../styles/pages/categoryPage.module.css";
import ProductsGrid from "../../components/products/ProductsGrid";
import SearchBar from "../../components/SearchBar";
import { fetchCategories } from "../../services/categoryService";
import Pagination from "../../components/common/Pagination";
import SortFilter from "../../components/SortFilterBar";
import { SkeletonGrid } from "../../components/common/Skeleton";
import gridStyles from "../../styles/components/products/productsGrid.module.css";
import useProductListing from "../../hooks/useProductListing";

export default function CategoryPage() {
    const { categorySlug } = useParams();
    const [categories, setCategories] = useState(null); // null = still loading

    useEffect(() => {
        fetchCategories()
            .then((response) => setCategories(response.data))
            .catch((error) => {
                console.error("Error fetching categories:", error);
                setCategories([]);
            });
    }, []);

    const category = categories?.find((cat) => cat.slug === categorySlug);

    // Don't fetch until we know the category id: avoids briefly showing *all* products
    const { products, meta, loading, error, search, sort, page, setFilters } = useProductListing({
        categoryId: category ? String(category.id) : null,
        enabled: Boolean(category),
    });

    const prettyName = category?.name
        ?? categorySlug.slice(0, 1).toUpperCase() + categorySlug.slice(1).replace(/-/g, " ");

    if (categories && !category) {
        return (
            <div className={styles.categoryProductsContainer}>
                <title>Category not found | Seed2See</title>
                <Hero title="Category not found" subtitle="It may have been renamed or removed." />
                <p className={styles.notFound}>
                    <Link to="/products">Browse all products →</Link>
                </p>
            </div>
        );
    }

    return (
        <div className={styles.categoryProductsContainer}>
            <title>{`${prettyName} | Seed2See`}</title>
            {category?.description && <meta name="description" content={category.description} />}

            <Hero
                title={category?.name || ""}
                subtitle={category ? `Explore our ${category.name} collection` : ""}
                backgroundImage={pickImage(category, 1600)}
            />

            <h2 className={styles.categoryProductsTitle}>{prettyName} Products</h2>

            <div className={styles.searchFilterBar}>
                <SortFilter value={sort} setValue={(value) => setFilters({ sort: value })} />
                <SearchBar initialValue={search} onChange={(value) => setFilters({ search: value }, { replace: true })} />
            </div>

            {!category || loading ? (
                <SkeletonGrid count={4} className={gridStyles.productsGrid} />
            ) : error ? (
                <p className={styles.notFound}>We couldn&apos;t load products. Please try again.</p>
            ) : (
                <ProductsGrid products={products} />
            )}

            {meta.lastPage > 1 && (
                <Pagination
                    currentPage={page}
                    lastPage={meta.lastPage}
                    onPageChange={(p) => {
                        setFilters({ page: p > 1 ? String(p) : "" });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                />
            )}
        </div>
    );
}
