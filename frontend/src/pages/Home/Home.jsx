import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import AboutIntro from "../../components/home/AboutIntro";
import CTA from "../../components/home/CTA";
import FeaturedProducts from "../../components/home/FeaturedProducts";
import HomeHero from "../../components/home/HomeHero";
import LatestGuides from "../../components/home/LatestGuides";
import SeasonalPlanting from "../../components/home/SeasonalPlanting";
import StatsBar from "../../components/home/StatsBar";
import WhoWeAre from "../../components/home/WhoWeAre";
import NewsletterSignup from "../../components/common/NewsletterSignup";
import Reveal from "../../components/common/Reveal";

import styles from "../../styles/pages/home.module.css";

export default function Home() {
    const [params, setParams] = useSearchParams();

    // Landing here from a newsletter "unsubscribe" link
    useEffect(() => {
        if (params.get("unsubscribed") === "1") {
            toast.info("You've been unsubscribed. Sorry to see you go!");
            setParams({}, { replace: true });
        }
    }, [params, setParams]);

    return (
        <div className={styles.Home}>
            <title>Seed2See | Sustainable Seeds & Natural Products</title>
            <HomeHero />
            <Reveal><AboutIntro /></Reveal>
            <StatsBar />
            <Reveal><WhoWeAre /></Reveal>
            <SeasonalPlanting />
            <Reveal><FeaturedProducts /></Reveal>
            <LatestGuides />
            <NewsletterSignup />
            <CTA />
        </div>
    );
}
