import { useEffect, useRef, useState } from "react";

import {
  X,
  BookOpen,
  MapPin,
  Images,
  Check,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

import { useExperiences } from "../../hooks/useExperiences";

import { getExperiencePhotos } from "../../api/experiencePhotos";

import {
  createEditDraft,
  validateEditDraft,
  validateEditPhotos,
  hasOutingChanges,
  updateOuting,
} from "../../services/updateOuting";

import EditOutingDetails from "./EditOutingDetails";
import EditOutingLocation from "./EditOutingLocation";
import EditOutingPhotos from "./EditOutingPhotos";

import "../../styles/edit-outing-modal.css";
import "../../styles/edit-outing-sections.css";
import "../../styles/edit-outing-photos.css";


// ========================================
// EDITOR TABS
// ========================================

const TABS = [
  {
    id: "details",
    label: "Details",
    icon: BookOpen,
  },
  {
    id: "location",
    label: "Location",
    icon: MapPin,
  },
  {
    id: "photos",
    label: "Photographs",
    icon: Images,
  },
];


// ========================================
// ERROR MESSAGE HELPER
// ========================================

function getErrorMessage(error) {

  const cause = error.cause || error;

  const data = cause.response?.data;

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (data && typeof data === "object") {

    const messages = Object.values(data)
      .flat(Infinity)
      .filter((value) => typeof value === "string");

    if (messages.length > 0) {
      return messages.join(" ");
    }

  }

  return (
    cause.message ||
    "Unable to save your changes. Please try again."
  );

}


// ========================================
// MAIN EDIT OUTING MODAL
// ========================================

function EditOutingModal({
  experience,
  onClose,
  onUpdated,
}) {

  const dialogRef = useRef(null);

  const controllerRef = useRef(null);


  const {
    categories,
    categoriesLoading,
    categoriesError,
    refreshCategories,
    refreshExperiences,
  } = useExperiences();


  // ======================================
  // EDITOR STATE
  // ======================================

  const [activeTab, setActiveTab] =
    useState("details");

  const [draft, setDraft] = useState(
    () => createEditDraft(experience)
  );

  const [saving, setSaving] =
    useState(false);

  const [progressMessage, setProgressMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [pendingSave, setPendingSave] =
    useState(null);


  // ======================================
  // PHOTOGRAPH STATE
  // ======================================

  const [photos, setPhotos] =
    useState([]);

  const [photosLoading, setPhotosLoading] =
    useState(true);

  const [photosError, setPhotosError] =
    useState("");

  const [photoRevision, setPhotoRevision] =
    useState(0);

  const [removedPhotoIds, setRemovedPhotoIds] =
    useState([]);

  const [newPhotos, setNewPhotos] =
    useState([]);


  // ======================================
  // DERIVED STATE
  // ======================================

  const hasDetailChanges = hasOutingChanges(
    experience,
    draft
  );

  const hasPhotoChanges =
    removedPhotoIds.length > 0 ||
    newPhotos.length > 0;

  const hasChanges =
    hasDetailChanges || hasPhotoChanges;

  const editingDisabled =
    saving || Boolean(pendingSave);


  // ======================================
  // OPEN NATIVE DIALOG
  // ======================================

  useEffect(() => {

    const dialog = dialogRef.current;

    const previousFocus =
      document.activeElement;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {

      controllerRef.current?.abort();

      if (dialog?.open) {
        dialog.close();
      }

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }

    };

  }, []);


  // ======================================
  // LOAD EXISTING PHOTOGRAPHS
  // ======================================

  useEffect(() => {

    const controller = new AbortController();

    async function loadPhotos() {

      setPhotosLoading(true);

      setPhotosError("");

      try {

        const data = await getExperiencePhotos(
          experience.id,
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        if (!Array.isArray(data)) {
          throw new Error(
            "Unexpected photograph response."
          );
        }

        setPhotos(data);

      } catch (error) {

        if (!controller.signal.aborted) {

          setPhotosError(
            getErrorMessage(error)
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setPhotosLoading(false);
        }

      }

    }

    loadPhotos();

    return () => controller.abort();

  }, [experience.id, photoRevision]);


  // ======================================
  // UPDATE SHARED DRAFT
  // ======================================

  function updateField(field, value) {

    if (editingDisabled) {
      return;
    }

    setError("");

    setDraft((previous) => {

      const updated = {
        ...previous,
        [field]: value,
      };

      // Avoid keeping stale coordinates when
      // the city or locality has changed.

      if (
        (field === "city" || field === "area") &&
        previous[field] !== value
      ) {

        updated.location = {
          latitude: null,
          longitude: null,
          precision: "unknown",
        };

      }

      return updated;

    });

  }


  // ======================================
  // PHOTOGRAPH MANAGEMENT
  // ======================================

  function retryPhotos() {

    if (editingDisabled) {
      return;
    }

    setPhotosLoading(true);

    setPhotosError("");

    setPhotoRevision(
      (previous) => previous + 1
    );

  }


  function toggleRemovePhoto(photoId) {

    if (editingDisabled) {
      return;
    }

    setError("");

    setRemovedPhotoIds((previous) => {

      if (previous.includes(photoId)) {

        return previous.filter(
          (id) => id !== photoId
        );

      }

      return [...previous, photoId];

    });

  }


  function addNewPhotos(files) {

    if (editingDisabled) {
      return;
    }

    setError("");

    setNewPhotos((previous) => [
      ...previous,
      ...files,
    ]);

  }


  function removeNewPhoto(index) {

    if (editingDisabled) {
      return;
    }

    setError("");

    setNewPhotos((previous) =>
      previous.filter(
        (_, currentIndex) =>
          currentIndex !== index
      )
    );

  }


  // ======================================
  // CLOSE EDITOR
  // ======================================

  function handleClose() {

    if (
      controllerRef.current ||
      pendingSave
    ) {
      return;
    }

    onClose();

  }


  // ======================================
  // VALIDATE AND SAVE
  // ======================================

  async function handleSave(event) {

    event?.preventDefault();

    if (
      controllerRef.current ||
      photosLoading ||
      photosError ||
      (!hasChanges && !pendingSave)
    ) {
      return;
    }


    const draftError =
      validateEditDraft(draft);

    if (draftError) {

      setActiveTab(draftError.section);

      setError(draftError.message);

      return;

    }


    const photoError = validateEditPhotos({
      photos,
      removedPhotoIds,
      newPhotos,
    });

    if (photoError) {

      setActiveTab(photoError.section);

      setError(photoError.message);

      return;

    }


    const controller = new AbortController();

    controllerRef.current = controller;

    setSaving(true);

    setError("");

    setProgressMessage(
      "Preparing your changes..."
    );


    let result = null;


    try {

      result = await updateOuting({

        experience,

        draft,

        photos,

        removedPhotoIds,

        newPhotos,

        signal: controller.signal,

        checkpoint:
          pendingSave?.checkpoint || {},

        onProgress: setProgressMessage,

      });

      if (controller.signal.aborted) {
        return;
      }

      setPendingSave(null);

    } catch (error) {

      if (controller.signal.aborted) {
        return;
      }

      setError(getErrorMessage(error));


      if (error.checkpoint) {

        const checkpoint = error.checkpoint;

        const mayHaveSaved =
          checkpoint.detailsSaved ||
          checkpoint.deletedPhotoIds?.length > 0 ||
          checkpoint.photosUploaded ||
          checkpoint.uploadUncertain ||
          error.stage === "details" ||
          error.stage === "delete_photos";

        if (mayHaveSaved) {

          setPendingSave({
            stage: error.stage,
            checkpoint,
          });

        }

      }


      if (
        error.stage === "delete_photos" ||
        error.stage === "upload_photos" ||
        error.stage === "refresh_photos"
      ) {

        setActiveTab("photos");

      } else {

        setActiveTab("details");

      }

    } finally {

      controllerRef.current = null;

      if (!controller.signal.aborted) {

        setSaving(false);

        setProgressMessage("");

      }

    }


    if (
      result &&
      !controller.signal.aborted
    ) {

      onUpdated(
        result.experience,
        result.photos
      );

    }

  }


  // ======================================
  // LEAVE PARTIALLY COMPLETED SAVE
  // ======================================

  function handleKeepSavedChanges() {

    if (controllerRef.current) {
      return;
    }

    // Refresh server data because some requests
    // may already have succeeded.

    refreshExperiences();

    onClose();

  }


  // ======================================
  // RENDER EDITOR
  // ======================================

  return (

    <dialog
      ref={dialogRef}
      className="edit-outing-modal"
      aria-labelledby="edit-outing-heading"
      onCancel={(event) => {

        event.preventDefault();

        handleClose();

      }}
    >

      <form
        className="edit-outing-form"
        onSubmit={handleSave}
        noValidate
      >

        {/* MODAL HEADER */}

        <header className="edit-modal-header">

          <div>

            <span className="edit-modal-eyebrow">
              Your personal journal
            </span>

            <h2 id="edit-outing-heading">
              Edit your outing.
            </h2>

            <p>
              Memories evolve. Make the details yours.
            </p>

          </div>


          <button
            type="button"
            className="edit-modal-close"
            aria-label="Close outing editor"
            disabled={editingDisabled}
            onClick={handleClose}
          >

            <X size={22} strokeWidth={1.6} />

          </button>

        </header>


        {/* EDITOR NAVIGATION */}

        <nav
          className="edit-modal-tabs"
          aria-label="Outing editing sections"
        >

          {TABS.map((tab) => {

            const Icon = tab.icon;

            const isActive =
              activeTab === tab.id;

            return (

              <button
                key={tab.id}
                type="button"
                className={
                  isActive
                    ? "edit-modal-tab is-active"
                    : "edit-modal-tab"
                }
                aria-pressed={isActive}
                disabled={saving}
                onClick={() =>
                  setActiveTab(tab.id)
                }
              >

                <Icon
                  size={19}
                  strokeWidth={1.6}
                />

                <span>{tab.label}</span>

                {tab.id === "photos" &&
                  hasPhotoChanges && (

                    <span
                      className="edit-tab-indicator"
                      aria-label="Unsaved photograph changes"
                    />

                  )}

              </button>

            );

          })}

        </nav>


        {/* SCROLLABLE EDITOR CONTENT */}

        <main
          className="edit-modal-body"
          key={activeTab}
        >

          {activeTab === "details" && (

            <EditOutingDetails

              draft={draft}

              onChange={updateField}

              categories={categories}

              categoriesLoading={categoriesLoading}

              categoriesError={categoriesError}

              onRetryCategories={refreshCategories}

              disabled={editingDisabled}

            />

          )}


          {activeTab === "location" && (

            <EditOutingLocation

              draft={draft}

              onChange={updateField}

              disabled={editingDisabled}

            />

          )}


          {activeTab === "photos" && (

            <EditOutingPhotos

              photos={photos}

              photosLoading={photosLoading}

              photosError={photosError}

              onRetryPhotos={retryPhotos}

              removedPhotoIds={removedPhotoIds}

              newPhotos={newPhotos}

              onToggleRemove={toggleRemovePhoto}

              onAddPhotos={addNewPhotos}

              onRemoveNewPhoto={removeNewPhoto}

              disabled={editingDisabled}

            />

          )}

        </main>


        {/* ERROR AND RECOVERY AREA */}

        {(error || pendingSave) && (

          <div
            className="edit-modal-feedback"
            aria-live="polite"
          >

            {error && (

              <div className="edit-modal-error">

                <AlertCircle
                  size={19}
                  strokeWidth={1.6}
                />

                <p>{error}</p>

              </div>

            )}


            {pendingSave && (

              <div className="edit-modal-recovery">

                <AlertTriangle
                  size={21}
                  strokeWidth={1.6}
                />

                <div>

                  <strong>
                    Your changes may be partially saved.
                  </strong>

                  <p>

                    Some operations may already have
                    succeeded. Retry to finish saving,
                    or close the editor and review the
                    latest saved outing.

                  </p>

                </div>

              </div>

            )}

          </div>

        )}


        {/* MODAL FOOTER */}

        <footer className="edit-modal-footer">

          <div
            className="edit-modal-status"
            role="status"
          >

            {saving ? (

              <>

                <LoaderCircle
                  size={17}
                  className="edit-modal-spinner"
                />

                <span>{progressMessage}</span>

              </>

            ) : pendingSave ? (

              <>

                <span className="edit-status-dot" />

                <span>Save incomplete</span>

              </>

            ) : hasChanges ? (

              <>

                <span className="edit-status-dot" />

                <span>Unsaved changes</span>

              </>

            ) : (

              <>

                <Check size={16} />

                <span>No unsaved changes</span>

              </>

            )}

          </div>


          <div className="edit-modal-actions">

            <button
              type="button"
              className="edit-modal-cancel"
              disabled={saving}
              onClick={
                pendingSave
                  ? handleKeepSavedChanges
                  : handleClose
              }
            >

              {pendingSave
                ? "Review saved outing"
                : "Cancel"}

            </button>


            <button
              type="submit"
              className="edit-modal-save"
              disabled={
                saving ||
                photosLoading ||
                Boolean(photosError) ||
                (!hasChanges && !pendingSave)
              }
            >

              {saving ? (

                <LoaderCircle
                  size={17}
                  className="edit-modal-spinner"
                />

              ) : pendingSave ? (

                <RefreshCw size={17} />

              ) : (

                <Check size={18} />

              )}


              {saving
                ? "Saving..."
                : pendingSave
                  ? "Retry save"
                  : "Save changes"}

            </button>

          </div>

        </footer>

      </form>

    </dialog>

  );

}

export default EditOutingModal;