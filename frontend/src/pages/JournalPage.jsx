import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  BookOpen,
  Globe,
  ImageOff,
  Images,
  Lock,
  Map,
  MapPin,
  RefreshCw,
  Star,
  Search,
  X,
  ChevronDown,
} from "lucide-react";

import { useExperiences } from "../hooks/useExperiences";

import {
  getExperiencePhotos,
  getExperiencePhotoBlob,
} from "../api/experiencePhotos";

import "../styles/journal.css";
import "../styles/journal-controls.css";
import "../styles/journal-card-links.css";

// Format visit date
function formatVisitDate(date) {
  if (!date) return "Undated outing";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Load personal cover photographs
function JournalCover({ experienceId, title }) {
  const [cover, setCover] = useState({
    status: "loading",
    url: "",
    count: 0,
  });

  useEffect(() => {
    const controller = new AbortController();

    const { signal } = controller;

    let objectUrl = "";

    async function loadCover() {
      try {
        const photos = await getExperiencePhotos(
          experienceId,
          signal
        );

        if (signal.aborted) return;

        if (!Array.isArray(photos)) {
          throw new Error("Unexpected photo response");
        }

        if (photos.length === 0) {
          setCover({
            status: "empty",
            url: "",
            count: 0,
          });

          return;
        }

        const blob = await getExperiencePhotoBlob(
          photos[0].id,
          signal
        );

        if (signal.aborted) return;

        if (
          !(blob instanceof Blob) ||
          !blob.type.startsWith("image/")
        ) {
          throw new Error("Invalid image response");
        }

        objectUrl = URL.createObjectURL(blob);

        setCover({
          status: "ready",
          url: objectUrl,
          count: photos.length,
        });

      } catch {

        if (!signal.aborted) {
          setCover({
            status: "error",
            url: "",
            count: 0,
          });
        }

      }
    }

    loadCover();

    return () => {
      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };

  }, [experienceId]);

  return (
    <div
      className={`journal-cover journal-cover--${cover.status}`}
      aria-busy={cover.status === "loading"}
    >

      {cover.status === "ready" ? (

        <>

          <img
            src={cover.url}
            alt={`Personal photograph from ${title}`}
            onError={() =>
              setCover((previous) => ({
                ...previous,
                status: "error",
                url: "",
              }))
            }
          />

          <span className="journal-photo-count">

            <Images size={15} strokeWidth={1.7} />

            {cover.count}{" "}

            {cover.count === 1 ? "photo" : "photos"}

          </span>

        </>

      ) : cover.status === "loading" ? (

        <div className="journal-photo-skeleton" />

      ) : (

        <div className="journal-photo-placeholder">

          <ImageOff size={30} strokeWidth={1.2} />

          <span>

            {cover.status === "empty"
              ? "No photos added"
              : "Photo unavailable"}

          </span>

        </div>

      )}

    </div>
  );
}

// Extract category name
function getCategoryName(experience, categories) {
  const place = experience.place_details || {};

  return (
    place.category_name ||
    categories.find(
      (item) =>
        String(item.id) === String(place.category)
    )?.name ||
    "Outing"
  );
}

// Compare outings by visit date
function compareNewest(a, b) {
  return (
    String(b.visit_date || "").localeCompare(
      String(a.visit_date || "")
    ) ||
    String(b.created_at || "").localeCompare(
      String(a.created_at || "")
    )
  );
}

// Normalize searchable text
function normalizeSearch(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

// Search, filter and sort outings
function filterOutings(
  experiences,
  categories,
  filters
) {
  const words = normalizeSearch(filters.query)
    .split(/\s+/)
    .filter(Boolean);

  return experiences
    .filter((experience) => {
      const place = experience.place_details || {};

      const category = getCategoryName(
        experience,
        categories
      );

      if (
        filters.category &&
        category !== filters.category
      ) {
        return false;
      }

      if (
        filters.visibility === "public" &&
        !experience.is_public
      ) {
        return false;
      }

      if (
        filters.visibility === "private" &&
        experience.is_public
      ) {
        return false;
      }

      const text = normalizeSearch(
        [
          experience.title,
          experience.review,
          place.name,
          place.city,
          place.address,
          category,
        ]
          .filter(Boolean)
          .join(" ")
      );

      return words.every(
        (word) => text.includes(word)
      );
    })
    .sort((a, b) => {

      if (filters.sort === "oldest") {
        return compareNewest(b, a);
      }

      if (filters.sort === "highest") {
        return (
          Number(b.rating) -
          Number(a.rating) ||
          compareNewest(a, b)
        );
      }

      if (filters.sort === "lowest") {
        return (
          Number(a.rating) -
          Number(b.rating) ||
          compareNewest(a, b)
        );
      }

      return compareNewest(a, b);
    });
}

// Individual clickable journal card
function JournalCard({
  experience,
  categories,
  featured = false,
}) {
  const place = experience.place_details || {};

  const title =
    experience.title ||
    place.name ||
    "Untitled outing";

  const category = getCategoryName(
    experience,
    categories
  );

  const location = [place.name, place.city]
    .filter(Boolean)
    .filter(
      (value, index, values) =>
        values.indexOf(value) === index
    )
    .join(", ");

  return (
    <Link
      to={`/app/journal/${experience.id}`}
      className={`journal-card journal-card--linked ${
        featured ? "journal-card--featured" : ""
      }`}
      aria-label={`Read outing: ${title}`}
    >

      {/* Personal cover photograph */}

      <JournalCover
        key={experience.id}
        experienceId={experience.id}
        title={title}
      />

      <div className="journal-card-content">

        {/* Category and visit date */}

        <div className="journal-card-meta">

          <span className="journal-category">
            {category}
          </span>

          <time dateTime={experience.visit_date}>
            {formatVisitDate(experience.visit_date)}
          </time>

        </div>

        {/* Interactive title and navigation arrow */}

        <div className="journal-card-title-row">

          <h3>{title}</h3>

          <span
            className="journal-card-arrow"
            aria-hidden="true"
          >

            <ArrowUpRight
              size={18}
              strokeWidth={1.7}
            />

          </span>

        </div>

        {/* Outing location */}

        {location && (

          <p className="journal-location">

            <MapPin
              size={15}
              strokeWidth={1.7}
            />

            <span>{location}</span>

          </p>

        )}

        {/* Personal review preview */}

        {experience.review?.trim() && (

          <p className="journal-review">
            {experience.review}
          </p>

        )}

        {/* Rating and visibility */}

        <div className="journal-card-footer">

          <span className="journal-rating">

            <Star
              size={16}
              strokeWidth={1.7}
              fill="currentColor"
            />

            <strong>
              {Number(experience.rating).toFixed(1)}
            </strong>

            <span>/ 5</span>

          </span>

          <span className="journal-visibility">

            {experience.is_public ? (

              <Globe
                size={15}
                strokeWidth={1.7}
              />

            ) : (

              <Lock
                size={15}
                strokeWidth={1.7}
              />

            )}

            {experience.is_public
              ? "Public"
              : "Private"}

          </span>

        </div>

      </div>

    </Link>
  );
}

// Default filter values
const INITIAL_FILTERS = {
  query: "",
  category: "",
  visibility: "all",
  sort: "newest",
};

// Reusable filter dropdown
function FilterSelect({
  label,
  value,
  onChange,
  children,
}) {
  return (
    <label className="journal-filter-field">

      <span className="journal-field-label">
        {label}
      </span>

      <span className="journal-select-wrap">

        <select
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
        >
          {children}
        </select>

        <ChevronDown
          size={15}
          strokeWidth={1.7}
          aria-hidden="true"
        />

      </span>

    </label>
  );
}

// Journal search and filter toolbar
function JournalToolbar({
  filters,
  categories,
  onChange,
}) {
  return (
    <div
      className="journal-toolbar"
      aria-label="Journal filters"
    >

      {/* Journal search */}

      <div className="journal-filter-field journal-search-field">

        <label
          htmlFor="journal-search-input"
          className="journal-field-label"
        >
          Search journal
        </label>

        <div className="journal-search-control">

          <Search
            size={19}
            strokeWidth={1.7}
            aria-hidden="true"
          />

          <input
            id="journal-search-input"
            type="search"
            placeholder="Places, titles, reviews..."
            value={filters.query}
            onChange={(event) =>
              onChange("query", event.target.value)
            }
          />

          {filters.query && (

            <button
              type="button"
              className="journal-search-clear"
              onClick={() =>
                onChange("query", "")
              }
              aria-label="Clear search"
            >

              <X size={16} strokeWidth={1.8} />

            </button>

          )}

        </div>

      </div>

      {/* Category, privacy and sorting filters */}

      <div className="journal-filter-group">

        <FilterSelect
          label="Category"
          value={filters.category}
          onChange={(value) =>
            onChange("category", value)
          }
        >

          <option value="">
            All categories
          </option>

          {categories.map((category) => (

            <option
              key={category}
              value={category}
            >
              {category}
            </option>

          ))}

        </FilterSelect>

        <FilterSelect
          label="Visibility"
          value={filters.visibility}
          onChange={(value) =>
            onChange("visibility", value)
          }
        >

          <option value="all">
            All outings
          </option>

          <option value="public">
            Public
          </option>

          <option value="private">
            Private
          </option>

        </FilterSelect>

        <FilterSelect
          label="Sort by"
          value={filters.sort}
          onChange={(value) =>
            onChange("sort", value)
          }
        >

          <option value="newest">
            Newest first
          </option>

          <option value="oldest">
            Oldest first
          </option>

          <option value="highest">
            Highest rated
          </option>

          <option value="lowest">
            Lowest rated
          </option>

        </FilterSelect>

      </div>

    </div>
  );
}

// Reusable journal grid
function JournalGrid({
  outings,
  categories,
  visibleCount,
  onShowMore,
}) {
  return (
    <>

      <div className="journal-grid">

        {outings
          .slice(0, visibleCount)
          .map((experience) => (

            <JournalCard
              key={experience.id}
              experience={experience}
              categories={categories}
            />

          ))}

      </div>

      {outings.length > visibleCount && (

        <button
          type="button"
          className="journal-action journal-more"
          onClick={onShowMore}
        >
          Show more outings
        </button>

      )}

    </>
  );
}

// Main journal page
function JournalPage() {
  const {
    experiences,
    categories,
    loading,
    error,
    refreshExperiences,
  } = useExperiences();

  // Search and filtering state

  const [filters, setFilters] = useState(
    INITIAL_FILTERS
  );

  const [visibleCount, setVisibleCount] =
    useState(6);

  // Generate available category options

  const categoryOptions = [
    ...new Set(
      experiences.map((experience) =>
        getCategoryName(
          experience,
          categories
        )
      )
    ),
  ].sort((a, b) => a.localeCompare(b));

  // Filter personal outings

  const outings = filterOutings(
    experiences,
    categories,
    filters
  );

  const hasFilters =
    Boolean(filters.query.trim()) ||
    Boolean(filters.category) ||
    filters.visibility !== "all";

  const isDefaultView =
    !hasFilters &&
    filters.sort === "newest";

  // Latest and earlier outings

  const latest = outings[0];

  const earlier = outings.slice(1);

  // Personal city statistics

  const cityCount = new Set(
    experiences
      .map((outing) =>
        outing.place_details?.city
          ?.trim()
          .toLowerCase()
      )
      .filter(Boolean)
  ).size;

  const outingSummary = `${
    experiences.length
  } ${
    experiences.length === 1
      ? "outing"
      : "outings"
  }`;

  const citySummary = `${cityCount} ${
    cityCount === 1 ? "city" : "cities"
  }`;

  const ready = !loading && !error;

  // Update selected filters

  function changeFilter(field, value) {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));

    setVisibleCount(6);
  }

  // Reset filters

  function resetFilters() {
    setFilters(INITIAL_FILTERS);

    setVisibleCount(6);
  }

  // Display additional outings

  function showMore() {
    setVisibleCount(
      (previous) => previous + 6
    );
  }

  return (
    <section
      className="journal-page"
      aria-labelledby="journal-title"
    >

      {/* Journal header */}

      <header className="journal-header">

        <div>

          <h1 id="journal-title">
            My <em>journal.</em>
          </h1>

          {ready && (

            <p className="journal-summary">

              {outingSummary}

              {cityCount > 0 && (

                <>
                  {" "}
                  <span>·</span>
                  {" "}
                  {citySummary}
                </>

              )}

            </p>

          )}

        </div>

        <Link
          to="/app"
          className="journal-map-link"
        >

          <Map size={17} strokeWidth={1.6} />

          Map view

          <ArrowUpRight
            size={15}
            strokeWidth={1.7}
          />

        </Link>

      </header>

      {/* Loading state */}

      {loading && (

        <div
          className="journal-state"
          role="status"
        >

          <RefreshCw
            className="journal-spinner"
            size={25}
          />

          <p>Loading your journal...</p>

        </div>

      )}

      {/* Error state */}

      {!loading && error && (

        <div
          className="journal-state"
          role="alert"
        >

          <BookOpen
            size={32}
            strokeWidth={1.3}
          />

          <h2>Unable to load your journal.</h2>

          <p>{error}</p>

          <button
            type="button"
            className="journal-action"
            onClick={refreshExperiences}
          >

            <RefreshCw size={15} />

            Try again

          </button>

        </div>

      )}

      {/* Empty journal state */}

      {ready && experiences.length === 0 && (

        <div className="journal-state journal-empty">

          <BookOpen
            size={42}
            strokeWidth={1.15}
          />

          <h2>Your story starts here.</h2>

          <p>
            Record your first outing using the
            Add an outing panel.
          </p>

          <Link
            to="/app"
            className="journal-action"
          >

            Explore map

            <ArrowUpRight size={16} />

          </Link>

        </div>

      )}

      {/* Search and filter toolbar */}

      {ready && experiences.length > 0 && (

        <JournalToolbar
          filters={filters}
          categories={categoryOptions}
          onChange={changeFilter}
        />

      )}

      {/* Default editorial journal layout */}

      {ready &&
        experiences.length > 0 &&
        isDefaultView &&
        latest && (

          <>

            {/* Latest outing */}

            <section className="journal-section">

              <div className="journal-section-heading">

                <h2>Latest outing</h2>

              </div>

              <JournalCard
                key={latest.id}
                experience={latest}
                categories={categories}
                featured
              />

            </section>

            {/* Earlier outings */}

            {earlier.length > 0 && (

              <section className="journal-section journal-earlier">

                <div className="journal-section-heading">

                  <h2>Earlier outings</h2>

                  <span>{earlier.length}</span>

                </div>

                <JournalGrid
                  outings={earlier}
                  categories={categories}
                  visibleCount={visibleCount}
                  onShowMore={showMore}
                />

              </section>

            )}

          </>

      )}

      {/* Filtered or sorted journal results */}

      {ready &&
        experiences.length > 0 &&
        !isDefaultView && (

          <section className="journal-section">

            <div className="journal-results-heading">

              <div
                className="journal-results-count"
                role="status"
              >

                <h2>
                  {hasFilters
                    ? "Search results"
                    : "All outings"}
                </h2>

                <span>

                  {outings.length}{" "}

                  {outings.length === 1
                    ? "outing"
                    : "outings"}

                </span>

              </div>

              <button
                type="button"
                className="journal-reset-filters"
                onClick={resetFilters}
              >

                <X
                  size={14}
                  strokeWidth={1.7}
                />

                Reset

              </button>

            </div>

            {/* Matching outings */}

            {outings.length > 0 ? (

              <JournalGrid
                outings={outings}
                categories={categories}
                visibleCount={visibleCount}
                onShowMore={showMore}
              />

            ) : (

              <div className="journal-state journal-no-results">

                <Search
                  size={32}
                  strokeWidth={1.3}
                />

                <h2>No matching outings.</h2>

                <p>
                  Try a different search or
                  change your filters.
                </p>

                <button
                  type="button"
                  className="journal-action"
                  onClick={resetFilters}
                >

                  Clear filters

                </button>

              </div>

            )}

          </section>

      )}

    </section>
  );
}

export default JournalPage;