import { useEffect, useRef, useState } from "react";

import {
  X,
  Trash2,
  MapPin,
  Star,
  AlertTriangle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { deleteExperience } from "../../api/experiences";

import "../../styles/delete-outing-modal.css";


// Extract API error messages
function getErrorMessage(error) {

  const status = error.response?.status;

  const data = error.response?.data;

  if (status === 404) {
    return "This outing could not be found. It may already have been deleted.";
  }

  if (status === 403) {
    return "You do not have permission to delete this outing.";
  }

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  return "Unable to delete your outing. Please try again.";

}


// Main confirmation modal
function DeleteOutingModal({
  experience,
  onClose,
  onDeleted,
}) {

  const dialogRef = useRef(null);

  const controllerRef = useRef(null);

  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");

  const place = experience.place_details || {};

  const title =
    experience.title ||
    place.name ||
    "Untitled outing";

  const location = [
    place.name,
    place.city,
  ]
    .filter(Boolean)
    .filter(
      (value, index, values) =>
        values.indexOf(value) === index
    )
    .join(", ");


  // Open modal and restore keyboard focus
  useEffect(() => {

    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousFocus = document.activeElement;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {

      controllerRef.current?.abort();

      if (dialog.open) {
        dialog.close();
      }

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }

    };

  }, []);


  // Prevent closing during deletion
  function handleClose() {

    if (controllerRef.current) return;

    onClose();

  }


  // Delete the selected outing
  async function handleDelete() {

    if (controllerRef.current) return;

    const controller = new AbortController();

    controllerRef.current = controller;

    setDeleting(true);

    setError("");

    try {

      await deleteExperience(
        experience.id,
        controller.signal
      );

    } catch (requestError) {

      if (!controller.signal.aborted) {

        setError(
          getErrorMessage(requestError)
        );

      }

      return;

    } finally {

      controllerRef.current = null;

      if (!controller.signal.aborted) {
        setDeleting(false);
      }

    }

    if (!controller.signal.aborted) {

      onDeleted(experience.id);

    }

  }


  return (
    <dialog
      ref={dialogRef}
      className="delete-outing-modal"
      aria-labelledby="delete-outing-heading"
      aria-describedby="delete-outing-description"
      aria-busy={deleting}
      onCancel={(event) => {

        event.preventDefault();

        handleClose();

      }}
    >

      <div className="delete-outing-content">

        {/* Header */}

        <header className="delete-outing-header">

          <div className="delete-outing-icon">

            <Trash2
              size={27}
              strokeWidth={1.6}
            />

          </div>

          <button
            type="button"
            className="delete-outing-close"
            aria-label="Close confirmation"
            onClick={handleClose}
            disabled={deleting}
          >

            <X
              size={21}
              strokeWidth={1.6}
            />

          </button>

        </header>


        {/* Heading and description */}

        <div className="delete-outing-intro">

          <span className="delete-outing-eyebrow">
            Permanent action
          </span>

          <h2 id="delete-outing-heading">
            Delete this memory?
          </h2>

          <p id="delete-outing-description">
            Are you sure you want to remove this
            outing from your personal journal?
          </p>

        </div>


        {/* Selected outing information */}

        <div className="delete-outing-preview">

          <h3>{title}</h3>

          {location && (

            <div className="delete-outing-location">

              <MapPin
                size={15}
                strokeWidth={1.6}
              />

              <span>{location}</span>

            </div>

          )}

          <div className="delete-outing-rating">

            <Star
              size={16}
              fill="currentColor"
              strokeWidth={1.5}
            />

            <strong>
              {Number(experience.rating).toFixed(1)}
            </strong>

            <span>/ 5</span>

          </div>

        </div>


        {/* Permanent deletion warning */}

        <div className="delete-outing-warning">

          <AlertTriangle
            size={20}
            strokeWidth={1.6}
          />

          <p>
            Your review, rating and associated
            photographs will be permanently deleted.

            <strong>
              This action cannot be undone.
            </strong>
          </p>

        </div>


        {/* API error */}

        {error && (

          <div
            className="delete-outing-error"
            role="alert"
          >

            <AlertCircle
              size={19}
              strokeWidth={1.6}
            />

            <span>{error}</span>

          </div>

        )}


        {/* Footer actions */}

        <footer className="delete-outing-footer">

          <button
            type="button"
            className="delete-outing-cancel"
            onClick={handleClose}
            disabled={deleting}
            autoFocus
          >
            Keep outing
          </button>

          <button
            type="button"
            className="delete-outing-confirm"
            onClick={handleDelete}
            disabled={deleting}
          >

            {deleting ? (

              <>

                <LoaderCircle
                  size={17}
                  className="delete-outing-spinner"
                />

                Deleting...

              </>

            ) : (

              <>

                <Trash2
                  size={16}
                  strokeWidth={1.7}
                />

                Delete permanently

              </>

            )}

          </button>

        </footer>

      </div>

    </dialog>
  );

}

export default DeleteOutingModal;