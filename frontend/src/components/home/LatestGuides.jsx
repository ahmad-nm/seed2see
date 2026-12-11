import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PostCard from "../blog/PostCard";
import Reveal from "../common/Reveal";
import { fetchPosts } from "../../services/blogService";
import styles from "../../styles/components/home/latestGuides.module.css";

export default function LatestGuides() {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        let cancelled = false;

        fetchPosts({ perPage: 3 })
            .then((res) => !cancelled && setPosts(res.data.data))
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    // Hide the whole section until there is something to show
    if (posts.length === 0) return null;

    return (
        <section className={styles.section} aria-labelledby="latest-guides-title">
            <Reveal className={styles.header}>
                <h2 id="latest-guides-title" className={styles.title}>Fresh from the blog</h2>
                <Link to="/blog" className={styles.allLink}>All growing guides →</Link>
            </Reveal>

            <div className={styles.grid}>
                {posts.map((post, index) => (
                    <Reveal key={post.id} delay={index * 100}>
                        <PostCard post={post} />
                    </Reveal>
                ))}
            </div>
        </section>
    );
}
