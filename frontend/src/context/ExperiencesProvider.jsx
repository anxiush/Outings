import { useState, useEffect, useCallback, useRef } from "react";

import { useAuth } from "../hooks/useAuth";
import { ExperiencesContext } from "../hooks/useExperiences";

import { getExperiences } from "../api/experiences";
import { getCategories } from "../api/categories";
import { saveOuting } from "../api/saveOuting";

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function createEmptyDraft() {
  return {
    title: "",
    placeName: "",
    categoryId: "",
    city: "",
    area: "",
    rating: 0,
    visitDate: getTodayDate(),
    review: "",
    isPublic: false,
    location: null,
    photos: [],
  };
}

function collectMessages(value) {
  if (typeof value === "string") return [value];

  if (Array.isArray(value)) {
    return value.flatMap(collectMessages);
  }

  if (value && typeof value === "object") {
    return Object.values(value).flatMap(collectMessages);
  }

  return [];
}

function getSaveErrorMessage(error) {
  const message =
    error?.message || "Unable to save your outing.";

  const cause = error?.cause;

  const data = cause?.response?.data;

  if (data && typeof data === "object") {
    const details = collectMessages(data)
      .slice(0, 3)
      .join(" ");

    if (details) {
      return `${message} ${details}`;
    }
  }

  if (cause?.isAxiosError && !cause.response) {
    return `${message} The connection was interrupted. Check your saved outings before retrying.`;
  }

  return message;
}

