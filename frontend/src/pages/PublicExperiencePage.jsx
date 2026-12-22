import {
    Link,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    Globe,
    MapPin,
    Star,
    Compass,
    BookOpen,
    CalendarDays,
    AlertCircle,
    RefreshCw,
    LoaderCircle,
    Lock,
} from "lucide-react";

import { usePublicExperience } from "../hooks/usePublicExperience";

import PublicExperienceGallery from "../components/discover/PublicExperienceGallery";
import PublicExperienceMap from "../components/discover/PublicExperienceMap";
import BookmarkButton from "../components/common/BookmarkButton";

import "../styles/public-experience.css";


// ========================================
// FORMAT DATE
// ========================================

function formatDate(value) {

    if (!value) {
        return "Date unavailable";
    }

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

}


// ========================================
// BACK TO DISCOVER
// ========================================

function BackToDiscover() {

    return (

        <Link
            to="/app/discover"
            className="public-story-back"
        >

            <ArrowLeft
                size={18}
                strokeWidth={1.6}
            />

            Back to Discover

        </Link>

    );

}


// ========================================
// STORY RATING
// ========================================

function StoryRating({ rating }) {

    const numericRating = Number(rating);

    if (
        !Number.isInteger(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
    ) {
        return null;
    }

    return (

        <div
            className="public-story-rating"
            aria-label={`Rated ${numericRating} out of 5`}
        >

            <div
                className="public-story-stars"
                aria-hidden="true"
            >

                {[1, 2, 3, 4, 5].map((star) => (

                    <Star
                        key={star}
                        size={18}
                        strokeWidth={1.5}
                        fill={
                            star <= numericRating
                                ? "currentColor"
                                : "none"
                        }
                    />

                ))}

            </div>

            <span>

                {numericRating.toFixed(1)} / 5 rating

            </span>

        </div>

    );

}


// ========================================
// PUBLIC OUTING STORY
// ========================================

function PublicOutingStory({ experience }) {

    const place =
        experience.place_details || {};

    const title =
        experience.title ||
        place.name ||
        "An untold adventure";

    const category =
        place.category_name || "Experience";

    const username =
        experience.username || "An explorer";

    const review =
        experience.review?.trim() || "";

    const location = [
        place.name,
        place.city,
    ]
        .filter(Boolean)
        .filter(
            (value, index, values) =>
                values.indexOf(value) === index
        )
        .join(", ");


    return (

        <article className="public-outing-story">

            {/* STORY HEADER */}

            <header className="public-story-header">

                <div className="public-story-eyebrow">

                    <span>The community journal</span>

                    <span aria-hidden="true">/</span>

                    <span>{category}</span>

                </div>


                <h1>{title}</h1>


                {location && (

                    <div className="public-story-location">

                        <MapPin
                            size={19}
                            strokeWidth={1.5}
                        />

                        <span>{location}</span>

                    </div>

                )}


                {/* AUTHOR AND RATING */}

                <div className="public-story-metadata">

                    <div className="public-story-author">

                        <div
                            className="public-story-avatar"
                            aria-hidden="true"
                        >

                            {username.charAt(0).toUpperCase()}

                        </div>


                        <div className="public-story-author-info">

                            <strong>{username}</strong>

                            <span>
                                Community explorer
                            </span>

                            <div className="public-story-date">

                                <CalendarDays
                                    size={13}
                                    strokeWidth={1.5}
                                />

                                <time dateTime={experience.visit_date}>

                                    Visited on{" "}

                                    {formatDate(experience.visit_date)}

                                </time>

                            </div>

                        </div>

                    </div>


                    <StoryRating
                        rating={experience.rating}
                    />

                </div>

            </header>


            {/* EXPERIENCE PHOTOGRAPH GALLERY */}

            <PublicExperienceGallery
                key={experience.id}
                experienceId={experience.id}
                title={title}
            />


            {/* FULL EXPERIENCE REVIEW */}

            <section
                className="public-story-section"
                aria-labelledby="public-review-heading"
            >

                <span className="public-section-eyebrow">

                    01 — The experience

                </span>


                <h2 id="public-review-heading">

                    The story behind the outing.

                </h2>


                {review ? (

                    <div className="public-story-review">

                        {review}

                    </div>

                ) : (

                    <div className="public-review-empty">

                        <BookOpen
                            size={25}
                            strokeWidth={1.3}
                        />

                        <p>

                            This explorer hasn't added a written
                            review yet.

                        </p>

                    </div>

                )}

            </section>


            {/* DESTINATION INFORMATION */}

            <section
                className="public-story-section"
                aria-labelledby="public-destination-heading"
            >

                <span className="public-section-eyebrow">

                    02 — The destination

                </span>


                <h2 id="public-destination-heading">

                    Where it happened.

                </h2>


                <div className="public-destination-card">

                    <div className="public-destination-icon">

                        <MapPin
                            size={30}
                            strokeWidth={1.3}
                        />

                    </div>


                    <div className="public-destination-info">

                        <span>{category}</span>

                        <h3>

                            {place.name || "Unknown destination"}

                        </h3>


                        {place.address && (

                            <p>{place.address}</p>

                        )}


                        {place.city && (

                            <p>{place.city}</p>

                        )}

                    </div>

                </div>


                {/* WISHLIST BOOKMARK ACTION */}

                <div className="public-wishlist-action">

                    <BookmarkButton
                        placeId={place.id || experience.place}
                    />

                    <span>

                        Save or remove this place from your wishlist

                    </span>

                </div>


                {/* INTERACTIVE LOCATION MAP */}

                <PublicExperienceMap
                    place={place}
                />

            </section>


            {/* STORY FOOTER */}

            <footer className="public-story-footer">

                <Compass
                    size={32}
                    strokeWidth={1.1}
                />

                <h3>Every outing has a story.</h3>

                <p>

                    Discover more moments shared by people
                    who love exploring the world.

                </p>

                <BackToDiscover />

            </footer>

        </article>

    );

}


// ========================================
// PUBLIC EXPERIENCE PAGE
// ========================================

function PublicExperiencePage() {

    const { experienceId } = useParams();


    const {
        experience,
        loading,
        error,
        errorType,
        refreshExperience,
    } = usePublicExperience(experienceId);


    const unavailable = [
        "not-found",
        "invalid-id",
        "forbidden",
    ].includes(errorType);


    return (

        <main className="public-experience-page">

            {/* TOP NAVIGATION */}

            <div className="public-story-topbar">

                <BackToDiscover />

                <div className="public-story-visibility">

                    <Globe
                        size={16}
                        strokeWidth={1.5}
                    />

                    Community story

                </div>

            </div>


            {/* LOADING STATE */}

            {loading ? (

                <div
                    className="public-story-state"
                    role="status"
                >

                    <LoaderCircle
                        size={38}
                        strokeWidth={1.3}
                        className="public-story-spinner"
                    />

                    <h2>Finding your adventure.</h2>

                    <p>

                        Retrieving this community experience.

                    </p>

                </div>


                /* ERROR STATE */

            ) : error ? (

                <div
                    className="public-story-state"
                    role="alert"
                >

                    {unavailable ? (

                        <Lock
                            size={44}
                            strokeWidth={1.2}
                        />

                    ) : (

                        <AlertCircle
                            size={44}
                            strokeWidth={1.2}
                        />

                    )}


                    <h2>

                        {unavailable
                            ? "This story is unavailable."
                            : "Something went wrong."}

                    </h2>


                    <p>{error}</p>


                    {unavailable ||
                        errorType === "unauthorized" ? (

                        <BackToDiscover />

                    ) : (

                        <button
                            type="button"
                            onClick={refreshExperience}
                            className="public-story-retry"
                        >

                            <RefreshCw
                                size={16}
                                strokeWidth={1.6}
                            />

                            Try again

                        </button>

                    )}

                </div>


                /* SUCCESS STATE */

            ) : experience ? (

                <PublicOutingStory
                    key={experience.id}
                    experience={experience}
                />

            ) : (

                <div className="public-story-state">

                    <Compass
                        size={44}
                        strokeWidth={1.2}
                    />

                    <h2>No experience found.</h2>

                    <BackToDiscover />

                </div>

            )}

        </main>

    );

}

export default PublicExperiencePage;