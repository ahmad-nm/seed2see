import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { createPost, fetchAdminPost, previewPost, updatePost } from "../../services/adminBlogService";
import { fetchProducts } from "../../../services/productService";
import styles from "../../styles/pages/blog/postForm.module.css";
import proseStyles from "../../../styles/pages/blog/blogPost.module.css";

const EMPTY = {
    title: "",
    slug: "",
    excerpt: "",
    body: "",
    tags: "",
    status: "draft",
    published_at: "",
};

/** ISO string -> value for <input type="datetime-local"> in the admin's own timezone */
function toLocalInput(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

const MARKDOWN_HELP = [
    ["## Heading", "Section heading"],
    ["**bold**", "Bold text"],
    ["- item", "Bullet list"],
    ["1. step", "Numbered list"],
    ["> tip", "Highlighted tip"],
    ["[text](/products)", "Link"],
];

/** Create and edit share this form: /admin/blog/create and /admin/blog/edit/:id */
export default function PostForm() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();

    const [form, setForm] = useState(EMPTY);
    const [image, setImage] = useState(null);           // newly chosen File
    const [currentImage, setCurrentImage] = useState(null); // URL of the saved cover
    const [removeImage, setRemoveImage] = useState(false);
    const [selectedProducts, setSelectedProducts] = useState([]); // [{id, name}]
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(isEdit);
    const [tab, setTab] = useState("write");
    const [preview, setPreview] = useState({ html: "", reading_minutes: 1 });
    const [previewLoading, setPreviewLoading] = useState(false);

    const [productSearch, setProductSearch] = useState("");
    const [productResults, setProductResults] = useState([]);
    const bodyRef = useRef(null);

    // ---------- Load existing post ----------
    useEffect(() => {
        if (!isEdit) return;

        fetchAdminPost(id)
            .then((post) => {
                setForm({
                    title: post.title ?? "",
                    slug: post.slug ?? "",
                    excerpt: post.excerpt ?? "",
                    body: post.body ?? "",
                    tags: (post.tags ?? []).join(", "),
                    status: post.published_at ? "published" : "draft",
                    published_at: toLocalInput(post.published_at),
                });
                setCurrentImage(post.image_url);
                setSelectedProducts(post.products ?? []);
            })
            .catch(() => {
                toast.error("Couldn't load this post.");
                navigate("/admin/blog");
            })
            .finally(() => setLoading(false));
    }, [id, isEdit, navigate]);

    // ---------- Product picker search (debounced) ----------
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchProducts({ page: 1, search: productSearch })
                .then((res) => setProductResults(res.data.data))
                .catch(() => setProductResults([]));
        }, 250);

        return () => clearTimeout(timer);
    }, [productSearch]);

    // ---------- Preview tab ----------
    useEffect(() => {
        if (tab !== "preview") return undefined;

        let cancelled = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPreviewLoading(true);

        previewPost(form.body)
            .then((data) => !cancelled && setPreview(data))
            .catch(() => !cancelled && setPreview({ html: "<p>Preview unavailable.</p>", reading_minutes: 1 }))
            .finally(() => !cancelled && setPreviewLoading(false));

        return () => {
            cancelled = true;
        };
    }, [tab, form.body]);

    const imagePreviewUrl = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);

    useEffect(() => () => imagePreviewUrl && URL.revokeObjectURL(imagePreviewUrl), [imagePreviewUrl]);

    const shownImage = imagePreviewUrl || (!removeImage ? currentImage : null);

    const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const toggleProduct = (product) => {
        setSelectedProducts((prev) =>
            prev.some((p) => p.id === product.id)
                ? prev.filter((p) => p.id !== product.id)
                : [...prev, { id: product.id, name: product.name }]
        );
    };

    /** Wrap the selected text in the body editor (toolbar buttons) */
    const insert = (before, after = "", placeholder = "text") => {
        const el = bodyRef.current;
        if (!el) return;

        const { selectionStart: start, selectionEnd: end, value } = el;
        const selected = value.slice(start, end) || placeholder;
        const next = value.slice(0, start) + before + selected + after + value.slice(end);

        setForm((prev) => ({ ...prev, body: next }));

        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(start + before.length, start + before.length + selected.length);
        });
    };

    async function handleSubmit(event) {
        event.preventDefault();
        setSaving(true);
        setErrors({});

        const data = new FormData();
        data.append("title", form.title);
        data.append("slug", form.slug);
        data.append("excerpt", form.excerpt);
        data.append("body", form.body);
        data.append("tags", form.tags);
        data.append("status", form.status);
        data.append("product_ids", selectedProducts.map((p) => p.id).join(","));

        if (form.status === "published" && form.published_at) {
            data.append("published_at", new Date(form.published_at).toISOString());
        }

        if (image) data.append("image", image);
        if (removeImage && !image) data.append("remove_image", "1");

        try {
            const result = isEdit ? await updatePost(id, data) : await createPost(data);
            const status = result.post?.status;

            toast.success(
                status === "published" ? "Post published!" : status === "scheduled" ? "Post scheduled." : "Draft saved."
            );
            navigate("/admin/blog");
        } catch (error) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
                toast.error("Please fix the highlighted fields.");
            } else {
                toast.error("Couldn't save the post. Please try again.");
                console.error(error);
            }
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <div className={styles.container}><p>Loading post...</p></div>;
    }

    const err = (field) => errors[field] && <span className={styles.error}>{errors[field][0]}</span>;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Link to="/admin/blog" className={styles.back}>← All posts</Link>
                <h1 className={styles.title}>{isEdit ? "Edit Post" : "New Post"}</h1>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
                {/* ---------- Main column ---------- */}
                <div className={styles.mainColumn}>
                    <label className={styles.label} htmlFor="title">Title *</label>
                    <input
                        id="title"
                        className={`${styles.input} ${styles.titleInput}`}
                        value={form.title}
                        onChange={set("title")}
                        placeholder="How to grow basil at home"
                        required
                    />
                    {err("title")}

                    <label className={styles.label} htmlFor="excerpt">
                        Excerpt <span className={styles.hint}>(shown on cards and search results, {500 - form.excerpt.length} left)</span>
                    </label>
                    <textarea
                        id="excerpt"
                        className={styles.textarea}
                        rows={3}
                        maxLength={500}
                        value={form.excerpt}
                        onChange={set("excerpt")}
                        placeholder="A one or two sentence summary of the guide."
                    />
                    {err("excerpt")}

                    <div className={styles.editorHeader}>
                        <label className={styles.label} htmlFor="body">Content *</label>

                        <div className={styles.tabs} role="tablist">
                            <button type="button" role="tab" aria-selected={tab === "write"}
                                className={tab === "write" ? styles.tabActive : styles.tab}
                                onClick={() => setTab("write")}>Write</button>
                            <button type="button" role="tab" aria-selected={tab === "preview"}
                                className={tab === "preview" ? styles.tabActive : styles.tab}
                                onClick={() => setTab("preview")}>Preview</button>
                        </div>
                    </div>

                    {tab === "write" ? (
                        <>
                            <div className={styles.toolbar}>
                                <button type="button" onClick={() => insert("\n## ", "\n", "Heading")} title="Heading">H2</button>
                                <button type="button" onClick={() => insert("**", "**")} title="Bold"><b>B</b></button>
                                <button type="button" onClick={() => insert("*", "*")} title="Italic"><i>I</i></button>
                                <button type="button" onClick={() => insert("\n- ", "", "List item")} title="Bullet list">• List</button>
                                <button type="button" onClick={() => insert("\n1. ", "", "Step")} title="Numbered list">1. List</button>
                                <button type="button" onClick={() => insert("\n> **Tip:** ", "\n", "Your tip")} title="Tip box">Tip</button>
                                <button type="button" onClick={() => insert("[", "](/products)", "link text")} title="Link">Link</button>
                            </div>
                            <textarea
                                id="body"
                                ref={bodyRef}
                                className={`${styles.textarea} ${styles.bodyInput}`}
                                value={form.body}
                                onChange={set("body")}
                                placeholder={"Write your guide here using Markdown.\n\n## Sowing\n\n1. Fill a pot with compost\n2. Sow seeds 0.5 cm deep"}
                                required
                            />
                        </>
                    ) : (
                        <div className={styles.previewBox}>
                            {previewLoading ? (
                                <p className={styles.hint}>Rendering preview…</p>
                            ) : (
                                <>
                                    <p className={styles.hint}>≈ {preview.reading_minutes} min read</p>
                                    <div
                                        className={proseStyles.prose}
                                        dangerouslySetInnerHTML={{ __html: preview.html || "<p><em>Nothing to preview yet.</em></p>" }}
                                    />
                                </>
                            )}
                        </div>
                    )}
                    {err("body")}

                    <details className={styles.help}>
                        <summary>Formatting help</summary>
                        <table>
                            <tbody>
                                {MARKDOWN_HELP.map(([code, label]) => (
                                    <tr key={code}><td><code>{code}</code></td><td>{label}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </details>
                </div>

                {/* ---------- Sidebar ---------- */}
                <aside className={styles.sidebar}>
                    <div className={styles.panel}>
                        <h2 className={styles.panelTitle}>Publishing</h2>

                        <div className={styles.radioGroup}>
                            <label className={styles.radio}>
                                <input type="radio" name="status" value="draft"
                                    checked={form.status === "draft"} onChange={set("status")} />
                                Draft <span className={styles.hint}>(only admins can see it)</span>
                            </label>
                            <label className={styles.radio}>
                                <input type="radio" name="status" value="published"
                                    checked={form.status === "published"} onChange={set("status")} />
                                Published
                            </label>
                        </div>

                        {form.status === "published" && (
                            <>
                                <label className={styles.label} htmlFor="published_at">
                                    Publish date <span className={styles.hint}>(empty = now, future = scheduled)</span>
                                </label>
                                <input
                                    id="published_at"
                                    type="datetime-local"
                                    className={styles.input}
                                    value={form.published_at}
                                    onChange={set("published_at")}
                                />
                                {err("published_at")}
                            </>
                        )}

                        <button type="submit" className={styles.submit} disabled={saving}>
                            {saving
                                ? "Saving…"
                                : form.status === "draft"
                                    ? "Save draft"
                                    : form.published_at && new Date(form.published_at) > new Date()
                                        ? "Schedule"
                                        : isEdit ? "Update post" : "Publish"}
                        </button>
                    </div>

                    <div className={styles.panel}>
                        <h2 className={styles.panelTitle}>Cover image</h2>

                        {shownImage ? (
                            <div className={styles.coverPreview}>
                                <img src={shownImage} alt="Cover preview" />
                                <button type="button" className={styles.removeCover}
                                    onClick={() => { setImage(null); setRemoveImage(true); }}>
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <p className={styles.hint}>No cover yet. A default image is used.</p>
                        )}

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className={styles.file}
                            onChange={(e) => {
                                setImage(e.target.files[0] ?? null);
                                setRemoveImage(false);
                            }}
                        />
                        <p className={styles.hint}>Landscape works best (e.g. 1600×1000), up to 4 MB.</p>
                        {err("image")}
                    </div>

                    <div className={styles.panel}>
                        <h2 className={styles.panelTitle}>Details</h2>

                        <label className={styles.label} htmlFor="tags">
                            Tags <span className={styles.hint}>(comma separated)</span>
                        </label>
                        <input id="tags" className={styles.input} value={form.tags} onChange={set("tags")}
                            placeholder="herbs, beginner, indoor" />
                        {err("tags")}

                        <label className={styles.label} htmlFor="slug">
                            URL slug <span className={styles.hint}>(optional)</span>
                        </label>
                        <input id="slug" className={styles.input} value={form.slug} onChange={set("slug")}
                            placeholder="generated-from-title" />
                        <p className={styles.hint}>seed2see.com/blog/{form.slug || "…"}</p>
                        {err("slug")}
                    </div>

                    <div className={styles.panel}>
                        <h2 className={styles.panelTitle}>Shop this guide</h2>
                        <p className={styles.hint}>Products shown at the end of the post.</p>

                        {selectedProducts.length > 0 && (
                            <ul className={styles.selected}>
                                {selectedProducts.map((p) => (
                                    <li key={p.id}>
                                        {p.name}
                                        <button type="button" aria-label={`Remove ${p.name}`} onClick={() => toggleProduct(p)}>×</button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <input
                            className={styles.input}
                            type="search"
                            placeholder="Search products…"
                            value={productSearch}
                            onChange={(e) => setProductSearch(e.target.value)}
                        />

                        <ul className={styles.productResults}>
                            {productResults.map((product) => {
                                const checked = selectedProducts.some((p) => p.id === product.id);
                                return (
                                    <li key={product.id}>
                                        <label>
                                            <input type="checkbox" checked={checked} onChange={() => toggleProduct(product)} />
                                            {product.name}
                                        </label>
                                    </li>
                                );
                            })}
                            {productResults.length === 0 && <li className={styles.hint}>No products found.</li>}
                        </ul>
                    </div>
                </aside>
            </form>
        </div>
    );
}
