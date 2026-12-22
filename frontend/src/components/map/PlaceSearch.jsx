import {
  useState,
  useEffect,
  useRef,
  useId,
} from "react";

import {
  Search,
  MapPin,
  X,
  LoaderCircle,
  ArrowUpLeft,
  AlertCircle,
} from "lucide-react";

import { searchPlaces } from "../../api/places";

import "../../styles/place-search.css";

function PlaceSearch({ onSelect }) {

  const searchRef = useRef(null);
  const inputRef = useRef(null);

  const listId = useId();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Close suggestions when clicking outside
  useEffect(() => {

    function handleOutsideClick(event) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };

  }, []);

  // Debounced search
  useEffect(() => {

    if (!open || query.trim().length < 3) {
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {

      try {
        const data = await searchPlaces(
          query,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setResults(data);
          setActiveIndex(-1);
        }

      } catch (searchError) {

        if (!controller.signal.aborted) {
          setResults([]);

          setError(
            searchError.message ||
            "Unable to search for places."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }, 450);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };

  }, [query, open]);

  // Handle search input changes
  function handleChange(event) {
    const value = event.target.value;

    setQuery(value);
    setResults([]);
    setError("");
    setActiveIndex(-1);
    setLoading(value.trim().length >= 3);
    setOpen(true);

    onSelect(null);
  }

  // Reopen search suggestions
  function handleFocus() {
    if (open) return;

    setResults([]);
    setError("");
    setLoading(query.trim().length >= 3);
    setOpen(true);
  }

  // Select a search result
  function handleSelect(place) {
    setQuery(place.name);
    setResults([]);
    setOpen(false);
    setActiveIndex(-1);
    setLoading(false);
    setError("");

    onSelect(place);
  }

  // Clear search
  function handleClear() {
    setQuery("");
    setResults([]);
    setLoading(false);
    setError("");
    setActiveIndex(-1);

    onSelect(null);

    inputRef.current?.focus();
  }

  // Keyboard navigation
  function handleKeyDown(event) {

    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!open || results.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {

      event.preventDefault();

      setActiveIndex((previous) =>
        Math.min(previous + 1, results.length - 1)
      );

    } else if (event.key === "ArrowUp") {

      event.preventDefault();

      setActiveIndex((previous) =>
        Math.max(previous - 1, 0)
      );

    } else if (event.key === "Enter") {

      event.preventDefault();

      handleSelect(
        results[activeIndex >= 0 ? activeIndex : 0]
      );

    }
  }

  const showDropdown =
    open && query.trim().length >= 3;

  return (
    <div
      ref={searchRef}
      className="outing-place-search"
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setOpen(false);
          setActiveIndex(-1);
        }
      }}
    >

      {/* Search input */}
      <div className="place-search-input-wrapper">

        <Search
          size={21}
          strokeWidth={1.7}
          className="place-search-icon"
        />

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          placeholder="Search for a place..."
          aria-label="Search for a place"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={
            showDropdown ? listId : undefined
          }
          aria-activedescendant={
            showDropdown && activeIndex >= 0
              ? `${listId}-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
        />

        {loading && open ? (

          <LoaderCircle
            size={19}
            className="place-search-spinner"
          />

        ) : query ? (

          <button
            type="button"
            className="place-search-clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={19} strokeWidth={1.7} />
          </button>

        ) : (

          <MapPin
            size={19}
            strokeWidth={1.7}
            className="place-search-trailing-icon"
          />

        )}

      </div>

      {/* Search dropdown */}
      {showDropdown && (

        <div className="place-search-dropdown">

          {/* Loading state */}
          {loading && (
            <div
              className="place-search-status"
              role="status"
            >
              <LoaderCircle
                size={20}
                className="place-search-spinner"
              />

              <span>Searching for places...</span>
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div
              className="place-search-error"
              role="alert"
            >
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          {/* No results */}
          {!loading &&
            !error &&
            results.length === 0 && (

              <div
                className="place-search-status"
                role="status"
              >
                No matching places found.
              </div>

            )}

          {/* Search results */}
          {!loading &&
            !error &&
            results.length > 0 && (

              <p className="place-search-label">
                Search results
              </p>

            )}

          <div
            id={listId}
            role="listbox"
            aria-label="Matching places"
            className="place-search-results"
          >

            {!loading && !error &&
              results.map((place, index) => (

                <div
                  key={`${place.id}-${index}`}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={
                    activeIndex === index
                  }
                  className={`place-search-result ${
                    activeIndex === index
                      ? "active"
                      : ""
                  }`}
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  onClick={() => handleSelect(place)}
                  onMouseEnter={() => {
                    setActiveIndex(index);
                  }}
                >

                  <div className="place-search-result-icon">
                    <MapPin
                      size={19}
                      strokeWidth={1.6}
                    />
                  </div>

                  <div className="place-search-result-details">

                    <strong>{place.name}</strong>

                    <span>{place.address}</span>

                  </div>

                  <ArrowUpLeft
                    size={15}
                    strokeWidth={1.6}
                    className="place-search-result-arrow"
                  />

                </div>

              ))}

          </div>

          {/* Search provider attribution */}
          <div className="place-search-attribution">

            Powered by{" "}

            <a
              href="https://www.geoapify.com/"
              target="_blank"
              rel="noreferrer"
            >
              Geoapify
            </a>

            {" · "}

            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              © OpenStreetMap contributors
            </a>

          </div>

        </div>

      )}

    </div>
  );
}

export default PlaceSearch;