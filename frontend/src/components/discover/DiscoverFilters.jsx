import {
  Compass,
  Coffee,
  Utensils,
  Trees,
  Landmark,
  Film,
  Wine,
  ShoppingBag,
  Mountain,
  Music,
  BookOpen,
  Palette,
  Dumbbell,
  MapPin,
  ChevronDown,
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  DISCOVER_SORT_OPTIONS,
} from "../../hooks/useDiscover";


// ========================================
// CATEGORY ICON MAPPING
// ========================================

function getCategoryIcon(categoryName) {

  const name = String(categoryName || "")
    .toLowerCase();

  if (/café|cafe|coffee/.test(name)) {
    return Coffee;
  }

  if (/restaurant|food|dining/.test(name)) {
    return Utensils;
  }

  if (/park|garden|nature/.test(name)) {
    return Trees;
  }

  if (/museum|heritage|histor|monument/.test(name)) {
    return Landmark;
  }

  if (/cinema|movie|theatre|theater/.test(name)) {
    return Film;
  }

  if (/bar|pub|nightlife/.test(name)) {
    return Wine;
  }

  if (/shopping|mall|market/.test(name)) {
    return ShoppingBag;
  }

  if (/mountain|trek|hiking|adventure/.test(name)) {
    return Mountain;
  }

  if (/music|concert/.test(name)) {
    return Music;
  }

  if (/library|book/.test(name)) {
    return BookOpen;
  }

  if (/art|gallery|culture/.test(name)) {
    return Palette;
  }

  if (/sport|fitness|gym/.test(name)) {
    return Dumbbell;
  }

  return MapPin;

}


// ========================================
// DISCOVER FILTER COMPONENT
// ========================================

function DiscoverFilters({

  categories = [],

  totalExperiences = 0,

  selectedCategory = "all",

  onCategoryChange,

  sortBy = "latest",

  onSortChange,

  searchQuery = "",

  hasActiveFilters = false,

  onResetFilters,

  disabled = false,

}) {

  const allCategories = [

    {
      id: "all",
      name: "All outings",
      count: totalExperiences,
    },

    ...categories,

  ];


  const activeCategory = categories.find(
    (category) =>
      String(category.id) ===
      String(selectedCategory)
  );


  return (

    <section
      className="discover-filters"
      aria-label="Filter community experiences"
    >

      {/* CATEGORY SECTION HEADING */}

      <div className="discover-filter-heading">

        <div>

          <span className="discover-section-eyebrow">
            Find what moves you
          </span>

          <h2>
            Explore your interests.
          </h2>

          <p>
            Every kind of adventure has a place here.
          </p>

        </div>

        <Compass
          size={32}
          strokeWidth={1.1}
          aria-hidden="true"
        />

      </div>


      {/* CATEGORY NAVIGATION */}

      <div
        className="discover-category-list"
        role="group"
        aria-label="Outing categories"
      >

        {allCategories.map((category) => {

          const Icon =
            category.id === "all"
              ? Compass
              : getCategoryIcon(category.name);


          const isSelected =
            String(selectedCategory) ===
            String(category.id);


          return (

            <button
              key={category.id}
              type="button"
              className={
                isSelected
                  ? "discover-category is-active"
                  : "discover-category"
              }
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() =>
                onCategoryChange(
                  String(category.id)
                )
              }
            >

              <Icon
                size={26}
                strokeWidth={1.4}
              />

              <span className="discover-category-name">

                {category.name}

              </span>

              <span className="discover-category-count">

                {category.count}

                {" "}

                {category.count === 1
                  ? "outing"
                  : "outings"}

              </span>

            </button>

          );

        })}

      </div>


      {/* FILTER TOOLBAR */}

      <div className="discover-filter-toolbar">

        <div className="discover-filter-summary">

          <SlidersHorizontal
            size={18}
            strokeWidth={1.5}
          />

          <span>

            {activeCategory
              ? activeCategory.name
              : "All categories"}

          </span>

        </div>


        <div className="discover-sort">

          <label htmlFor="discover-sort">

            Sort by

          </label>

          <div className="discover-sort-wrapper">

            <select
              id="discover-sort"
              value={sortBy}
              disabled={disabled}
              onChange={(event) =>
                onSortChange(event.target.value)
              }
            >

              {DISCOVER_SORT_OPTIONS.map(
                (option) => (

                  <option
                    key={option.value}
                    value={option.value}
                  >

                    {option.label}

                  </option>

                )
              )}

            </select>

            <ChevronDown
              size={16}
              strokeWidth={1.7}
              aria-hidden="true"
            />

          </div>

        </div>

      </div>


      {/* ACTIVE FILTER INDICATORS */}

      {hasActiveFilters && (

        <div className="discover-active-filters">

          <span className="discover-active-label">
            Active filters
          </span>


          {searchQuery.trim() && (

            <span className="discover-filter-tag">

              Search: {searchQuery.trim()}

            </span>

          )}


          {activeCategory && (

            <span className="discover-filter-tag">

              {activeCategory.name}

              <button
                type="button"
                aria-label="Remove category filter"
                disabled={disabled}
                onClick={() =>
                  onCategoryChange("all")
                }
              >

                <X size={13} />

              </button>

            </span>

          )}


          {sortBy !== "latest" && (

            <span className="discover-filter-tag">

              {
                DISCOVER_SORT_OPTIONS.find(
                  (option) =>
                    option.value === sortBy
                )?.label
              }

              <button
                type="button"
                aria-label="Reset sorting"
                disabled={disabled}
                onClick={() =>
                  onSortChange("latest")
                }
              >

                <X size={13} />

              </button>

            </span>

          )}


          <button
            type="button"
            className="discover-reset-filters"
            disabled={disabled}
            onClick={onResetFilters}
          >

            Clear all

          </button>

        </div>

      )}

    </section>

  );

}

export default DiscoverFilters;