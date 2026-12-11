import useReveal from "../../hooks/useReveal";
import styles from "../../styles/components/common/reveal.module.css";

/** Fades and lifts its children into place the first time they scroll into view. */
export default function Reveal({ children, as: Tag = "div", delay = 0, className = "", ...rest }) {
    const [ref, visible] = useReveal();

    return (
        <Tag
            ref={ref}
            className={`${styles.reveal} ${visible ? styles.visible : ""} ${className}`}
            style={delay ? { transitionDelay: `${delay}ms` } : undefined}
            {...rest}
        >
            {children}
        </Tag>
    );
}
