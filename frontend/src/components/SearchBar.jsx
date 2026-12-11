import { useEffect, useRef, useState } from "react";
import searchIcon from "../assets/icons/magnifier.png";
import styles from "../styles/components/searchBar.module.css";

/**
 * Search input that waits until the visitor pauses typing (300 ms) before calling
 * onChange, so the API isn't hit on every keystroke.
 */
export default function SearchBar({
    onChange,
    placeholder = "Search for products...",
    initialValue = "",
    delay = 300,
}) {
    const [value, setValue] = useState(initialValue);
    const [lastInitial, setLastInitial] = useState(initialValue);
    const onChangeRef = useRef(onChange);

    // Follow outside changes (e.g. "Clear filters"), but not our own debounced echo
    if (initialValue !== lastInitial) {
        setLastInitial(initialValue);
        if (initialValue !== value.trim()) {
            setValue(initialValue);
        }
    }
    const firstRender = useRef(true);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return undefined;
        }

        const timer = setTimeout(() => onChangeRef.current?.(value.trim()), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);

    return (
        <div className={styles.searchBar}>
            <img className={styles.searchIcon} src={searchIcon} alt="" width="20" height="20" />
            <input
                className={styles.searchInput}
                type="search"
                placeholder={placeholder}
                aria-label={placeholder}
                value={value}
                onChange={(e) => setValue(e.target.value)}
            />
        </div>
    );
}
