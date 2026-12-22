import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import {
  getPublicExperiences,
} from "../api/experiences";


// ========================================
// SORTING OPTIONS
// ========================================

export const DISCOVER_SORT_OPTIONS = [

  {
    value: "latest",
    label: "Recently shared",
  },

  {
    value: "highest-rated",
    label: "Highest rated",
  },

  {
    value: "recently-visited",
    label: "Recently visited",
  },

  {
    value: "oldest",
    label: "Oldest first",
  },

];


// ========================================
// NORMALIZE SEARCH TEXT
// ========================================

function normalizeText(value) {

  return String(value ?? "")
    .toLowerCase()
    .trim();

}


// ========================================
// CONVERT DATE INTO TIMESTAMP
// ========================================

function getTimestamp(value) {

  const timestamp = Date.parse(value);

  return Number.isFinite(timestamp)
    ? timestamp
    : 0;

}


// ========================================
// SEARCHABLE EXPERIENCE CONTENT
// ========================================

function getSearchableText(experience) {

  const place =
    experience.place_details || {};

  return [

    experience.title,

    experience.review,

    experience.username,

    place.name,

    place.category_name,

    place.city,

    place.address,

  ]
    .map(normalizeText)
    .join(" ");

}


// ========================================
// ERROR MESSAGE HELPER
// ========================================

function getErrorMessage(error) {

  const status = error.response?.status;

  if (status === 401) {

    return "Your session has expired. Please sign in again.";

  }

  if (status === 403) {

    return "You do not have permission to view these experiences.";

  }

  if (!error.response) {

    return "Unable to connect. Please check your connection and try again.";

  }

  return "Unable to load community experiences. Please try again.";

}


// ========================================
// DISCOVER CUSTOM HOOK
// ========================================

