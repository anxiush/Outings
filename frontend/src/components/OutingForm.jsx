import { useState } from "react";

import {
  X,
  MapPin,
  Star,
  Lock,
  Globe,
  ArrowUpRight,
  Check,
  RefreshCw,
} from "lucide-react";

import OutingPhotoPicker from "./OutingPhotoPicker";

import { validateOuting } from "../utils/outingValidation";

import "../styles/outing-form.css";

function FieldError({ message }) {

  if (!message) return null;

  return (
    <small
      className="outing-field-error"
      role="alert"
      style={{ color: "#a05239" }}
    >
      {message}
    </small>
  );
}

function OutingForm({
  draft = {},
  categories = [],
  categoriesLoading = false,
  categoriesError = "",
  onRetryCategories,
  onChange,
  onClose,
  onSelectLocation,
  onSave,
  saving = false,
}) {

  const [errors, setErrors] = useState({});

  const rating = Number(draft.rating || 0);

  // Update fields and clear their validation errors
  function handleFieldChange(field, value) {

    onChange(field, value);

    setErrors((previous) => {

      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };

      delete next[field];

      return next;
    });
  }

  // Validate the form before saving
  function handleSubmit(event) {

    event.preventDefault();

    if (!onSave || saving) {
      return;
    }

    const nextErrors = validateOuting(
      draft,
      categories
    );

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      onSave(draft);
    }
  }

  return (
    <form
      className="outing-form"
      onSubmit={handleSubmit}
      noValidate
    >

      {/* Form heading */}
      <header className="outing-form-header">

        <div>

          <p className="eyebrow">
            Your journal
          </p>

          <h2>
            Add an <em>outing.</em>
          </h2>

        </div>

        <button
          type="button"
          className="outing-form-close"
          onClick={onClose}
          disabled={saving}
          aria-label="Close outing form"
        >
          <X size={21} strokeWidth={1.7} />
        </button>

      </header>

      {/* Outing title */}
      <label className="outing-field">

        <span>Outing title</span>

        <input
          type="text"
          placeholder="A memorable evening..."
          value={draft.title || ""}
          onChange={(event) =>
            handleFieldChange(
              "title",
              event.target.value
            )
          }
          required
          maxLength={200}
          aria-invalid={Boolean(errors.title)}
        />

        <FieldError message={errors.title} />

      </label>

      {/* Place name */}
      <label className="outing-field">

        <span>Place name</span>

        <input
          type="text"
          placeholder="Where did you go?"
          value={draft.placeName || ""}
          onChange={(event) =>
            handleFieldChange(
              "placeName",
              event.target.value
            )
          }
          required
          aria-invalid={Boolean(errors.placeName)}
        />

        <FieldError message={errors.placeName} />

      </label>

      {/* Django category dropdown */}
      <label className="outing-field">

        <span>Category</span>

        <select
          value={draft.categoryId || ""}
          onChange={(event) =>
            handleFieldChange(
              "categoryId",
              event.target.value
            )
          }
          required
          disabled={
            categoriesLoading ||
            categories.length === 0
          }
          aria-invalid={Boolean(errors.categoryId)}
        >

          <option value="">
            {categoriesLoading
              ? "Loading categories..."
              : categoriesError
                ? "Unable to load categories"
                : categories.length === 0
                  ? "No categories available"
                  : "Select a category"}
          </option>

          {categories.map((category) => (

            <option
              key={category.id}
              value={category.id}
            >
              {category.name}
            </option>

          ))}

        </select>

        <FieldError message={errors.categoryId} />

      </label>

      {/* Category error handling */}
      {categoriesError && (

        <div
          className="workspace-panel-error"
          role="alert"
        >

          <p>{categoriesError}</p>

          <button
            type="button"
            className="workspace-retry-button"
            onClick={onRetryCategories}
          >

            <RefreshCw size={14} />

            Try again

          </button>

        </div>

      )}

      {/* City and area */}
      <div className="outing-field-row">

        <label className="outing-field">

          <span>City</span>

          <input
            type="text"
            placeholder="Bengaluru"
            value={draft.city || ""}
            onChange={(event) =>
              handleFieldChange(
                "city",
                event.target.value
              )
            }
            required
            aria-invalid={Boolean(errors.city)}
          />

          <FieldError message={errors.city} />

        </label>

        <label className="outing-field">

          <span>Area (optional)</span>

          <input
            type="text"
            placeholder="Church Street"
            value={draft.area || ""}
            onChange={(event) =>
              handleFieldChange(
                "area",
                event.target.value
              )
            }
            aria-invalid={Boolean(errors.area)}
          />

          <FieldError message={errors.area} />

        </label>

      </div>

      {/* Optional map location */}
      <button
        type="button"
        className="outing-location-button"
        onClick={onSelectLocation}
        disabled={!onSelectLocation || saving}
      >

        <div className="outing-location-icon">

          {draft.location ? (
            <Check size={20} />
          ) : (
            <MapPin
              size={20}
              strokeWidth={1.7}
            />
          )}

        </div>

        <div className="outing-location-text">

          <strong>
            {draft.location
              ? "Location selected"
              : "Location on map"}
          </strong>

          <span>
            {draft.location
              ? "Change selected location"
              : "Select a precise location (optional)"}
          </span>

        </div>

        <ArrowUpRight size={17} />

      </button>

      <FieldError message={errors.location} />

      <div className="outing-form-divider" />

      {/* Personal rating */}
      <fieldset className="outing-rating-field">

        <legend>Your rating</legend>

        <div className="outing-rating-row">

          <div className="outing-stars">

            {[1, 2, 3, 4, 5].map((value) => (

              <button
                key={value}
                type="button"
                className={`outing-star ${
                  value <= rating
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  handleFieldChange(
                    "rating",
                    value
                  )
                }
                aria-label={`Rate ${value} out of 5`}
                aria-pressed={rating === value}
              >

                <Star
                  size={27}
                  strokeWidth={1.5}
                  fill={
                    value <= rating
                      ? "currentColor"
                      : "none"
                  }
                />

              </button>

            ))}

          </div>

          <strong>
            {rating ? rating.toFixed(1) : "—"}
          </strong>

        </div>

        <FieldError message={errors.rating} />

      </fieldset>

      {/* Visit date */}
      <label className="outing-field">

        <span>Visit date</span>

        <input
          type="date"
          value={draft.visitDate || ""}
          onChange={(event) =>
            handleFieldChange(
              "visitDate",
              event.target.value
            )
          }
          required
          aria-invalid={Boolean(errors.visitDate)}
        />

        <FieldError message={errors.visitDate} />

      </label>

      {/* Personal review */}
      <label className="outing-field">

        <span>Your review</span>

        <textarea
          rows={5}
          placeholder="What made this experience special?"
          value={draft.review || ""}
          onChange={(event) =>
            handleFieldChange(
              "review",
              event.target.value
            )
          }
          aria-invalid={Boolean(errors.review)}
        />

        <FieldError message={errors.review} />

      </label>

      {/* Personal photo picker */}
      <OutingPhotoPicker
        photos={draft.photos || []}
        onChange={(photos) =>
          handleFieldChange("photos", photos)
        }
        disabled={saving}
      />

      <FieldError message={errors.photos} />

      <div className="outing-form-divider" />

      {/* Privacy setting */}
      <div className="outing-privacy">

        <div className="outing-privacy-info">

          {draft.isPublic ? (
            <Globe
              size={20}
              strokeWidth={1.7}
            />
          ) : (
            <Lock
              size={20}
              strokeWidth={1.7}
            />
          )}

          <div>

            <strong>
              {draft.isPublic
                ? "Public outing"
                : "Private outing"}
            </strong>

            <span>
              {draft.isPublic
                ? "Visible to the community"
                : "Only visible to you"}
            </span>

          </div>

        </div>

        <button
          type="button"
          role="switch"
          aria-label="Public outing"
          aria-checked={Boolean(draft.isPublic)}
          className={`outing-privacy-switch ${
            draft.isPublic ? "active" : ""
          }`}
          onClick={() =>
            handleFieldChange(
              "isPublic",
              !draft.isPublic
            )
          }
        >

          <span />

        </button>

      </div>

      <FieldError message={errors.isPublic} />

      {/* Save outing */}
      <button
        type="submit"
        className="outing-save-button"
        disabled={
          !onSave ||
          saving ||
          categoriesLoading ||
          categories.length === 0
        }
      >

        <Check size={18} />

        {saving ? "Saving..." : "Save outing"}

      </button>

    </form>
  );
}

export default OutingForm;