function AccountExperiences({ children }) {

  // Experiences state
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  // Categories state
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] =
    useState(true);
  const [categoriesError, setCategoriesError] =
    useState("");
  const [categoryRevision, setCategoryRevision] =
    useState(0);

  // Outing form
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [draft, setDraft] = useState(createEmptyDraft);

  // Location selection
  const [isSelectingLocation, setIsSelectingLocation] =
    useState(false);

  // Saving state
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveNotice, setSaveNotice] = useState("");
  const [pendingSave, setPendingSave] = useState(null);

  const saveControllerRef = useRef(null);

  // Refresh personal experiences
  const refreshExperiences = useCallback(() => {
    setLoading(true);
    setError("");

    setRevision((previous) => previous + 1);
  }, []);

  const replaceExperience = useCallback((updatedExperience) => {

    setExperiences((previous) =>
      previous.map((experience) =>
        String(experience.id) === String(updatedExperience.id)
          ? updatedExperience
          : experience
      )
    );

  }, []);

  const removeExperience = useCallback((experienceId) => {

    setExperiences((previous) =>
      previous.filter(
        (experience) =>
          String(experience.id) !== String(experienceId)
      )
    );

  }, []);

  // Refresh categories
  const refreshCategories = useCallback(() => {
    setCategoriesLoading(true);
    setCategoriesError("");

    setCategoryRevision((previous) => previous + 1);
  }, []);

  function openOutingForm() {
    setSaveNotice("");
    setIsFormOpen(true);
  }

  function closeOutingForm() {
    if (saveControllerRef.current) return;

    setIsFormOpen(false);
    setIsSelectingLocation(false);
  }

  function updateDraft(field, value) {
    if (saveControllerRef.current || pendingSave) return;

    setSaveError("");

    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function resetDraft() {
    if (saveControllerRef.current || pendingSave) return;

    setDraft(createEmptyDraft());
    setIsSelectingLocation(false);
    setSaveError("");
  }

  // Start selecting a map location
  function startLocationSelection() {
    if (saveControllerRef.current || pendingSave) return;

    setIsSelectingLocation(true);
  }

  function cancelLocationSelection() {
    setIsSelectingLocation(false);
  }

  // Confirm the selected coordinates
  function selectLocation(latitude, longitude) {
    if (saveControllerRef.current || pendingSave) {
      return false;
    }

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      return false;
    }

    updateDraft("location", {
      latitude,
      longitude,
      precision: "precise",
    });

    setIsSelectingLocation(false);

    return true;
  }

  function clearLocation() {
    if (saveControllerRef.current || pendingSave) return;

    updateDraft("location", null);
    setIsSelectingLocation(false);
  }

  // Save the complete outing
  async function submitOuting(formDraft) {

    // Prevent duplicate submissions
    if (saveControllerRef.current) return;

    if (isSelectingLocation) {
      setSaveError(
        "Confirm or cancel your map location first."
      );
      return;
    }

    const submittedDraft =
      pendingSave?.draft || formDraft;

    const checkpoint =
      pendingSave?.checkpoint || {};

    const controller = new AbortController();

    saveControllerRef.current = controller;

    setSaving(true);
    setSaveError("");
    setSaveNotice("");

    try {
      await saveOuting(submittedDraft, {
        signal: controller.signal,
        checkpoint,
      });

      if (controller.signal.aborted) return;

      // Clear the form following a successful save
      setPendingSave(null);
      setDraft(createEmptyDraft());
      setIsSelectingLocation(false);
      setIsFormOpen(false);

      setSaveNotice("Outing saved successfully.");

      // Refresh the map and recent outings
      refreshExperiences();

    } catch (error) {
      if (controller.signal.aborted) return;

      const saved = error.checkpoint || checkpoint;

      // Preserve successfully created records
      if (saved.place || saved.experience) {
        setPendingSave({
          draft: submittedDraft,
          checkpoint: saved,
        });
      } else {
        setPendingSave(null);
      }

      setSaveError(getSaveErrorMessage(error));

      if (saved.experience) {
        refreshExperiences();
      }

    } finally {
      if (saveControllerRef.current === controller) {
        saveControllerRef.current = null;

        if (!controller.signal.aborted) {
          setSaving(false);
        }
      }
    }
  }

  // Resume an incomplete save
  function retryOutingSave() {
    if (pendingSave) {
      submitOuting(pendingSave.draft);
    }
  }

  // Return to the draft or retain an already saved outing
  function leavePendingSave() {
    if (saveControllerRef.current || !pendingSave) {
      return;
    }

    const experienceSaved = Boolean(
      pendingSave.checkpoint.experience
    );

    setPendingSave(null);
    setSaveError("");
    setIsSelectingLocation(false);

    if (experienceSaved) {
      setDraft(createEmptyDraft());
      setIsFormOpen(false);

      setSaveNotice(
        "Outing saved. Photo upload was not retried."
      );

      refreshExperiences();
    }
  }

  // Cancel saving if the provider unmounts
  useEffect(() => {
    return () => {
      saveControllerRef.current?.abort();
      saveControllerRef.current = null;
    };
  }, []);

  // Fetch personal experiences
  useEffect(() => {
    const controller = new AbortController();

    const { signal } = controller;

    async function loadExperiences() {
      try {
        const data = await getExperiences(signal);

        if (!Array.isArray(data)) {
          throw new Error("Unexpected API response");
        }

        if (!signal.aborted) {
          setExperiences(data);
        }

      } catch {
        if (!signal.aborted) {
          setError(
            "Unable to load your outings. Please try again."
          );
        }

      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadExperiences();

    return () => controller.abort();
  }, [revision]);

  // Fetch available categories
  useEffect(() => {
    const controller = new AbortController();

    const { signal } = controller;

    async function loadCategories() {
      try {
        const data = await getCategories(signal);

        if (!signal.aborted) {
          setCategories(data);
        }

      } catch {
        if (!signal.aborted) {
          setCategoriesError(
            "Unable to load categories."
          );
        }

      } finally {
        if (!signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    }

    loadCategories();

    return () => controller.abort();
  }, [categoryRevision]);

  return (
    <ExperiencesContext.Provider
      value={{
        experiences,
        loading,
        error,
        refreshExperiences,
        replaceExperience,
        removeExperience,

        categories,
        categoriesLoading,
        categoriesError,
        refreshCategories,

        isFormOpen,
        openOutingForm,
        closeOutingForm,

        draft,
        updateDraft,
        resetDraft,

        isSelectingLocation,
        startLocationSelection,
        cancelLocationSelection,
        selectLocation,
        clearLocation,

        saving,
        saveError,
        saveNotice,
        pendingSave,
        submitOuting,
        retryOutingSave,
        leavePendingSave,
      }}
    >
      {children}
    </ExperiencesContext.Provider>
  );
}

function ExperiencesProvider({ children }) {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <AccountExperiences key={user.id}>
      {children}
    </AccountExperiences>
  );
}

export default ExperiencesProvider;