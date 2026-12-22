import {
  Compass,
  RefreshCw,
  SearchX,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useDiscover } from "../hooks/useDiscover";

import DiscoverHeader from "../components/discover/DiscoverHeader";

import DiscoverFilters from "../components/discover/DiscoverFilters";

import FeaturedExperience from "../components/discover/FeaturedExperience";

import ExperienceGrid from "../components/discover/ExperienceGrid";

import "../styles/discover.css";

import "../styles/discover-filters.css";


function DiscoverPage() {

  const {

    filteredExperiences,

    featuredExperience,

    statistics,

    loading,
    error,
    refreshExperiences,

    categories,

    searchQuery,
    setSearchQuery,

    selectedCategory,
    setSelectedCategory,

    sortBy,
    setSortBy,

    hasActiveFilters,
    resetFilters,

  } = useDiscover();


  // ======================================
  // ACTIVE CATEGORY
  // ======================================

  const activeCategory = categories.find(
    (category) =>
      String(category.id) ===
      String(selectedCategory)
  );


  // ======================================
  // SECTION TITLE
  // ======================================

  const sectionTitle = searchQuery.trim()

    ? "Search results"

    : activeCategory

      ? activeCategory.name

      : "Recently explored";


  // ======================================
  // RESET GRID WHEN FILTERS CHANGE
  // ======================================

  const gridKey = JSON.stringify([
    searchQuery.trim(),
    selectedCategory,
    sortBy,
  ]);


  return (

    <section className="discover-page">

      {/* PAGE HEADER */}

      <DiscoverHeader

        statistics={statistics}

        searchQuery={searchQuery}

        onSearchChange={setSearchQuery}

        loading={loading}

        error={error}

      />


      {/* CATEGORY FILTERS AND SORTING */}

      {!loading && !error && (

        <DiscoverFilters

          categories={categories}

          totalExperiences={
            statistics.totalExperiences
          }

          selectedCategory={selectedCategory}

          onCategoryChange={setSelectedCategory}

          sortBy={sortBy}

          onSortChange={setSortBy}

          searchQuery={searchQuery}

          hasActiveFilters={hasActiveFilters}

          onResetFilters={resetFilters}

        />

      )}


      {/* FEATURED COMMUNITY EXPERIENCE */}

      {!loading &&
        !error &&
        !hasActiveFilters &&
        featuredExperience && (

          <FeaturedExperience
            key={featuredExperience.id}
            experience={featuredExperience}
          />

      )}


      {/* DISCOVER CONTENT */}

      <section className="discover-content">

        <div className="discover-section-heading">

          <div>

            <span className="discover-section-eyebrow">

              The community journal

            </span>

            <h2>

              {sectionTitle}

            </h2>

          </div>


          {!loading && !error && (

            <span
              className="discover-result-count"
              role="status"
            >

              {filteredExperiences.length}

              {" "}

              {filteredExperiences.length === 1
                ? "experience"
                : "experiences"}

            </span>

          )}

        </div>


        {/* LOADING STATE */}

        {loading ? (

          <div
            className="discover-state"
            role="status"
          >

            <LoaderCircle
              size={30}
              strokeWidth={1.5}
              className="discover-spinner"
            />

            <h3>
              Finding new adventures.
            </h3>

            <p>
              Loading experiences from the community.
            </p>

          </div>


        /* ERROR STATE */

        ) : error ? (

          <div
            className="discover-state"
            role="alert"
          >

            <AlertCircle
              size={35}
              strokeWidth={1.4}
            />

            <h3>
              Something went wrong.
            </h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={refreshExperiences}
            >

              <RefreshCw size={16} />

              Try again

            </button>

          </div>


        /* EMPTY STATE */

        ) : filteredExperiences.length === 0 ? (

          <div className="discover-state">

            {hasActiveFilters ? (

              <SearchX
                size={42}
                strokeWidth={1.2}
              />

            ) : (

              <Compass
                size={48}
                strokeWidth={1.1}
              />

            )}


            <h3>

              {hasActiveFilters
                ? "No experiences found."
                : "Every adventure begins somewhere."}

            </h3>


            <p>

              {hasActiveFilters
                ? "Try a different search or category to discover more experiences."
                : "Public experiences shared by other explorers will appear here."}

            </p>


            <button
              type="button"
              onClick={
                hasActiveFilters
                  ? resetFilters
                  : refreshExperiences
              }
            >

              <RefreshCw size={16} />

              {hasActiveFilters
                ? "Clear filters"
                : "Refresh experiences"}

            </button>

          </div>


        /* PHOTOGRAPHY-LED EXPERIENCE GRID */

        ) : (

          <ExperienceGrid
            key={gridKey}
            experiences={filteredExperiences}
          />

        )}

      </section>

    </section>

  );

}

export default DiscoverPage;