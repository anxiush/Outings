import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Compass,
    MapPin,
    Globe,
    Star,
    Heart,
    CalendarDays,
    Sparkles,
    ArrowLeft,
    ArrowRight,
    X,
    RotateCcw,
} from "lucide-react";

import "../../styles/rewind-stories.css";


const TOTAL_SLIDES = 5;


// FORMAT TIMELINE DATE

function formatPeriod(period, isMonthly) {

    const date = new Date(period);

    if (Number.isNaN(date.getTime())) {
        return String(period);
    }

    return date.toLocaleDateString("en-GB", {
        month: "short",
        ...(isMonthly ? { day: "numeric" } : {}),
        timeZone: "UTC",
    });

}


// MAIN STORY COMPONENT

function RewindStories({ rewind, period, onClose }) {

    const [slide, setSlide] = useState(0);

    const total = Number(rewind.total_outings) || 0;

    const favourite = rewind.favourite_category;

    const best = rewind.best_experience;

    const mostVisited = rewind.most_visited_place;

    const timeline = Array.isArray(rewind.timeline)
        ? rewind.timeline
        : [];

    const maxVisits = Math.max(
        1,
        ...timeline.map((item) => Number(item.visits) || 0)
    );

    const categoryPercentage = total > 0
        ? Math.round(
            (Number(favourite?.visits || 0) / total) * 100
        )
        : 0;


    function nextSlide() {

        setSlide((previous) =>
            Math.min(previous + 1, TOTAL_SLIDES - 1)
        );

    }


    function previousSlide() {

        setSlide((previous) =>
            Math.max(previous - 1, 0)
        );

    }


    function renderSlide() {

        switch (slide) {

            // SLIDE 1 — EXPLORATION STATISTICS

            case 0:

                return (

                    <div className="rewind-story-content">

                        <Compass size={48} strokeWidth={1} />

                        <span className="story-eyebrow">
                            Your adventures in numbers
                        </span>

                        <h2 className="story-big-number">
                            {total}
                        </h2>

                        <h3>Adventures worth remembering.</h3>

                        <p>
                            Every outing added another
                            chapter to your story.
                        </p>

                        <div className="story-stats">

                            <div>
                                <MapPin size={22} />
                                <strong>
                                    {rewind.unique_places ?? 0}
                                </strong>
                                <span>Places explored</span>
                            </div>

                            <div>
                                <Globe size={22} />
                                <strong>
                                    {rewind.cities_explored ?? 0}
                                </strong>
                                <span>Cities visited</span>
                            </div>

                            <div>
                                <Star size={22} />
                                <strong>
                                    {Number(
                                        rewind.average_rating || 0
                                    ).toFixed(1)}
                                </strong>
                                <span>Average rating</span>
                            </div>

                        </div>

                    </div>

                );


            // SLIDE 2 — FAVOURITE CATEGORY

            case 1:

                return (

                    <div className="rewind-story-content">

                        <Heart size={48} strokeWidth={1} />

                        <span className="story-eyebrow">
                            Your exploration style
                        </span>

                        <h2>
                            {favourite?.place__category__name ||
                                "Still discovering."}
                        </h2>

                        <h3>Your favourite kind of adventure.</h3>

                        <strong className="story-big-number">
                            {categoryPercentage}%
                        </strong>

                        <p>
                            Of your outings belonged
                            to your most explored category.
                        </p>

                        <div className="story-percentage-track">

                            <div
                                style={{
                                    width: `${Math.min(
                                        100,
                                        categoryPercentage
                                    )}%`,
                                }}
                            />

                        </div>

                        <p>
                            {favourite?.visits ?? 0} outings
                            in this category.
                        </p>

                    </div>

                );


            // SLIDE 3 — FAVOURITE MEMORY

            case 2:

                return (

                    <div className="rewind-story-content">

                        <Star size={48} strokeWidth={1} />

                        <span className="story-eyebrow">
                            A moment that stood out
                        </span>

                        <h2>
                            {best?.title ||
                                best?.place__name ||
                                "Your favourite memory"}
                        </h2>

                        {best && (

                            <>

                                <p>{best.place__name}</p>

                                <div className="story-rating">

                                    {Array.from(
                                        { length: 5 },
                                        (_, index) => (

                                            <Star
                                                key={index}
                                                size={26}
                                                fill={
                                                    index < Number(best.rating)
                                                        ? "currentColor"
                                                        : "none"
                                                }
                                            />

                                        )
                                    )}

                                </div>

                                <h3>{best.rating} / 5</h3>

                                {best.review && (

                                    <blockquote>
                                        “{best.review}”
                                    </blockquote>

                                )}

                            </>

                        )}

                        <div className="story-memory-note">

                            <MapPin size={20} />

                            <span>
                                Most visited destination:
                                {" "}
                                {mostVisited?.place__name ||
                                    "Not available"}
                            </span>

                        </div>

                    </div>

                );


            // SLIDE 4 — TIMELINE

            case 3:

                return (

                    <div className="rewind-story-content">

                        <CalendarDays
                            size={48}
                            strokeWidth={1}
                        />

                        <span className="story-eyebrow">
                            The rhythm of your adventures
                        </span>

                        <h2>Every moment counts.</h2>

                        <p>
                            A little look at when
                            you stepped outside.
                        </p>

                        <div className="story-timeline">

                            {timeline.map((item, index) => (

                                <div
                                    className="story-timeline-row"
                                    key={`${item.period}-${index}`}
                                >

                                    <span>
                                        {formatPeriod(
                                            item.period,
                                            Boolean(rewind.month)
                                        )}
                                    </span>

                                    <div className="story-timeline-track">

                                        <div
                                            style={{
                                                width: `${
                                                    Number(item.visits) /
                                                    maxVisits * 100
                                                }%`,
                                            }}
                                        />

                                    </div>

                                    <strong>
                                        {item.visits}
                                    </strong>

                                </div>

                            ))}

                            {timeline.length === 0 && (
                                <p>No timeline data available.</p>
                            )}

                        </div>

                    </div>

                );


            // SLIDE 5 — CLOSING STORY

            default:

                return (

                    <div className="rewind-story-content">

                        <Sparkles size={60} strokeWidth={1} />

                        <span className="story-eyebrow">
                            Until the next adventure
                        </span>

                        <h2>
                            The world is still waiting.
                        </h2>

                        <p>
                            Here's to more places,
                            more memories and more
                            reasons to go out.
                        </p>

                        <div className="story-closing-actions">

                            <Link
                                to="/app"
                                className="rewind-button"
                            >
                                Keep exploring
                                <ArrowRight size={18} />
                            </Link>

                            <button
                                type="button"
                                className="story-replay"
                                onClick={() => setSlide(0)}
                            >
                                <RotateCcw size={16} />
                                Replay your Rewind
                            </button>

                        </div>

                    </div>

                );

        }

    }


    return (

        <section
            className={`rewind-stories rewind-theme-${slide}`}
            aria-label="Your Rewind story"
        >

            {/* STORY HEADER */}

            <div className="story-topbar">

                <span>Outings / {period}</span>

                <button
                    type="button"
                    className="story-icon-button"
                    onClick={onClose}
                    aria-label="Close Rewind"
                >
                    <X size={22} />
                </button>

            </div>


            {/* PROGRESS INDICATORS */}

            <div className="story-progress">

                {Array.from(
                    { length: TOTAL_SLIDES },
                    (_, index) => (

                        <div
                            key={index}
                            className={
                                index <= slide
                                    ? "is-complete"
                                    : ""
                            }
                        />

                    )
                )}

            </div>


            {/* CURRENT STORY */}

            <div
                key={slide}
                className="story-slide"
                aria-live="polite"
            >

                {renderSlide()}

            </div>


            {/* NAVIGATION */}

            <div className="story-navigation">

                <button
                    type="button"
                    onClick={previousSlide}
                    disabled={slide === 0}
                    aria-label="Previous story"
                >
                    <ArrowLeft size={20} />
                    Previous
                </button>

                <span>
                    {slide + 1} / {TOTAL_SLIDES}
                </span>

                <button
                    type="button"
                    onClick={
                        slide === TOTAL_SLIDES - 1
                            ? onClose
                            : nextSlide
                    }
                >
                    {slide === TOTAL_SLIDES - 1
                        ? "Finish"
                        : "Next"}

                    <ArrowRight size={20} />
                </button>

            </div>

        </section>

    );

}

export default RewindStories;