import styles from "../../styles/components/common/pagination.module.css";

/** 1 … 4 5 [6] 7 8 … 20: keeps the bar short no matter how many pages there are. */
function pageWindow(current, last, radius = 2) {
    const pages = new Set([1, last]);

    for (let p = current - radius; p <= current + radius; p++) {
        if (p >= 1 && p <= last) pages.add(p);
    }

    const sorted = [...pages].sort((a, b) => a - b);
    const items = [];

    sorted.forEach((page, i) => {
        if (i > 0 && page - sorted[i - 1] > 1) {
            items.push(`gap-${page}`);
        }
        items.push(page);
    });

    return items;
}

export default function Pagination({ currentPage, lastPage, onPageChange }) {
    const handlePageChange = (page) => {
        if (page >= 1 && page <= lastPage && page !== currentPage) {
            onPageChange(page);
        }
    };

    return (
        <nav className={styles.pagination} aria-label="Pagination">
            <button
                className={styles.pageButton}
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
            >
                Previous
            </button>

            {pageWindow(currentPage, lastPage).map((item) =>
                typeof item === "string" ? (
                    <span key={item} className={styles.gap} aria-hidden="true">…</span>
                ) : (
                    <button
                        key={item}
                        className={`${styles.pageButton} ${currentPage === item ? styles.activePage : ""}`}
                        onClick={() => handlePageChange(item)}
                        aria-current={currentPage === item ? "page" : undefined}
                    >
                        {item}
                    </button>
                )
            )}

            <button
                className={styles.pageButton}
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === lastPage}
            >
                Next
            </button>
        </nav>
    );
}
