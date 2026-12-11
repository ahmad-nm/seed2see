import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Hero from "../../components/common/Hero";
import PostCard from "../../components/blog/PostCard";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/SearchBar";
import NewsletterSignup from "../../components/common/NewsletterSignup";
import { SkeletonGrid } from "../../components/common/Skeleton";
import { fetchPosts, fetchPostTags } from "../../services/blogService";
import heroImage from "../../assets/images/hero/hero-2-sm.webp";
import styles from "../../styles/pages/blog/blog.module.css";

export default function Blog() {
    // Filters live in the URL so they can be shared and survive the back button
    const [params, setParams] = useSearchParams();
    const tag = params.get("tag") || "";
    const search = params.get("search") || "";
    const page = Number(params.get("page")) || 1;

    const [posts, setPosts] = useState([]);
    const [tags, setTags] = useState([]);
    const [meta, setMeta] = useState({ lastPage: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        fetchPostTags()
            .then((res) => setTags(res.data))
            .catch(() => setTags([]));
    }, []);

    useEffect(() => {
        let cancelled = false;

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);

        fetchPosts({ page, tag, search })
            .then((res) => {
                if (cancelled) return;
                setPosts(res.data.data);
                setMeta({ lastPage: res.data.last_page, total: res.data.total });
                setError(false);
            })
            .catch(() => !cancelled && setError(true))
            .finally(() => !cancelled && setLoading(false));

        return () => {
            cancelled = true;
        };
    }, [page, tag, search]);

    const updateParams = (changes) => {
        const next = new URLSearchParams(params);

        Object.entries(changes).forEach(([key, value]) => {
            if (value) next.set(key, value);
            else next.delete(key);
        });

        // Any filter change goes back to page 1
        if (!("page" in changes)) next.delete("page");

        setParams(next);
    };

    const goToPage = (p) => {
        updateParams({ page: p > 1 ? String(p) : "" });
        document.getElementById("guides")?.scrollIntoView({ behavior: "smooth" });
    };

    const showFeatured = page === 1 && !tag && !search && posts.length > 2;
    const [featured, ...rest] = posts;
    const gridPosts = showFeatured ? rest : posts;

    return (
        <div className={styles.page}>
            <title>Growing Guides &amp; Blog | Seed2See</title>
            <meta
                name="description"
                content="Practical growing guides from Seed2See: how to sow, grow and harvest herbs, flowers and vegetables sustainably."
            />

            <Hero
                title="Growing Guides"
                subtitle="Practical tips to sow, grow and harvest, from our garden to yours"
                backgroundImage={heroImage}
            />

            <section className={styles.content} id="guides">
                <div className={styles.toolbar}>
                    <div className={styles.chips} role="list" aria-label="Filter by topic">
                        <button
                            role="listitem"
                            className={`${styles.chip} ${!tag ? styles.chipActive : ""}`}
                            onClick={() => updateParams({ tag: "" })}
                        >
                            All
                        </button>
                        {tags.map(({ tag: t, count }) => (
                            <button
                                key={t}
                                role="listitem"
                                className={`${styles.chip} ${tag === t ? styles.chipActive : ""}`}
                                onClick={() => updateParams({ tag: tag === t ? "" : t })}
                            >
                                {t} <span className={styles.chipCount}>{count}</span>
                            </button>
                        ))}
                    </div>

                    <div className={styles.search}>
                        <SearchBar
                            placeholder="Search guides..."
                            initialValue={search}
                            onChange={(value) => updateParams({ search: value })}
                        />
                    </div>
                </div>

                {loading ? (
                    <SkeletonGrid count={6} variant="post" className={styles.grid} />
                ) : error ? (
                    <p className={styles.empty}>We couldn&apos;t load the guides. Please try again in a moment.</p>
                ) : posts.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No guides found{tag ? ` for “${tag}”` : ""}{search ? ` matching “${search}”` : ""}.</p>
                        {(tag || search) && (
                            <button className={styles.clearButton} onClick={() => setParams({})}>
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {showFeatured && (
                            <div className={styles.featured}>
                                <PostCard post={featured} featured />
                            </div>
                        )}

                        <div className={styles.grid}>
                            {gridPosts.map((post) => (
                                <PostCard key={post.id} post={post} />
                            ))}
                        </div>

                        {meta.lastPage > 1 && (
                            <Pagination currentPage={page} lastPage={meta.lastPage} onPageChange={goToPage} />
                        )}
                    </>
                )}
            </section>

            <NewsletterSignup />
        </div>
    );
}