export function useDiscover() {

  // ======================================
  // EXPERIENCE STATE
  // ======================================

  const [experiences, setExperiences] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);


  // ======================================
  // SEARCH AND FILTER STATE
  // ======================================

  const [searchQuery, setSearchQuery] =
    useState("");

  const [selectedCategory, setSelectedCategory] =
    useState("all");

  const [sortBy, setSortBy] =
    useState("latest");


  // ======================================
  // FETCH PUBLIC EXPERIENCES
  // ======================================

  useEffect(() => {

    const controller =
      new AbortController();

    async function loadExperiences() {

      setLoading(true);

      setError("");

      try {

        const data =
          await getPublicExperiences(
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        if (!Array.isArray(data)) {

          throw new Error(
            "Unexpected experience response."
          );

        }


        // Additional frontend safeguard.
        // Privacy must also be enforced
        // by the Django backend.

        const publicExperiences = data.filter(
          (experience) =>
            experience.is_public === true
        );

        setExperiences(publicExperiences);

      } catch (error) {

        if (!controller.signal.aborted) {

          setError(
            getErrorMessage(error)
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    }

    loadExperiences();

    return () => controller.abort();

  }, [revision]);


  // ======================================
  // REFRESH PUBLIC EXPERIENCES
  // ======================================

  const refreshExperiences = useCallback(() => {

    setLoading(true);

    setError("");

    setRevision(
      (previous) => previous + 1
    );

  }, []);


  // ======================================
  // AVAILABLE CATEGORIES
  // ======================================

  const categories = useMemo(() => {

    const categoryMap = new Map();

    experiences.forEach((experience) => {

      const place =
        experience.place_details || {};

      if (
        place.category === null ||
        place.category === undefined ||
        !place.category_name
      ) {
        return;
      }

      const categoryId =
        String(place.category);

      if (!categoryMap.has(categoryId)) {

        categoryMap.set(categoryId, {

          id: categoryId,

          name: place.category_name,

          count: 0,

        });

      }

      categoryMap.get(categoryId).count += 1;

    });

    return Array.from(
      categoryMap.values()
    ).sort((first, second) =>
      first.name.localeCompare(second.name)
    );

  }, [experiences]);


  // ======================================
  // AVAILABLE CITIES
  // ======================================

  const cities = useMemo(() => {

    const uniqueCities = new Map();

    experiences.forEach((experience) => {

      const city =
        experience.place_details?.city?.trim();

      if (city) {

        const key = normalizeText(city);

        if (!uniqueCities.has(key)) {

          uniqueCities.set(key, city);

        }

      }

    });

    return Array.from(
      uniqueCities.values()
    ).sort((first, second) =>
      first.localeCompare(second)
    );

  }, [experiences]);


  // ======================================
  // SEARCH, FILTER AND SORT EXPERIENCES
  // ======================================

  const filteredExperiences = useMemo(() => {

    const query =
      normalizeText(searchQuery);

    const searchTerms =
      query.split(/\s+/).filter(Boolean);


    let results = experiences.filter(
      (experience) => {

        const place =
          experience.place_details || {};


        // CATEGORY FILTER

        const matchesCategory =

          selectedCategory === "all" ||

          String(place.category) ===
            String(selectedCategory);


        // SEARCH FILTER

        const searchableText =
          getSearchableText(experience);

        const matchesSearch =
          searchTerms.every((term) =>
            searchableText.includes(term)
          );


        return (
          matchesCategory &&
          matchesSearch
        );

      }
    );


    // SORTING

    results.sort((first, second) => {

      switch (sortBy) {

        case "highest-rated":

          return (
            Number(second.rating) -
            Number(first.rating)
          ) || (
            getTimestamp(second.created_at) -
            getTimestamp(first.created_at)
          );


        case "recently-visited":

          return (
            getTimestamp(second.visit_date) -
            getTimestamp(first.visit_date)
          );


        case "oldest":

          return (
            getTimestamp(first.created_at) -
            getTimestamp(second.created_at)
          );


        case "latest":

        default:

          return (
            getTimestamp(second.created_at) -
            getTimestamp(first.created_at)
          );

      }

    });


    return results;

  }, [
    experiences,
    searchQuery,
    selectedCategory,
    sortBy,
  ]);


  // ======================================
  // FEATURED EXPERIENCE
  // ======================================

  const featuredExperience = useMemo(() => {

    if (experiences.length === 0) {
      return null;
    }

    const sorted = [...experiences].sort(
      (first, second) => {

        const ratingDifference =
          Number(second.rating) -
          Number(first.rating);

        if (ratingDifference !== 0) {

          return ratingDifference;

        }

        return (
          getTimestamp(second.created_at) -
          getTimestamp(first.created_at)
        );

      }
    );

    return sorted[0];

  }, [experiences]);


  // ======================================
  // COMMUNITY STATISTICS
  // ======================================

  const statistics = useMemo(() => {

    const explorers = new Set();

    const places = new Set();

    experiences.forEach((experience) => {

      const explorer =
        experience.user ??
        experience.username;

      if (explorer !== undefined &&
          explorer !== null &&
          explorer !== "") {

        explorers.add(String(explorer));

      }

      const placeId =
        experience.place_details?.id ??
        experience.place;

      if (placeId !== undefined &&
          placeId !== null) {

        places.add(String(placeId));

      }

    });

    return {

      totalExperiences: experiences.length,

      totalExplorers: explorers.size,

      totalPlaces: places.size,

      totalCities: cities.length,

      totalCategories: categories.length,

    };

  }, [experiences, cities, categories]);


  // ======================================
  // ACTIVE FILTER STATUS
  // ======================================

  const hasActiveFilters =

    searchQuery.trim() !== "" ||

    selectedCategory !== "all" ||

    sortBy !== "latest";


  // ======================================
  // RESET ALL FILTERS
  // ======================================

  const resetFilters = useCallback(() => {

    setSearchQuery("");

    setSelectedCategory("all");

    setSortBy("latest");

  }, []);


  // ======================================
  // RETURN DISCOVER STATE
  // ======================================

  return {

    experiences,

    filteredExperiences,

    featuredExperience,

    loading,

    error,

    refreshExperiences,

    categories,

    cities,

    statistics,

    searchQuery,

    setSearchQuery,

    selectedCategory,

    setSelectedCategory,

    sortBy,

    setSortBy,

    hasActiveFilters,

    resetFilters,

  };

}