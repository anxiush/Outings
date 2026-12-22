import {
  Compass,
  Search,
  X,
  ArrowRight,
} from "lucide-react";

function DiscoverHeader({
  statistics,
  searchQuery,
  onSearchChange,
  loading = false,
  error = "",
}) {
  const metrics = [
    {
      label: "Shared experiences",
      value: statistics.totalExperiences,
    },
    {
      label: "Community explorers",
      value: statistics.totalExplorers,
    },
    {
      label: "Saved places",
      value: statistics.totalPlaces,
    },
    {
      label: "Cities discovered",
      value: statistics.totalCities,
    },
  ];

  return (
    <header className="discover-header">

      {/* EDITORIAL HEADING */}

      <div className="discover-intro">

        <div className="discover-intro-content">

          <div className="discover-eyebrow">
            <span className="discover-eyebrow-line" />

            The art of exploring
          </div>

          <h1>
            Somewhere new
            <em> awaits.</em>
          </h1>

          <p className="discover-description">
            Discover extraordinary places, everyday
            adventures and little moments shared by
            people who love exploring.
          </p>

        </div>

        <div
          className="discover-compass-decoration"
          aria-hidden="true"
        >
          <Compass
            size={150}
            strokeWidth={0.65}
          />
        </div>

      </div>


      {/* COMMUNITY STATISTICS */}

      <div
        className="discover-statistics"
        aria-label="Community statistics"
        aria-busy={loading}
      >

        {metrics.map((metric) => (

          <div
            key={metric.label}
            className="discover-statistic"
          >

            <strong>
              {loading || error
                ? "—"
                : metric.value.toLocaleString()}
            </strong>

            <span>
              {metric.label}
            </span>

          </div>

        ))}

      </div>


      {/* SEARCH INTERFACE */}

      <div className="discover-search-section">

        <form
          className="discover-search"
          role="search"
          onSubmit={(event) => event.preventDefault()}
        >

          <Search
            size={23}
            strokeWidth={1.6}
            className="discover-search-icon"
          />

          <input
            type="search"
            value={searchQuery}
            aria-label="Search community experiences"
            placeholder="Find a place, city or experience..."
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
          />

          {searchQuery && (

            <button
              type="button"
              className="discover-search-clear"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
            >
              <X size={19} strokeWidth={1.7} />
            </button>

          )}

          <div
            className="discover-search-decoration"
            aria-hidden="true"
          >
            <ArrowRight
              size={22}
              strokeWidth={1.5}
            />
          </div>

        </form>

        <div className="discover-search-caption">

          <span>
            Find your next little adventure.
          </span>

          <span>
            Explore without limits.
          </span>

        </div>

      </div>

    </header>
  );
}

export default DiscoverHeader;