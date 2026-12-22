import { Link } from "react-router-dom";

import {
  Plus,
  MapPin,
  Star,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  Lock,
  Globe,
  Check,
  X,
} from "lucide-react";

import { useExperiences } from "../hooks/useExperiences";

import OutingForm from "./OutingForm";

function formatVisitDate(date) {
  if (!date) return "";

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

function RecentOuting({ experience }) {
  const placeName = experience.place_details?.name;

  return (
    <article className="workspace-recent-item">

      <div className="workspace-recent-icon">
        <MapPin size={20} strokeWidth={1.6} />
      </div>

      <div className="workspace-recent-details">

        <h4>
          {experience.title ||
            placeName ||
            "Untitled outing"}
        </h4>

        <p className="workspace-recent-place">
          {placeName || "Unknown place"}
        </p>

        <div className="workspace-recent-meta">

          <span className="workspace-recent-rating">
            <Star size={12} fill="currentColor" />
            {Number(experience.rating).toFixed(1)}
          </span>

          <span className="workspace-meta-dot" />

          <span>
            {formatVisitDate(experience.visit_date)}
          </span>

        </div>

        <div className="workspace-recent-privacy">

          {experience.is_public ? (
            <>
              <Globe size={11} />
              Public
            </>
          ) : (
            <>
              <Lock size={11} />
              Private
            </>
          )}

        </div>

      </div>

    </article>
  );
}

function WorkspaceRightPanel() {

  const {
    experiences,
    loading,
    error,
    refreshExperiences,

    categories,
    categoriesLoading,
    categoriesError,
    refreshCategories,

    isFormOpen,
    openOutingForm,
    closeOutingForm,

    draft,
    updateDraft,
    startLocationSelection,

    saving,
    saveError,
    saveNotice,
    pendingSave,
    submitOuting,
    retryOutingSave,
    leavePendingSave,

  } = useExperiences();

  const totalOutings = experiences.length;

  const uniquePlaces = new Set(
    experiences.map((experience) => experience.place)
  ).size;

  const recentOutings = experiences.slice(0, 3);

  const ready = !loading && !error;

  // Outing creation interface
  if (isFormOpen) {

    return (
      <aside
        key="outing-form"
        className="workspace-right-panel"
        style={{
          overflowY: "auto",
          minHeight: 0,
        }}
        aria-busy={saving}
      >

        {pendingSave ? (

          <div className="outing-form">

            <header className="outing-form-header">

              <div>
                <p className="eyebrow">
                  Your journal
                </p>

                <h2>
                  Finish your <em>outing.</em>
                </h2>
              </div>

              <button
                type="button"
                className="outing-form-close"
                onClick={closeOutingForm}
                disabled={saving}
                aria-label="Close outing form"
              >
                <X size={21} />
              </button>

            </header>

            {/* Incomplete save recovery */}
            <div
              className="workspace-panel-error"
              role="alert"
            >
              <AlertCircle
                size={24}
                strokeWidth={1.6}
              />

              <h4>
                {pendingSave.checkpoint.experience
                  ? "Outing saved"
                  : "Place saved"}
              </h4>

              <p>
                {saving
                  ? "Finishing your outing..."
                  : saveError ||
                    "Continue saving your outing."}
              </p>

            </div>

            <button
              type="button"
              className="outing-save-button"
              onClick={retryOutingSave}
              disabled={saving}
            >
              <RefreshCw size={17} />

              {saving ? "Saving..." : "Try again"}

            </button>

            <button
              type="button"
              className="workspace-retry-button"
              onClick={leavePendingSave}
              disabled={saving}
            >
              {pendingSave.checkpoint.experience
                ? "Keep saved outing"
                : "Edit draft"}
            </button>

          </div>

        ) : (

          <>

            <fieldset
              disabled={saving}
              style={{
                border: 0,
                padding: 0,
                margin: 0,
                minWidth: 0,
              }}
            >

              <OutingForm
                draft={draft}
                categories={categories}
                categoriesLoading={categoriesLoading}
                categoriesError={categoriesError}
                onRetryCategories={refreshCategories}
                onChange={updateDraft}
                onClose={closeOutingForm}
                onSelectLocation={startLocationSelection}
                onSave={submitOuting}
                saving={saving}
              />

            </fieldset>

            {saveError && (

              <div
                className="workspace-panel-error"
                role="alert"
                style={{ marginTop: 12 }}
              >
                <AlertCircle
                  size={20}
                  strokeWidth={1.6}
                />

                <p>{saveError}</p>

              </div>

            )}

          </>

        )}

      </aside>
    );
  }

  // Default right panel
  return (
    <aside
      key="outing-overview"
      className="workspace-right-panel"
    >

      <div className="workspace-panel-header">

        <p className="eyebrow">
          Your world
        </p>

        <h2>
          Explore <em>more.</em>
        </h2>

        <p className="workspace-panel-description">
          Every place has a story.
          Make the next one yours.
        </p>

      </div>

      <button
        type="button"
        className="workspace-add-button"
        onClick={openOutingForm}
      >
        <Plus size={19} />

        {pendingSave
          ? "Finish your outing"
          : "Add an outing"}

      </button>

      {/* Save confirmation */}
      {saveNotice && (

        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#EDF4EF",
            color: "#365D4A",
            border: "1px solid #D7E5DA",
            borderRadius: 10,
            padding: "12px 14px",
            marginTop: 12,
            fontSize: 13,
          }}
        >

          <Check
            size={17}
            aria-hidden="true"
          />

          <span>{saveNotice}</span>

        </div>

      )}

      {/* Personal statistics */}
      {ready && (

        <div className="workspace-quick-stats">

          <div className="workspace-stat">
            <strong>{totalOutings}</strong>
            <span>Total outings</span>
          </div>

          <div className="workspace-stat">
            <strong>{uniquePlaces}</strong>
            <span>Places visited</span>
          </div>

        </div>

      )}

      <div className="workspace-panel-divider" />

      {/* Recent outings */}
      <section
        className="workspace-recent"
        aria-busy={loading}
      >

        <div className="workspace-recent-heading">

          <h3>Recent outings</h3>

          {ready && (
            <span className="workspace-recent-count">
              {totalOutings}
            </span>
          )}

        </div>

        <p className="workspace-section-description">
          A little collection of your adventures.
        </p>

        {/* Loading skeletons */}
        {loading && (

          <div
            className="workspace-recent-list"
            role="status"
            aria-label="Loading recent outings"
          >

            {[1, 2, 3].map((item) => (

              <div
                key={item}
                className="workspace-skeleton-row"
                aria-hidden="true"
              >

                <div className="workspace-skeleton skeleton-icon" />

                <div className="workspace-skeleton-content">

                  <div className="workspace-skeleton skeleton-title" />

                  <div className="workspace-skeleton skeleton-subtitle" />

                  <div className="workspace-skeleton skeleton-date" />

                </div>

              </div>

            ))}

          </div>

        )}

        {/* Fetch error */}
        {!loading && error && (

          <div
            className="workspace-panel-error"
            role="alert"
          >

            <AlertCircle
              size={24}
              strokeWidth={1.6}
            />

            <h4>Something went wrong.</h4>

            <p>{error}</p>

            <button
              type="button"
              className="workspace-retry-button"
              onClick={refreshExperiences}
            >
              <RefreshCw size={14} />

              Try again

            </button>

          </div>

        )}

        {/* Empty state */}
        {ready && totalOutings === 0 && (

          <div className="workspace-empty-state">

            <div className="workspace-empty-icon">
              <MapPin size={25} strokeWidth={1.5} />
            </div>

            <h4>Your story awaits.</h4>

            <p>
              You haven't recorded any outings yet.
              Your adventures will find a home here.
            </p>

          </div>

        )}

        {/* Saved outings */}
        {ready && recentOutings.length > 0 && (

          <div className="workspace-recent-list">

            {recentOutings.map((experience) => (

              <RecentOuting
                key={experience.id}
                experience={experience}
              />

            ))}

          </div>

        )}

        {ready && (

          <Link
            to="/app/journal"
            className="workspace-journal-link"
          >

            View your journal

            <ArrowRight size={15} />

          </Link>

        )}

      </section>

      <div className="workspace-panel-footer">
        <p>Go somewhere. Remember something.</p>
      </div>

    </aside>
  );
}

export default WorkspaceRightPanel;