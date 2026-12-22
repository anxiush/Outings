import {
  MapPin,
  Star,
  CalendarDays,
  Globe,
  Lock,
} from "lucide-react";

import "../../styles/map-popup.css";

function formatVisitDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function OutingPopup({ experience }) {

  const place = experience.place_details;

  const placeName =
    place?.name || "Unknown place";

  const title =
    experience.title || placeName;

  const category =
    place?.category_name || "Outing";

  const address =
    place?.address || place?.city || "";

  return (
    <article className="outing-popup-card">

      {/* Category */}
      <div className="outing-popup-category">
        <MapPin size={13} strokeWidth={1.8} />
        <span>{category}</span>
      </div>

      {/* Experience information */}
      <header className="outing-popup-header">

        <h3>{title}</h3>

        {title !== placeName && (
          <p className="outing-popup-place">
            {placeName}
          </p>
        )}

        {address && (
          <div className="outing-popup-address">

            <MapPin size={13} strokeWidth={1.7} />

            <span>{address}</span>

          </div>
        )}

      </header>

      {/* Rating and visit date */}
      <div className="outing-popup-information">

        <div className="outing-popup-rating">

          <Star
            size={20}
            fill="currentColor"
            strokeWidth={1.5}
          />

          <strong>
            {Number(experience.rating).toFixed(1)}
          </strong>

          <span>/ 5</span>

        </div>

        <div className="outing-popup-date">

          <CalendarDays size={15} strokeWidth={1.6} />

          <span>
            {formatVisitDate(experience.visit_date)}
          </span>

        </div>

      </div>

      {/* Personal review */}
      {experience.review?.trim() && (
        <div className="outing-popup-review">

          <span className="outing-popup-review-label">
            Your review
          </span>

          <p>{experience.review}</p>

        </div>
      )}

      {/* Popup footer */}
      <footer className="outing-popup-footer">

        <div className="outing-popup-privacy">

          {experience.is_public ? (
            <>
              <Globe size={13} strokeWidth={1.7} />
              <span>Public outing</span>
            </>
          ) : (
            <>
              <Lock size={13} strokeWidth={1.7} />
              <span>Private outing</span>
            </>
          )}

        </div>

        <span className="outing-popup-brand">
          outings<span>.</span>
        </span>

      </footer>

    </article>
  );
}

export default OutingPopup;