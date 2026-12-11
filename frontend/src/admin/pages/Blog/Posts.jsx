import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import DeleteModal from "../../components/DeleteModal";
import Pagination from "../../../components/common/Pagination";
import SmartImage from "../../../components/common/SmartImage";
import SearchBar from "../../../components/SearchBar";
import { deletePost, fetchAdminPosts } from "../../services/adminBlogService";
import { formatDate } from "../../../utils/format";
import styles from "../../styles/pages/blog/posts.module.css";

const STATUS_LABEL = { draft: "Draft", published: "Published", scheduled: "Scheduled" };

export default function Posts() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [pagination, setPagination] = useState({ currentPage: 1, lastPage: 1, total: 0 });
    const [postToDelete, setPostToDelete] = useState(null);

    const load = useCallback(async (page = 1) => {
        setLoading(true);

        try {
            const response = await fetchAdminPosts(page, search);
            setPosts(response.data.data);
            setPagination({
                currentPage: response.data.current_page,
                lastPage: response.data.last_page,
                total: response.data.total,
            });
        } catch (error) {
            toast.error("Failed to load posts.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        // Data fetching on mount / when the search changes
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load(1);
    }, [load]);

    async function confirmDelete() {
        try {
            await deletePost(postToDelete);
            toast.success("Post deleted.");
            await load(pagination.currentPage);
        } catch {
            toast.error("Failed to delete post.");
        } finally {
            setPostToDelete(null);
        }
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>
                    Blog <span className={styles.count}>({pagination.total})</span>
                </h1>

                <div className={styles.headerActions}>
                    <SearchBar placeholder="Search posts..." onChange={setSearch} />
                    <Link to="/admin/blog/create" className={styles.createButton}>+ New Post</Link>
                </div>
            </div>

            {loading ? (
                <p className={styles.message}>Loading posts...</p>
            ) : posts.length === 0 ? (
                <div className={styles.emptyState}>
                    <p>{search ? "No posts match your search." : "No posts yet. Share your first growing guide!"}</p>
                    {!search && <Link to="/admin/blog/create" className={styles.createButton}>Write a post</Link>}
                </div>
            ) : (
                <ul className={styles.list}>
                    {posts.map((post) => (
                        <li key={post.id} className={styles.item}>
                            <SmartImage item={post} alt="" className={styles.thumb} sizes="140px" />

                            <div className={styles.info}>
                                <div className={styles.titleRow}>
                                    <h2 className={styles.postTitle}>{post.title}</h2>
                                    <span className={`${styles.status} ${styles[post.status]}`}>
                                        {STATUS_LABEL[post.status]}
                                    </span>
                                </div>

                                <p className={styles.meta}>
                                    {post.status === "draft"
                                        ? `Last edited ${formatDate(post.updated_at)}`
                                        : `${post.status === "scheduled" ? "Goes live" : "Published"} ${formatDate(post.published_at, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}`}
                                    {" · "}{post.reading_minutes} min read
                                    {" · "}{post.products_count} linked product{post.products_count === 1 ? "" : "s"}
                                </p>

                                {post.tags?.length > 0 && (
                                    <p className={styles.tags}>{post.tags.map((t) => `#${t}`).join("  ")}</p>
                                )}
                            </div>

                            <div className={styles.actions}>
                                {post.status === "published" && (
                                    <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className={styles.viewButton}>
                                        View
                                    </a>
                                )}
                                <Link to={`/admin/blog/edit/${post.id}`} className={styles.editButton}>Edit</Link>
                                <button className={styles.deleteButton} onClick={() => setPostToDelete(post.id)}>
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {pagination.lastPage > 1 && (
                <Pagination currentPage={pagination.currentPage} lastPage={pagination.lastPage} onPageChange={load} />
            )}

            {postToDelete && <DeleteModal onClose={() => setPostToDelete(null)} onDelete={confirmDelete} />}
        </div>
    );
}
