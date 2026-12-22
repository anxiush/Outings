import { useState } from "react";

import {
  Star,
  Lock,
  Globe,
  ChevronDown,
  RefreshCw,
} from "lucide-react";


function EditOutingDetails({
  draft,
  onChange,
  categories = [],
  categoriesLoading = false,
  categoriesError = "",
  onRetryCategories,
  disabled = false,
}) {

  const [hoverRating, setHoverRating] = useState(0);

  return (
    <fieldset
      className="edit-section-fields"
      disabled={disabled}
    >

      <div className="edit-section-heading">

        <h3>The experience</h3>

        <p>
          Capture the details that made this
          outing special.
        </p>

      </div>


      {/* Outing title */}

      <div className="edit-field">

        <label htmlFor="edit-title">
          Outing title
        </label>

        <input
          id="edit-title"
          type="text"
          value={draft.title}
          maxLength={200}
          placeholder="Give this memory a title"
          onChange={(event) =>
            onChange("title", event.target.value)
          }
        />

      </div>


      {/* Place name and category */}

      <div className="edit-field-grid">

        <div className="edit-field">

          <label htmlFor="edit-place-name">
            Place name
          </label>

          <input
            id="edit-place-name"
            type="text"
            value={draft.placeName}
            maxLength={200}
            placeholder="Where did you go?"
            onChange={(event) =>
              onChange(
                "placeName",
                event.target.value
              )
            }
          />

        </div>


        <div className="edit-field">

          <label htmlFor="edit-category">
            Category
          </label>

          <div className="edit-select-wrapper">

            <select
              id="edit-category"
              value={draft.categoryId}
              disabled={
                disabled ||
                categoriesLoading ||
                Boolean(categoriesError)
              }
              onChange={(event) =>
                onChange(
                  "categoryId",
                  event.target.value
                )
              }
            >

              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : "Select a category"}
              </option>

              {categories.map((category) => (

                <option
                  key={category.id}
                  value={String(category.id)}
                >
                  {category.name}
                </option>

              ))}

            </select>

            <ChevronDown
              size={16}
              strokeWidth={1.6}
              aria-hidden="true"
            />

          </div>

          {categoriesError && (

            <div className="edit-category-error">

              <span>{categoriesError}</span>

              {onRetryCategories && (

                <button
                  type="button"
                  onClick={onRetryCategories}
                >

                  <RefreshCw size={13} />

                  Retry

                </button>

              )}

            </div>

          )}

        </div>

      </div>


      {/* Rating */}

      <div className="edit-field">

        <span className="edit-field-label">
          Your rating
        </span>

        <div className="edit-rating-row">

          <div
            className="edit-rating-stars"
            role="group"
            aria-label="Outing rating"
            onMouseLeave={() => setHoverRating(0)}
          >

            {[1, 2, 3, 4, 5].map((star) => {

              const filled =
                star <= (hoverRating || draft.rating);

              return (

                <button
                  key={star}
                  type="button"
                  className={
                    filled
                      ? "edit-star edit-star--filled"
                      : "edit-star"
                  }
                  aria-label={`Rate ${star} out of 5`}
                  aria-pressed={draft.rating === star}
                  onMouseEnter={() =>
                    setHoverRating(star)
                  }
                  onClick={() =>
                    onChange("rating", star)
                  }
                >

                  <Star
                    size={29}
                    strokeWidth={1.5}
                    fill={
                      filled
                        ? "currentColor"
                        : "none"
                    }
                  />

                </button>

              );

            })}

          </div>

          <span className="edit-rating-value">

            {draft.rating || 0} / 5

          </span>

        </div>

      </div>


      {/* Visit date */}

      <div className="edit-field">

        <label htmlFor="edit-visit-date">
          Visit date
        </label>

        <input
          id="edit-visit-date"
          type="date"
          value={draft.visitDate}
          onChange={(event) =>
            onChange(
              "visitDate",
              event.target.value
            )
          }
        />

      </div>


      {/* Review */}

      <div className="edit-field">

        <label htmlFor="edit-review">
          Your experience
        </label>

        <textarea
          id="edit-review"
          rows={5}
          value={draft.review}
          placeholder="What made this outing memorable?"
          onChange={(event) =>
            onChange(
              "review",
              event.target.value
            )
          }
        />

      </div>


      {/* Privacy */}

      <div className="edit-field">

        <span className="edit-field-label">
          Who can see this outing?
        </span>

        <div
          className="edit-privacy-options"
          role="group"
          aria-label="Outing visibility"
        >

          <button
            type="button"
            className={
              !draft.isPublic
                ? "edit-privacy-option is-selected"
                : "edit-privacy-option"
            }
            aria-pressed={!draft.isPublic}
            onClick={() =>
              onChange("isPublic", false)
            }
          >

            <Lock
              size={21}
              strokeWidth={1.5}
            />

            <div>

              <strong>Private</strong>

              <span>Only visible to you</span>

            </div>

          </button>


          <button
            type="button"
            className={
              draft.isPublic
                ? "edit-privacy-option is-selected"
                : "edit-privacy-option"
            }
            aria-pressed={draft.isPublic}
            onClick={() =>
              onChange("isPublic", true)
            }
          >

            <Globe
              size={21}
              strokeWidth={1.5}
            />

            <div>

              <strong>Public</strong>

              <span>Share with the community</span>

            </div>

          </button>

        </div>

        {draft.isPublic && (

          <p className="edit-privacy-notice">

            Your outing details, saved location,
            review and photographs may be visible
            to other users.

          </p>

        )}

      </div>

    </fieldset>
  );

}

export default EditOutingDetails;