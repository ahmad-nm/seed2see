import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import styles from '../../styles/components/home/hero.module.css';

import hero4 from '../../assets/images/hero/hero-4.webp';
import hero4Small from '../../assets/images/hero/hero-4-sm.webp';
import hero5 from '../../assets/images/hero/hero-5.webp';
import hero5Small from '../../assets/images/hero/hero-5-sm.webp';
import hero3 from '../../assets/images/hero/hero-3.webp';
import hero3Small from '../../assets/images/hero/hero-3-sm.webp';

const SLIDES = [
    {
        image: hero4,
        imageSmall: hero4Small,
        title: "Seeds are our life & culture",
        description: "Authentic, Sustainable Seeds – Modern Roots"
    },
    {
        image: hero5,
        imageSmall: hero5Small,
        title: "Conserve today, to preserve tomorrow",
        description: "Conserving to future generations"
    },
    {
        image: hero3,
        imageSmall: hero3Small,
        title: "Protecting our planet",
        description: "Eco-friendly practices for a better tomorrow"
    }
];

const SLIDE_INTERVAL_MS = 5000;

// Phones get the smaller square versions (the wide ones would be cropped anyway).
function useSmallImages() {
    const query = '(max-width: 600px)';
    const [small, setSmall] = useState(() => window.matchMedia(query).matches);

    useEffect(() => {
        const media = window.matchMedia(query);
        const onChange = (e) => setSmall(e.matches);
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    return small;
}

export default function HomeHero() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();
    const small = useSmallImages();

    const imageOf = (slide) => (small ? slide.imageSmall : slide.image);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
        }, SLIDE_INTERVAL_MS);
        return () => clearInterval(interval);
    }, []);

    // Only the first slide's image is requested up front; the others are attached
    // once the page has finished loading, so they never compete with it.
    const [restReady, setRestReady] = useState(() => document.readyState === 'complete');

    useEffect(() => {
        if (restReady) return undefined;
        const onLoad = () => setRestReady(true);
        window.addEventListener('load', onLoad, { once: true });
        return () => window.removeEventListener('load', onLoad);
    }, [restReady]);

    const slide = SLIDES[currentSlide];

    return (
        <section className={styles.hero} aria-roledescription="carousel">
            {/* One layer per slide; the active one fades in over the others */}
            {SLIDES.map((item, index) => (
                <div
                    key={item.title}
                    className={`${styles.slide} ${index === currentSlide ? styles.slideActive : ''}`}
                    style={index === 0 || restReady ? { backgroundImage: `url(${imageOf(item)})` } : undefined}
                    aria-hidden="true"
                />
            ))}

            <div className={styles.heroOverlay} />

            <div className={styles.heroContent} key={currentSlide}>
                <h1>{slide.title}</h1>
                <p>{slide.description}</p>

                <button
                    onClick={() => navigate('/about', { state: { scrollTo: 'join' } })}
                >
                    Join us
                </button>
            </div>

            <div className={styles.dots}>
                {SLIDES.map((_, index) => (
                    <button
                        key={index}
                        aria-label={`Show slide ${index + 1}`}
                        className={
                            index === currentSlide
                                ? styles.activeDot
                                : styles.dot
                        }
                        onClick={() => setCurrentSlide(index)}
                    />
                ))}
            </div>
        </section>
    );
}
