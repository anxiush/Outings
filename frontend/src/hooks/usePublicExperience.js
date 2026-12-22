import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  getPublicExperience,
} from "../api/experiences";


// ========================================
// VALIDATE EXPERIENCE ID
// ========================================

function isValidExperienceId(experienceId) {

  const value = String(experienceId ?? "");

  return /^[1-9]\d*$/.test(value);

}


// ========================================
// HANDLE API ERRORS
// ========================================

function getErrorDetails(error) {

  const status = error.response?.status;


  if (status === 404) {

    return {
      type: "not-found",
      message:
        "This experience is no longer available or may have been made private.",
    };

  }


  if (status === 401) {

    return {
      type: "unauthorized",
      message:
        "Your session has expired. Please sign in again.",
    };

  }


  if (status === 403) {

    return {
      type: "forbidden",
      message:
        "You do not have permission to view this experience.",
    };

  }


  if (!error.response) {

    return {
      type: "network",
      message:
        "Unable to connect. Please check your connection and try again.",
    };

  }


  return {
    type: "server",
    message:
      "Unable to load this experience. Please try again.",
  };

}


// ========================================
// PUBLIC EXPERIENCE HOOK
// ========================================

export function usePublicExperience(experienceId) {

  const normalizedId =
    String(experienceId ?? "");


  const validId =
    isValidExperienceId(normalizedId);


  const [result, setResult] = useState({

    experienceId: null,

    experience: null,

    loading: true,

    error: "",

    errorType: "",

  });


  const [revision, setRevision] =
    useState(0);


  // ======================================
  // FETCH PUBLIC EXPERIENCE
  // ======================================

  useEffect(() => {

    if (!validId) {
      return;
    }


    const controller =
      new AbortController();

    const { signal } = controller;


    async function loadExperience() {

      setResult({

        experienceId: normalizedId,

        experience: null,

        loading: true,

        error: "",

        errorType: "",

      });


      try {

        const data =
          await getPublicExperience(
            normalizedId,
            signal
          );


        if (signal.aborted) {
          return;
        }


        // Validate the returned experience.

        if (
          !data ||
          typeof data !== "object" ||
          String(data.id) !== normalizedId
        ) {

          throw new Error(
            "Unexpected experience response."
          );

        }


        // Additional frontend visibility check.

        if (data.is_public !== true) {

          setResult({

            experienceId: normalizedId,

            experience: null,

            loading: false,

            error:
              "This experience is no longer publicly available.",

            errorType: "not-found",

          });

          return;

        }


        // Store the retrieved experience.

        setResult({

          experienceId: normalizedId,

          experience: data,

          loading: false,

          error: "",

          errorType: "",

        });

      } catch (error) {

        if (signal.aborted) {
          return;
        }


        const details =
          getErrorDetails(error);


        setResult({

          experienceId: normalizedId,

          experience: null,

          loading: false,

          error: details.message,

          errorType: details.type,

        });

      }

    }


    loadExperience();


    // Cancel requests when leaving the page.

    return () => {

      controller.abort();

    };

  }, [normalizedId, validId, revision]);


  // ======================================
  // REFRESH EXPERIENCE
  // ======================================

  const refreshExperience = useCallback(() => {

    if (!validId) {
      return;
    }


    setResult({

      experienceId: normalizedId,

      experience: null,

      loading: true,

      error: "",

      errorType: "",

    });


    setRevision(
      (previous) => previous + 1
    );

  }, [normalizedId, validId]);


  // ======================================
  // INVALID EXPERIENCE ID
  // ======================================

  if (!validId) {

    return {

      experience: null,

      loading: false,

      error: "Invalid experience ID.",

      errorType: "invalid-id",

      refreshExperience,

    };

  }


  // ======================================
  // PREVENT STALE EXPERIENCE DATA
  // ======================================

  if (result.experienceId !== normalizedId) {

    return {

      experience: null,

      loading: true,

      error: "",

      errorType: "",

      refreshExperience,

    };

  }


  // ======================================
  // RETURN PUBLIC EXPERIENCE STATE
  // ======================================

  return {

    experience: result.experience,

    loading: result.loading,

    error: result.error,

    errorType: result.errorType,

    refreshExperience,

  };

}