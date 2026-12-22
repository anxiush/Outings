import { useState } from "react";

import { Link } from "react-router-dom";

import {
  MapPin,
  Star,
  Images,
  Compass,
  ImageOff,
  ArrowUpRight,
} from "lucide-react";

import {
  useExperienceCover,
} from "../../hooks/useExperienceCover";

import BookmarkButton from "../common/BookmarkButton";


// ========================================
// FORMAT VISIT DATE
// ========================================

function formatDate(value) {

  if (!value) {
    return "Undated";
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

}


// ========================================
// EXPERIENCE COVER
// ========================================

function ExperienceCover({
  experienceId,
  title,
}) {

  const {
    status,
    url,
    photoCount,
  } = useExperienceCover(experienceId);


  const [failedUrl, setFailedUrl] =
    useState("");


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
      className="experience-card-cover"
      aria-busy={status === "loading"}
    >

      {status === "loading" ? (

        <div className="experience-cover-skeleton" />

      ) : imageReady ? (

        <>

          <img
            src={url}
            alt={`Photograph from ${title}`}
            loading="lazy"
            decoding="async"
            onError={() => setFailedUrl(url)}
          />


          {photoCount > 0 && (

            <span className="experience-photo-count">

              <Images
                size={14}
                strokeWidth={1.5}
              />

              {photoCount}

            </span>

          )}

        </>

      ) : (

        <div className="experience-cover-fallback">

          <Compass
            className="experience-fallback-decoration"
            size={130}
            strokeWidth={0.5}
            aria-hidden="true"
          />


          {hasError ? (

            <ImageOff
              size={34}
              strokeWidth={1.2}
            />

          ) : (

            <Compass
              size={34}
              strokeWidth={1.2}
            />

          )}


          <span>

            {hasError
              ? "Photograph unavailable"
              : "A moment remembered"}

          </span>

        </div>

      )}


      {/* OPEN STORY INDICATOR */}

      <span
        className="experience-card-open"
        aria-hidden="true"
      >

        <ArrowUpRight
          size={19}
          strokeWidth={1.6}
        />

      </span>

    </div>

  );

}


// ========================================
// EXPERIENCE CARD
// ========================================

function ExperienceCard({ experience }) {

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

  const rating =
    Number(experience.rating);


  return (

    <article className="experience-card">

      <Link
        to={`/app/discover/${experience.id}`}
        className="experience-card-link"
        aria-label={`Read ${title} by ${username}`}
      >

        {/* COVER PHOTOGRAPH */}

        <ExperienceCover
          key={experience.id}
          experienceId={experience.id}
          title={title}
        />


        {/* CARD CONTENT */}

        <div className="experience-card-content">

          <div className="experience-card-meta">

            <span>{category}</span>

            {place.city && (

              <>

                <span
                  className="experience-meta-dot"
                  aria-hidden="true"
                />

                <span>{place.city}</span>

              </>

            )}

          </div>


          <h3 className="experience-card-title">

            {title}

          </h3>


          {place.name && (

            <div className="experience-card-location">

              <MapPin
                size={15}
                strokeWidth={1.5}
              />

              <span>{place.name}</span>

            </div>

          )}


          <p
            className={`experience-card-review ${!review ? "is-empty" : ""
              }`}
          >

            {review || "No written review yet."}

          </p>


          {/* AUTHOR AND RATING */}

          <footer className="experience-card-footer">

            <div className="experience-card-author">

              <div
                className="experience-card-avatar"
                aria-hidden="true"
              >

                {username.charAt(0).toUpperCase()}

              </div>


              <div className="experience-card-author-info">

                <strong>{username}</strong>

                <time dateTime={experience.visit_date}>

                  {formatDate(experience.visit_date)}

                </time>

              </div>

            </div>


            {Number.isFinite(rating) &&
              rating > 0 && (

                <div className="experience-card-rating">

                  <Star
                    size={16}
                    fill="currentColor"
                    strokeWidth={1.5}
                  />

                  <span>{rating.toFixed(1)}</span>

                </div>

              )}

          </footer>

        </div>

      </Link>

      <div className="experience-card-bookmark">
        <BookmarkButton
          placeId={place.id || experience.place}
        />
      </div>

    </article>

  );

}

export default ExperienceCard;