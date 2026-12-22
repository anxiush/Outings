import { useMemo } from "react";

import { Link } from "react-router-dom";

import {
    Sparkles,
    Star,
    Globe,
    Bookmark,
    ArrowUpRight,
    Compass,
} from "lucide-react";

import { useExperiences } from "../../hooks/useExperiences";

import "../../styles/dashboard-highlights.css";


// ========================================
// FIND HIGHEST-RATED EXPERIENCE
// ========================================

function getBestExperience(experiences) {

    if (!Array.isArray(experiences)) {
        return null;
    }

    return experiences
        .filter((experience) => {

            const rating = Number(experience.rating);

            return Number.isFinite(rating) &&
                rating >= 1 &&
                rating <= 5;

        })
        .sort((first, second) =>

            Number(second.rating) -
            Number(first.rating) ||

            new Date(second.visit_date) -
            new Date(first.visit_date)

        )[0] || null;

}


// ========================================
// FORMAT COUNT
// ========================================

function formatCount(value, singular, plural) {

    if (value === null || value === undefined) {
        return "—";
    }

    const count = Number(value);

    if (!Number.isFinite(count) || count < 0) {
        return "—";
    }

    return `${count.toLocaleString("en-IN")} ${
        count === 1 ? singular : plural
    }`;

}


// ========================================
// HIGHEST-RATED EXPERIENCE
// ========================================

function BestExperience({ experience }) {

    const rating = Number(experience.rating);

    const place = experience.place_details || {};

    const title =
        experience.title ||
        place.name ||
        "A memorable outing";


    return (

        <div className="highlight-best-experience">

            <div className="highlight-best-icon">

                <Star
                    size={28}
                    strokeWidth={1.4}
                />

            </div>


            <div className="highlight-best-content">

                <span className="highlight-label">

                    Highest-rated experience

                </span>

                <h3>{title}</h3>

                {place.name && place.name !== title && (

                    <p>{place.name}</p>

                )}


                {/* RATING STARS */}

                <div
                    className="highlight-rating"
                    aria-label={`${rating} out of 5 stars`}
                >

                    <div
                        className="highlight-stars"
                        aria-hidden="true"
                    >

                        {Array.from(
                            { length: 5 },
                            (_, index) => (

                                <Star
                                    key={index}
                                    size={16}
                                    strokeWidth={1.5}
                                    fill={
                                        index < rating
                                            ? "currentColor"
                                            : "none"
                                    }
                                />

                            )
                        )}

                    </div>

                    <span>

                        {rating.toFixed(1)} / 5

                    </span>

                </div>

            </div>

        </div>

    );

}


// ========================================
// PERSONAL MILESTONE
// ========================================

function HighlightMilestone({
    icon: Icon,
    value,
    description,
}) {

    return (

        <div className="highlight-milestone">

            <Icon
                size={22}
                strokeWidth={1.4}
            />

            <strong>{value}</strong>

            <p>{description}</p>

        </div>

    );

}


// ========================================
// DASHBOARD PERSONAL HIGHLIGHTS
// ========================================

function DashboardHighlights({ dashboard }) {

    const {
        experiences,
        loading,
        error,
    } = useExperiences();


    const bestExperience = useMemo(

        () => getBestExperience(experiences),

        [experiences]

    );


    return (

        <section
            className="dashboard-highlights"
            aria-labelledby="dashboard-highlights-heading"
        >

            {/* SECTION HEADER */}

            <div className="highlights-heading">

                <div className="highlights-heading-content">

                    <span className="highlights-eyebrow">

                        05 — Moments that matter

                    </span>

                    <h2 id="dashboard-highlights-heading">

                        More than just places.

                    </h2>

                    <p>

                        Every adventure leaves something
                        behind. These are a few highlights
                        from your journey.

                    </p>

                </div>


                <Sparkles
                    size={34}
                    strokeWidth={1.2}
                    className="highlights-decoration"
                />

            </div>


            {/* HIGHEST-RATED EXPERIENCE */}

            {loading ? (

                <div
                    className="highlight-empty"
                    role="status"
                >

                    <Compass size={28} />

                    <p>Gathering your favourite memories.</p>

                </div>

            ) : error ? (

                <div className="highlight-empty">

                    <Compass size={28} />

                    <p>

                        Your favourite memory is
                        temporarily unavailable.

                    </p>

                </div>

            ) : bestExperience ? (

                <BestExperience
                    experience={bestExperience}
                />

            ) : (

                <div className="highlight-empty">

                    <Compass
                        size={32}
                        strokeWidth={1.3}
                    />

                    <h3>Your story is just beginning.</h3>

                    <p>

                        Record your first outing to
                        discover your personal highlights.

                    </p>

                </div>

            )}


            {/* PERSONAL MILESTONES */}

            <div className="highlights-milestones">

                <HighlightMilestone
                    icon={Globe}
                    value={formatCount(
                        dashboard.cities_explored,
                        "city",
                        "cities"
                    )}
                    description="Your world keeps growing."
                />


                <HighlightMilestone
                    icon={Bookmark}
                    value={formatCount(
                        dashboard.wishlist_count,
                        "place",
                        "places"
                    )}
                    description="Still waiting to be explored."
                />

            </div>


            {/* JOURNAL SHORTCUT */}

            <Link
                to="/app/journal"
                className="highlights-journal-link"
            >

                <span>Revisit your memories</span>

                <ArrowUpRight
                    size={20}
                    strokeWidth={1.5}
                />

            </Link>

        </section>

    );

}

export default DashboardHighlights;