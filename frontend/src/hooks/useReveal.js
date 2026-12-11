import { useEffect, useRef, useState } from "react";

/**
 * Returns [ref, visible]: `visible` turns true once the element scrolls into view
 * (and stays true). Used for fade-in-on-scroll sections and count-up numbers.
 */
export default function useReveal({ threshold = 0.15, rootMargin = "0px 0px -40px 0px" } = {}) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(
        () => typeof IntersectionObserver === "undefined"
    );

    useEffect(() => {
        const node = ref.current;
        if (!node || visible) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold, rootMargin }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [visible, threshold, rootMargin]);

    return [ref, visible];
}
