import { useEffect, useRef, useState } from "react";
import CategoryCard from "../../components/products/CategoryCard";
import SearchBar from "../../components/SearchBar";
import styles from "../../styles/pages/products.module.css";
import ProductsGrid from "../../components/products/ProductsGrid";
import Hero from "../../components/common/Hero";
import heroProdImg from "../../assets/images/products-hero.webp";
import { fetchCategories } from "../../services/categoryService";
import Pagination from "../../components/common/Pagination";
import CategoryFilter from "../../components/CategoryFilterBar";
import SortFilter from "../../components/SortFilterBar";
import { SkeletonGrid } from "../../components/common/Skeleton";
import gridStyles from "../../styles/components/products/productsGrid.module.css";
import useProductListing from "../../hooks/useProductListing";

export default function Products() {
    const [categories, setCategories] = useState([]);
    const listRef = useRef(null);

    const { products, meta, loading, error, search, sort, category, page, setFilters } = useProductListing();

    useEffect(() => {
        fetchCategories()
            .then((response) => setCategories(response.data))
            .catch((err) => console.error("Error fetching categories:", err));
    }, []);

    // Arriving with a search (e.g. from the planting calendar): jump to the results
    useEffect(() => {
        if (search && listRef.current) {
            listRef.current.scrollIntoView({ behavior: "smooth" });
        }
        // Only on first load
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const goToPage = (p) => {
        setFilters({ page: p > 1 ? String(p) : "" });
        listRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const hasFilters = Boolean(search || category || sort);

    return (
        <div className={styles.productsContainer}>
            <title>Products | Seed2See</title>
            <meta name="description" content="Shop sustainable seeds, natural soaps, flower waters and silk cocoons from Seed2See." />

            <Hero
                title="Our Products"
                subtitle="Discover our range of sustainable and eco-friendly products"
                backgroundImage={heroProdImg}
            />

            <div className={styles.productsCategoriesSection}>
                <h2 className={styles.productsCategoriesTitle}>Product Categories</h2>

                <div className={styles.productsCategoriesGrid}>
                    {categories.map((item) => (
                        <CategoryCard key={item.id} category={item} />
                    ))}
                </div>
            </div>

            <div className={styles.productsListSection} ref={listRef} style={{ scrollMarginTop: "80px" }}>
                <h2 className={styles.productsListTitle}>All Products</h2>

                <div className={styles.searchFilterBar}>
                    <CategoryFilter
                        value={category || "all"}
                        setValue={(value) => setFilters({ category: value })}
                        options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
                    />

                    <SortFilter value={sort} setValue={(value) => setFilters({ sort: value })} />

                    <SearchBar initialValue={search} onChange={(value) => setFilters({ search: value }, { replace: true })} />
                </div>

                {!loading && !error && (
                    <p className={styles.resultCount} aria-live="polite">
                        {meta.total} product{meta.total === 1 ? "" : "s"}
                        {search && <> matching “{search}”</>}
                        {hasFilters && (
                            <button className={styles.clearFilters} onClick={() => setFilters({ search: "", category: "", sort: "" })}>
                                Clear filters
                            </button>
                        )}
                    </p>
                )}

                {loading ? (
                    <SkeletonGrid count={8} className={gridStyles.productsGrid} />
                ) : error ? (
                    <p className={styles.loader}>We couldn&apos;t load products. Please try again.</p>
                ) : (
                    <ProductsGrid products={products} />
                )}

                {meta.lastPage > 1 && (
                    <Pagination currentPage={page} lastPage={meta.lastPage} onPageChange={goToPage} />
                )}
            </div>
        </div>
    );
}
