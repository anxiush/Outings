import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Sparkles,
  MapPin,
  Star,
  Images,
  Compass,
  ImageOff,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

import { useExperienceCover } from "../../hooks/useExperienceCover";
import BookmarkButton from "../common/BookmarkButton";

import "../../styles/discover-featured.css";


// ========================================
// FORMAT VISIT DATE
// ========================================

function formatDate(value) {
  if (!value) {
    return "Undated experience";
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
// FEATURED COVER PHOTOGRAPH
// ========================================

function FeaturedCover({ experienceId, title }) {

  const {
    status,
    url,
    photoCount,
  } = useExperienceCover(experienceId);

  const [failedUrl, setFailedUrl] = useState("");

  const imageFailed =
    Boolean(url) && failedUrl === url;

  const imageReady =
    status === "ready" &&
    Boolean(url) &&
    !imageFailed;

  const hasError =
    status === "error" || imageFailed;

  return (
    <div
      className="featured-cover"
      aria-busy={status === "loading"}
    >

      {status === "loading" ? (

        <div className="featured-cover-skeleton" />

      ) : imageReady ? (

        <>
          <img
            src={url}
            alt={`Photograph from ${title}`}
            className="featured-cover-image"
            decoding="async"
            onError={() => setFailedUrl(url)}
          />

          <div className="featured-photo-count">

            <Images
              size={16}
              strokeWidth={1.6}
            />

            {photoCount}{" "}

            {photoCount === 1
              ? "photograph"
              : "photographs"}

          </div>
        </>

      ) : (

        <div className="featured-cover-fallback">

          <div
            className="featured-fallback-decoration"
            aria-hidden="true"
          >
            <Compass
              size={190}
              strokeWidth={0.5}
            />
          </div>

          {hasError ? (

            <ImageOff
              size={38}
              strokeWidth={1.2}
            />

          ) : (

            <Compass
              size={45}
              strokeWidth={1.2}
            />

          )}

          <span>
            {hasError
              ? "Photograph unavailable"
              : "A memory beyond photographs"}
          </span>

        </div>

      )}

    </div>
  );
}


// ========================================
// FEATURED EXPERIENCE
// ========================================

function FeaturedExperience({ experience }) {

  if (!experience) {
    return null;
  }

  const place = experience.place_details || {};

  const title =
    experience.title ||
    place.name ||
    "An unforgettable outing";

  const category =
    place.category_name || "Experience";

  const username =
    experience.username || "An explorer";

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

  const review =
    experience.review?.trim() || "";

  const rating = Number(experience.rating);

  return (

    <section
      className="discover-featured"
      aria-labelledby="featured-heading"
    >

      {/* SECTION HEADING */}

      <div className="featured-section-heading">

        <div>

          <div className="featured-eyebrow">

            <Sparkles
              size={15}
              strokeWidth={1.6}
            />

            In the spotlight

          </div>

          <h2 id="featured-heading">
            A story worth discovering.
          </h2>

        </div>

        <span className="featured-section-caption">
          Featured community experience
        </span>

      </div>


      {/* FEATURED STORY WRAPPER */}

      <div className="featured-story-wrapper">

        <Link
          to={`/app/discover/${experience.id}`}
          className="featured-story featured-story-link"
          aria-label={`Read ${title} by ${username}`}
        >

          {/* FEATURED COVER PHOTOGRAPH */}

          <FeaturedCover
            key={experience.id}
            experienceId={experience.id}
            title={title}
          />


          {/* FEATURED STORY CONTENT */}

          <div className="featured-story-content">

            {/* CATEGORY AND RATING */}

            <div className="featured-story-topline">

              <span className="featured-category">
                {category}
              </span>

              {Number.isFinite(rating) && rating > 0 && (

                <span className="featured-rating">

                  <Star
                    size={17}
                    fill="currentColor"
                    strokeWidth={1.5}
                  />

                  <strong>
                    {rating.toFixed(1)}
                  </strong>

                  <span>/ 5</span>

                </span>

              )}

            </div>


            {/* TITLE */}

            <h3>{title}</h3>


            {/* LOCATION */}

            {location && (

              <div className="featured-location">

                <MapPin
                  size={17}
                  strokeWidth={1.5}
                />

                <span>{location}</span>

              </div>

            )}


            {/* REVIEW */}

            <p className="featured-review">

              {review ||
                "Another little corner of the world, explored and remembered."}

            </p>


            {/* AUTHOR AND DATE */}

            <footer className="featured-story-footer">

              <div className="featured-author">

                <div
                  className="featured-author-avatar"
                  aria-hidden="true"
                >
                  {username.charAt(0).toUpperCase()}
                </div>

                <div className="featured-author-info">

                  <strong>{username}</strong>

                  <span>Community explorer</span>

                </div>

              </div>

              <div className="featured-visit-date">

                <CalendarDays
                  size={16}
                  strokeWidth={1.5}
                />

                <time dateTime={experience.visit_date}>
                  {formatDate(experience.visit_date)}
                </time>

              </div>

            </footer>


            {/* READ FULL STORY INDICATOR */}

            <div className="featured-read-story">

              <span>Read the full story</span>

              <ArrowUpRight
                size={19}
                strokeWidth={1.5}
              />

            </div>

          </div>

        </Link>


        {/* WISHLIST BOOKMARK BUTTON */}

        <div className="featured-story-bookmark">

          <BookmarkButton
            placeId={place.id || experience.place}
          />

        </div>

      </div>

    </section>

  );

}

export default FeaturedExperience;