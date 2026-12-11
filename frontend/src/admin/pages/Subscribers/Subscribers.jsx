import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import DeleteModal from "../../components/DeleteModal";
import Pagination from "../../../components/common/Pagination";
import SearchBar from "../../../components/SearchBar";
import { deleteSubscriber, exportSubscribers, fetchSubscribers } from "../../services/adminSubscriberService";
import { formatDate } from "../../../utils/format";
import styles from "../../styles/pages/blog/posts.module.css";
import own from "../../styles/pages/blog/subscribers.module.css";

export default function Subscribers() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [activeTotal, setActiveTotal] = useState(0);
    const [pagination, setPagination] = useState({ currentPage: 1, lastPage: 1, total: 0 });
    const [toDelete, setToDelete] = useState(null);
    const [exporting, setExporting] = useState(false);

    const load = useCallback(async (page = 1) => {
        setLoading(true);

        try {
            const response = await fetchSubscribers(page, search);
            setRows(response.data.data);
            setActiveTotal(response.data.active_total);
            setPagination({
                currentPage: response.data.current_page,
                lastPage: response.data.last_page,
                total: response.data.total,
            });
        } catch {
            toast.error("Failed to load subscribers.");
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        // Data fetching on mount / when the search changes
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load(1);
    }, [load]);

    async function handleExport() {
        setExporting(true);
        try {
            await exportSubscribers();
        } catch {
            toast.error("Export failed.");
        } finally {
            setExporting(false);
        }
    }

    async function confirmDelete() {
        try {
            await deleteSubscriber(toDelete);
            toast.success("Subscriber removed.");
            await load(pagination.currentPage);
        } catch {
            toast.error("Failed to remove subscriber.");
        } finally {
            setToDelete(null);
        }
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>
                    Newsletter <span className={styles.count}>({activeTotal} active)</span>
                </h1>

                <div className={styles.headerActions}>
                    <SearchBar placeholder="Search emails..." onChange={setSearch} />
                    <button className={styles.createButton} onClick={handleExport} disabled={exporting || activeTotal === 0}>
                        {exporting ? "Exporting…" : "Export CSV"}
                    </button>
                </div>
            </div>

            <p className={own.note}>
                Import the CSV into your email tool (Mailchimp, Brevo, …). It includes each subscriber&apos;s
                personal unsubscribe link: add it to every email you send.
            </p>

            {loading ? (
                <p className={styles.message}>Loading subscribers...</p>
            ) : rows.length === 0 ? (
                <div className={styles.emptyState}>
                    <p>{search ? "No subscribers match your search." : "No subscribers yet. The signup form is on the home page and blog."}</p>
                </div>
            ) : (
                <table className={own.table}>
                    <thead>
                        <tr>
                            <th>Email</th>
                            <th>Subscribed</th>
                            <th>Status</th>
                            <th aria-label="Actions" />
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.id}>
                                <td>{row.email}</td>
                                <td>{formatDate(row.created_at)}</td>
                                <td>
                                    {row.unsubscribed_at ? (
                                        <span className={`${styles.status} ${styles.draft}`}>Unsubscribed</span>
                                    ) : (
                                        <span className={`${styles.status} ${styles.published}`}>Active</span>
                                    )}
                                </td>
                                <td className={own.actionCell}>
                                    <button className={styles.deleteButton} onClick={() => setToDelete(row.id)}>Remove</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {pagination.lastPage > 1 && (
                <Pagination currentPage={pagination.currentPage} lastPage={pagination.lastPage} onPageChange={load} />
            )}

            {toDelete && <DeleteModal onClose={() => setToDelete(null)} onDelete={confirmDelete} />}
        </div>
    );
}
