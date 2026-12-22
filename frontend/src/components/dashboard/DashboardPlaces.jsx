import {
    MapPin,
    Trophy,
    Compass,
} from "lucide-react";

import "../../styles/dashboard-places.css";


// ========================================
// PREPARE MOST VISITED PLACES
// ========================================

function preparePlaces(mostVisitedPlaces) {

    if (!Array.isArray(mostVisitedPlaces)) {
        return [];
    }

    return mostVisitedPlaces
        .map((place) => ({

            id: place.place__id,

            name: place.place__name || "Unnamed destination",

            visits: Number(place.visits),

        }))
        .filter((place) =>

            Number.isFinite(place.visits) &&
            place.visits > 0

        )
        .sort((first, second) =>

            second.visits - first.visits ||
            first.name.localeCompare(second.name)

        )
        .slice(0, 5);

}


// ========================================
// VISITED PLACE ROW
// ========================================

function VisitedPlace({
    place,
    rank,
}) {

    const isFirst = rank === 1;

    const Icon = isFirst ? Trophy : MapPin;


    return (

        <article
            className={
                `dashboard-visited-place ${
                    isFirst ? "is-top-place" : ""
                }`
            }
        >

            {/* RANK */}

            <span className="visited-place-rank">

                {String(rank).padStart(2, "0")}

            </span>


            {/* PLACE ICON */}

            <div className="visited-place-icon">

                <Icon
                    size={21}
                    strokeWidth={1.5}
                />

            </div>


            {/* PLACE INFORMATION */}

            <div className="visited-place-info">

                <h3>{place.name}</h3>

                <span>

                    {isFirst
                        ? "Most visited destination"
                        : "Explored destination"}

                </span>

            </div>


            {/* VISIT COUNT */}

            <div className="visited-place-count">

                <strong>{place.visits}</strong>

                <span>

                    {place.visits === 1
                        ? "visit"
                        : "visits"}

                </span>

            </div>

        </article>

    );

}


// ========================================
// DASHBOARD MOST VISITED PLACES
// ========================================

function DashboardPlaces({
    mostVisitedPlaces = [],
}) {

    const places = preparePlaces(mostVisitedPlaces);


    return (

        <section
            className="dashboard-places"
            aria-labelledby="dashboard-places-heading"
        >

            {/* SECTION HEADER */}

            <div className="dashboard-places-heading">

                <span className="dashboard-places-eyebrow">

                    04 — Familiar favourites

                </span>

                <h2 id="dashboard-places-heading">

                    Places you return to.

                </h2>

                <p>

                    Some destinations become
                    part of your story.

                </p>

            </div>


            {places.length > 0 ? (

                <>

                    {/* MOST VISITED PLACES LIST */}

                    <div className="dashboard-places-list">

                        {places.map((place, index) => (

                            <VisitedPlace
                                key={place.id}
                                place={place}
                                rank={index + 1}
                            />

                        ))}

                    </div>


                    {/* SECTION FOOTER */}

                    <div className="dashboard-places-footer">

                        <Compass
                            size={15}
                            strokeWidth={1.5}
                        />

                        Every return adds another chapter.

                    </div>

                </>

            ) : (

                /* EMPTY STATE */

                <div className="dashboard-places-empty">

                    <MapPin
                        size={42}
                        strokeWidth={1.2}
                    />

                    <h3>Find your favourite corners.</h3>

                    <p>

                        Your most visited destinations
                        will appear here as you record
                        more adventures.

                    </p>

                </div>

            )}

        </section>

    );

}

export default DashboardPlaces;