import { Link } from "react-router-dom";
import SmartImage from "../common/SmartImage";
import { formatDate } from "../../utils/format";
import styles from "../../styles/components/blog/postCard.module.css";

// Posts without a cover photo get a soft generated cover instead of a placeholder
const TAG_EMOJI = [
    [/herb|basil|mint/i, "🌿"],
    [/sunflower/i, "🌻"],
    [/flower|lavender|rose|perennial/i, "🌸"],
    [/vegetable|veg|tomato|carrot/i, "🥕"],
    [/fruit|strawberr/i, "🍓"],
    [/indoor|windowsill|house/i, "🪴"],
    [/soap|natural/i, "🧼"],
];

function coverEmoji(post) {
    // The title is the most specific signal, then the tags in order
    for (const text of [post.title, ...(post.tags || [])]) {
        const match = TAG_EMOJI.find(([re]) => re.test(text || ""));
        if (match) return match[1];
    }
    return "🌱";
}

function coverHue(post) {
    // Stable per post: a hue in the green-to-olive range
    const sum = [...(post.slug || "")].reduce((a, c) => a + c.charCodeAt(0), 0);
    return 75 + (sum % 50);
}

export default function PostCard({ post, featured = false }) {
    return (
        <article className={`${styles.card} ${featured ? styles.featured : ""}`}>
            <Link to={`/blog/${post.slug}`} className={styles.imageLink} tabIndex={-1} aria-hidden="true">
                {post.image_url ? (
                    <SmartImage
                        item={post}
                        alt=""
                        className={styles.image}
                        sizes={featured ? "(max-width: 900px) 100vw, 640px" : "(max-width: 700px) 100vw, 380px"}
                    />
                ) : (
                    <div className={`${styles.image} ${styles.generatedCover}`} style={{ "--hue": coverHue(post) }}>
                        <span>{coverEmoji(post)}</span>
                    </div>
                )}
            </Link>

            <div className={styles.body}>
                {post.tags?.length > 0 && (
                    <ul className={styles.tags}>
                        {post.tags.slice(0, 3).map((tag) => (
                            <li key={tag}>
                                <Link to={`/blog?tag=${encodeURIComponent(tag)}`} className={styles.tag}>
                                    {tag}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                <h3 className={styles.title}>
                    <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>

                {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}

                <p className={styles.meta}>
                    <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                    <span aria-hidden="true"> · </span>
                    {post.reading_minutes} min read
                </p>
            </div>
        </article>
    );
}
