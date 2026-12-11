import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchPostBySlug } from "../../services/blogService";
import { formatDate } from "../../utils/format";
import { pickImage } from "../../utils/images";
import ProductsGrid from "../../components/products/ProductsGrid";
import PostCard from "../../components/blog/PostCard";
import NewsletterSignup from "../../components/common/NewsletterSignup";
import defaultCover from "../../assets/images/hero/hero-2.webp";
import styles from "../../styles/pages/blog/blogPost.module.css";

export default function BlogPost() {
    const { postSlug } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [status, setStatus] = useState("loading"); // loading | ready | notfound | error
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let cancelled = false;

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setStatus("loading");

        fetchPostBySlug(postSlug)
            .then((data) => {
                if (cancelled) return;
                setPost(data);
                setStatus("ready");
            })
            .catch((error) => {
                if (!cancelled) setStatus(error.response?.status === 404 ? "notfound" : "error");
            });

        return () => {
            cancelled = true;
        };
    }, [postSlug]);

    // Links inside the article that point to our own pages open in-app (no full reload)
    function handleArticleClick(event) {
        const link = event.target.closest("a");
        if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;

        const url = new URL(link.href, window.location.origin);
        if (url.origin === window.location.origin) {
            event.preventDefault();
            navigate(url.pathname + url.search + url.hash);
        }
    }

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard can be blocked (e.g. non-HTTPS); nothing else to do
        }
    }

    if (status === "loading") {
        return (
            <div className={styles.loadingPage} aria-busy="true">
                <div className={styles.loadingHero} />
                <div className={styles.loadingBody}>
                    <div /><div /><div />
                </div>
            </div>
        );
    }

    if (status !== "ready") {
        return (
            <div className={styles.missing}>
                <title>Guide not found | Seed2See</title>
                <h1>{status === "notfound" ? "We couldn’t find that guide" : "Something went wrong"}</h1>
                <p>
                    {status === "notfound"
                        ? "It may have been moved or unpublished."
                        : "Please refresh the page or try again later."}
                </p>
                <Link to="/blog" className={styles.backButton}>Browse all guides</Link>
            </div>
        );
    }

    const cover = pickImage(post, 1600) || defaultCover;

    return (
        <article className={styles.page}>
            <title>{`${post.title} | Seed2See`}</title>
            {post.excerpt && <meta name="description" content={post.excerpt} />}

            <header className={styles.hero} style={{ backgroundImage: `url("${cover}")` }}>
                <div className={styles.heroOverlay} />
                <div className={styles.heroContent}>
                    <Link to="/blog" className={styles.crumb}>← Growing Guides</Link>
                    <h1 className={styles.title}>{post.title}</h1>
                    <p className={styles.meta}>
                        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                        <span aria-hidden="true"> · </span>
                        {post.reading_minutes} min read
                        {post.author?.name && (
                            <>
                                <span aria-hidden="true"> · </span>
                                by {post.author.name}
                            </>
                        )}
                    </p>
                </div>
            </header>

            <div className={styles.layout}>
                <div className={styles.main}>
                    {post.excerpt && <p className={styles.lead}>{post.excerpt}</p>}

                    {/* body_html is rendered by the API from Markdown with raw HTML stripped */}
                    <div
                        className={styles.prose}
                        onClick={handleArticleClick}
                        dangerouslySetInnerHTML={{ __html: post.body_html }}
                    />

                    <footer className={styles.articleFooter}>
                        {post.tags?.length > 0 && (
                            <ul className={styles.tags}>
                                {post.tags.map((tag) => (
                                    <li key={tag}>
                                        <Link to={`/blog?tag=${encodeURIComponent(tag)}`}>#{tag}</Link>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <button className={styles.shareButton} onClick={copyLink}>
                            {copied ? "✓ Link copied" : "Copy link"}
                        </button>
                    </footer>
                </div>
            </div>

            {post.products?.length > 0 && (
                <section className={styles.shop}>
                    <h2 className={styles.sectionTitle}>Shop this guide</h2>
                    <p className={styles.sectionText}>Everything you need to get started, from our shop.</p>
                    <ProductsGrid products={post.products} />
                </section>
            )}

            {post.related?.length > 0 && (
                <section className={styles.related}>
                    <h2 className={styles.sectionTitle}>More growing guides</h2>
                    <div className={styles.relatedGrid}>
                        {post.related.map((item) => (
                            <PostCard key={item.id} post={item} />
                        ))}
                    </div>
                </section>
            )}

            <NewsletterSignup />
        </article>
    );
}
