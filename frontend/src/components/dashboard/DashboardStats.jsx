import {
    Compass,
    MapPin,
    Map,
    Star,
    Globe,
    Bookmark,
} from "lucide-react";

import "../../styles/dashboard-stats.css";


// ========================================
// FORMAT STATISTICS
// ========================================

function formatNumber(value) {

    if (value === null || value === undefined) {
        return "—";
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? number.toLocaleString("en-IN")
        : "—";

}


function formatRating(value) {

    if (value === null || value === undefined) {
        return "—";
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? number.toFixed(1)
        : "—";

}


// ========================================
// REUSABLE STATISTICS CARD
// ========================================

function StatCard({
    icon: Icon,
    label,
    value,
    description,
    accent,
}) {

    return (

        <article className={`dashboard-stat-card ${accent || ""}`}>

            <div className="dashboard-stat-icon">

                <Icon
                    size={23}
                    strokeWidth={1.5}
                />

            </div>

            <div className="dashboard-stat-value">

                {value}

            </div>

            <h3 className="dashboard-stat-label">

                {label}

            </h3>

            <p className="dashboard-stat-description">

                {description}

            </p>

        </article>

    );

}


// ========================================
// DASHBOARD STATISTICS
// ========================================

function DashboardStats({ dashboard }) {

    if (!dashboard) {
        return null;
    }


    const statistics = [

        {
            id: "outings",
            icon: Compass,
            label: "Total outings",
            value: formatNumber(dashboard.total_outings),
            description: "Memories collected",
            accent: "stat-terracotta",
        },

        {
            id: "places",
            icon: MapPin,
            label: "Places explored",
            value: formatNumber(dashboard.unique_places),
            description: "Unique destinations",
            accent: "stat-sage",
        },

        {
            id: "cities",
            icon: Map,
            label: "Cities visited",
            value: formatNumber(dashboard.cities_explored),
            description: "Beyond familiar streets",
            accent: "stat-sand",
        },

        {
            id: "rating",
            icon: Star,
            label: "Average rating",
            value: Number(dashboard.total_outings) === 0
                ? "—"
                : formatRating(dashboard.average_rating),
            description: "Your experiences out of 5",
            accent: "stat-sand",
        },

        {
            id: "public",
            icon: Globe,
            label: "Public stories",
            value: formatNumber(dashboard.public_experiences),
            description: "Memories shared",
            accent: "stat-sage",
        },

        {
            id: "wishlist",
            icon: Bookmark,
            label: "Wishlist",
            value: formatNumber(dashboard.wishlist_count),
            description: "Adventures yet to come",
            accent: "stat-terracotta",
        },

    ];


    return (

        <section
            className="dashboard-stats"
            aria-labelledby="dashboard-stats-heading"
        >

            <div className="dashboard-stats-heading">

                <span className="dashboard-stats-eyebrow">

                    01 — Your exploration footprint

                </span>

                <h2 id="dashboard-stats-heading">

                    Every adventure counts.

                </h2>

                <p>

                    A collection of little moments,
                    measured in memories.

                </p>

            </div>


            <div className="dashboard-stats-grid">

                {statistics.map((statistic) => (

                    <StatCard
                        key={statistic.id}
                        icon={statistic.icon}
                        label={statistic.label}
                        value={statistic.value}
                        description={statistic.description}
                        accent={statistic.accent}
                    />

                ))}

            </div>

        </section>

    );

}

export default DashboardStats;