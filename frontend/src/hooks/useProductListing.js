import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchProducts } from "../services/productService";

/**
 * Product list driven by the URL (?search=&category=&sort=&page=), so filtered
 * views can be shared, bookmarked and restored with the back button.
 *
 * Pass `categoryId` to force a category (category pages); `enabled: false`
 * holds the request until that id is known.
 */
export default function useProductListing({ categoryId = null, enabled = true } = {}) {
    const [params, setParams] = useSearchParams();

    const search = params.get("search") || "";
    const sort = params.get("sort") || "";
    const category = categoryId ?? (params.get("category") || "");
    const page = Number(params.get("page")) || 1;

    const [products, setProducts] = useState([]);
    const [meta, setMeta] = useState({ lastPage: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!enabled) return undefined;

        let cancelled = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);

        fetchProducts({ page, search, category_id: category || null, sort: sort || null })
            .then((res) => {
                if (cancelled) return;
                setProducts(res.data.data);
                setMeta({ lastPage: res.data.last_page, total: res.data.total });
                setError(false);
            })
            .catch(() => !cancelled && setError(true))
            .finally(() => !cancelled && setLoading(false));

        return () => {
            cancelled = true;
        };
    }, [enabled, page, search, category, sort]);

    /** Update one or more filters; any change other than the page resets to page 1. */
    const setFilters = (changes, { replace = false } = {}) => {
        const next = new URLSearchParams(params);

        Object.entries(changes).forEach(([key, value]) => {
            if (value && value !== "all") next.set(key, value);
            else next.delete(key);
        });

        if (!("page" in changes)) next.delete("page");

        setParams(next, { replace });
    };

    return { products, meta, loading, error, search, sort, category, page, setFilters };
}
