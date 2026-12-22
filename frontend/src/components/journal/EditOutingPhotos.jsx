import { useEffect, useRef, useState } from "react";

import {
  ImagePlus,
  ImageOff,
  X,
  Undo2,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Info,
} from "lucide-react";

import {
  getExperiencePhotoBlob,
} from "../../api/experiencePhotos";

import "../../styles/edit-outing-photos.css";

const MAX_PHOTOS = 10;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];


// ========================================
// EXISTING PHOTOGRAPH PREVIEW
// ========================================

function ExistingPhotoPreview({ photo }) {

  const [image, setImage] = useState({
    status: "loading",
    url: "",
  });


  useEffect(() => {

    const controller = new AbortController();

    let objectUrl = "";


    async function loadImage() {

      try {

        const blob = await getExperiencePhotoBlob(
          photo.id,
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        if (
          !(blob instanceof Blob) ||
          !blob.type.startsWith("image/")
        ) {
          throw new Error("Invalid image response");
        }

        objectUrl = URL.createObjectURL(blob);

        setImage({
          status: "ready",
          url: objectUrl,
        });

      } catch {

        if (!controller.signal.aborted) {

          setImage({
            status: "error",
            url: "",
          });

        }

      }

    }

    loadImage();


    return () => {

      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }

    };

  }, [photo.id]);


  if (image.status === "loading") {

    return (

      <div className="edit-photo-placeholder">

        <LoaderCircle
          size={25}
          className="edit-photo-spinner"
        />

        <span>Loading photograph</span>

      </div>

    );

  }


  if (image.status === "error") {

    return (

      <div className="edit-photo-placeholder">

        <ImageOff size={26} strokeWidth={1.5} />

        <span>Photo unavailable</span>

      </div>

    );

  }


  return (

    <img
      src={image.url}
      alt="Saved outing photograph"
      draggable={false}
      onError={() =>
        setImage({
          status: "error",
          url: "",
        })
      }
    />

  );

}


// ========================================
// NEW PHOTOGRAPH PREVIEW
// ========================================

function NewPhotoPreview({ file }) {

  const [url, setUrl] = useState("");

  const [failed, setFailed] = useState(false);


  useEffect(() => {

    const objectUrl = URL.createObjectURL(file);

    setUrl(objectUrl);

    setFailed(false);


    return () => {

      URL.revokeObjectURL(objectUrl);

    };

  }, [file]);


  if (failed) {

    return (

      <div className="edit-photo-placeholder">

        <ImageOff size={26} strokeWidth={1.5} />

        <span>Preview unavailable</span>

      </div>

    );

  }


  if (!url) {

    return (

      <div className="edit-photo-placeholder">

        <LoaderCircle
          size={25}
          className="edit-photo-spinner"
        />

      </div>

    );

  }


  return (

    <img
      src={url}
      alt={file.name}
      draggable={false}
      onError={() => setFailed(true)}
    />

  );

}


// ========================================
// FILE IDENTIFICATION
// ========================================

function getFileKey(file) {

  return JSON.stringify([
    file.name,
    file.size,
    file.lastModified,
    file.type,
  ]);

}


// ========================================
// MAIN PHOTOGRAPH EDITOR
// ========================================

function EditOutingPhotos({

  photos = [],

  photosLoading = false,

  photosError = "",

  onRetryPhotos,

  removedPhotoIds = [],

  newPhotos = [],

  onToggleRemove,

  onAddPhotos,

  onRemoveNewPhoto,

  disabled = false,

}) {

  const fileInputRef = useRef(null);

  const [validationError, setValidationError] =
    useState("");


  const removedCount = photos.filter(
    (photo) => removedPhotoIds.includes(photo.id)
  ).length;


  const totalPhotos =
    photos.length -
    removedCount +
    newPhotos.length;


  const remainingSlots = Math.max(
    0,
    MAX_PHOTOS - totalPhotos
  );


  const controlsDisabled =
    disabled ||
    photosLoading ||
    Boolean(photosError);


  // ========================================
  // HANDLE NEW FILE SELECTION
  // ========================================

  function handleFileSelection(event) {

    const selectedFiles = Array.from(
      event.target.files || []
    );

    event.target.value = "";

    setValidationError("");


    if (
      controlsDisabled ||
      selectedFiles.length === 0
    ) {
      return;
    }


    const acceptedFiles = [];

    const errors = [];


    const existingKeys = new Set(
      newPhotos.map(getFileKey)
    );


    for (const file of selectedFiles) {

      if (!ALLOWED_TYPES.includes(file.type)) {

        errors.push(
          `${file.name}: unsupported file format.`
        );

        continue;

      }


      if (file.size === 0) {

        errors.push(
          `${file.name}: the file is empty.`
        );

        continue;

      }


      if (file.size > MAX_FILE_SIZE) {

        errors.push(
          `${file.name}: exceeds the 5 MB limit.`
        );

        continue;

      }


      const fileKey = getFileKey(file);


      if (existingKeys.has(fileKey)) {

        errors.push(
          `${file.name}: already selected.`
        );

        continue;

      }


      if (acceptedFiles.length >= remainingSlots) {

        errors.push(
          "An outing can contain a maximum of 10 photographs."
        );

        break;

      }


      acceptedFiles.push(file);

      existingKeys.add(fileKey);

    }


    if (acceptedFiles.length > 0) {

      onAddPhotos(acceptedFiles);

    }


    if (errors.length > 0) {

      setValidationError(
        [...new Set(errors)].join("\n")
      );

    }

  }


  // ========================================
  // REMOVE OR RESTORE SAVED PHOTO
  // ========================================

  function handleToggleRemove(photoId) {

    if (controlsDisabled) {
      return;
    }

    setValidationError("");


    const isRemoved =
      removedPhotoIds.includes(photoId);


    if (isRemoved && totalPhotos >= MAX_PHOTOS) {

      setValidationError(
        "Remove a newly selected photograph before restoring this photograph."
      );

      return;

    }


    onToggleRemove(photoId);

  }


  function handleRemoveNewPhoto(index) {

    if (controlsDisabled) {
      return;
    }

    setValidationError("");

    onRemoveNewPhoto(index);

  }


  return (

    <fieldset
      className="edit-section-fields"
      disabled={disabled}
    >

      {/* SECTION HEADING */}

      <div className="edit-photo-heading">

        <div className="edit-section-heading">

          <h3>Your photographs</h3>

          <p>
            Keep the moments you want to remember.
          </p>

        </div>


        {!photosLoading && !photosError && (

          <span className="edit-photo-count">

            {totalPhotos} / {MAX_PHOTOS}

          </span>

        )}

      </div>


      {/* PHOTO CAPACITY */}

      {!photosLoading && !photosError && (

        <div
          className="edit-photo-capacity"
          role="progressbar"
          aria-label="Photograph capacity"
          aria-valuemin={0}
          aria-valuemax={MAX_PHOTOS}
          aria-valuenow={totalPhotos}
        >

          <div
            className="edit-photo-capacity-fill"
            style={{
              width: `${
                Math.min(
                  100,
                  (totalPhotos / MAX_PHOTOS) * 100
                )
              }%`,
            }}
          />

        </div>

      )}


      {/* LOADING STATE */}

      {photosLoading && (

        <div className="edit-photo-state">

          <LoaderCircle
            size={27}
            className="edit-photo-spinner"
          />

          <p>Loading your photographs...</p>

        </div>

      )}


      {/* ERROR STATE */}

      {!photosLoading && photosError && (

        <div
          className="edit-photo-state"
          role="alert"
        >

          <ImageOff
            size={30}
            strokeWidth={1.5}
          />

          <strong>
            Unable to load photographs.
          </strong>

          <p>{photosError}</p>


          {onRetryPhotos && (

            <button
              type="button"
              className="edit-photo-retry"
              onClick={onRetryPhotos}
            >

              <RefreshCw size={15} />

              Try again

            </button>

          )}

        </div>

      )}


      {!photosLoading && !photosError && (

        <>

          {/* EXISTING PHOTOGRAPHS */}

          <div className="edit-photo-section">

            <div className="edit-photo-section-title">

              <h4>Existing photographs</h4>

              <span>
                {photos.length} saved
              </span>

            </div>


            {photos.length === 0 ? (

              <div className="edit-photo-empty">

                <ImageOff
                  size={24}
                  strokeWidth={1.4}
                />

                <p>
                  No photographs have been
                  added to this outing yet.
                </p>

              </div>

            ) : (

              <div className="edit-photo-grid">

                {photos.map((photo) => {

                  const isRemoved =
                    removedPhotoIds.includes(
                      photo.id
                    );


                  return (

                    <div
                      key={`existing-${photo.id}`}
                      className={
                        isRemoved
                          ? "edit-photo-card is-removed"
                          : "edit-photo-card"
                      }
                    >

                      <div className="edit-photo-image">

                        <ExistingPhotoPreview
                          photo={photo}
                        />


                        <button
                          type="button"
                          className={
                            isRemoved
                              ? "edit-photo-action edit-photo-action--undo"
                              : "edit-photo-action"
                          }
                          disabled={controlsDisabled}
                          onClick={() =>
                            handleToggleRemove(
                              photo.id
                            )
                          }
                          title={
                            isRemoved
                              ? "Undo removal"
                              : "Remove photograph"
                          }
                          aria-label={
                            isRemoved
                              ? "Undo photograph removal"
                              : "Remove saved photograph"
                          }
                        >

                          {isRemoved ? (

                            <Undo2 size={17} />

                          ) : (

                            <X size={17} />

                          )}

                        </button>

                      </div>


                      <div className="edit-photo-caption">

                        {isRemoved
                          ? "Pending removal"
                          : "Saved photograph"}

                      </div>

                    </div>

                  );

                })}

              </div>

            )}

          </div>


          {/* NEW PHOTOGRAPHS */}

          <div className="edit-photo-section">

            <div className="edit-photo-section-title">

              <h4>Add new photographs</h4>

              <span>
                {newPhotos.length} selected
              </span>

            </div>


            {newPhotos.length > 0 && (

              <div className="edit-photo-grid">

                {newPhotos.map((file, index) => (

                  <div
                    key={`new-${getFileKey(file)}`}
                    className="edit-photo-card is-new"
                  >

                    <div className="edit-photo-image">

                      <NewPhotoPreview file={file} />


                      <button
                        type="button"
                        className="edit-photo-action"
                        disabled={controlsDisabled}
                        aria-label={`Remove ${file.name}`}
                        title="Remove selected photograph"
                        onClick={() =>
                          handleRemoveNewPhoto(index)
                        }
                      >

                        <X size={17} />

                      </button>

                    </div>


                    <div className="edit-photo-caption">

                      <span title={file.name}>
                        Ready to upload
                      </span>

                    </div>

                  </div>

                ))}

              </div>

            )}


            {/* HIDDEN FILE INPUT */}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              disabled={
                controlsDisabled ||
                remainingSlots === 0
              }
              onChange={handleFileSelection}
            />


            {/* UPLOAD BUTTON */}

            <button
              type="button"
              className="edit-photo-upload"
              disabled={
                controlsDisabled ||
                remainingSlots === 0
              }
              onClick={() =>
                fileInputRef.current?.click()
              }
            >

              <div className="edit-photo-upload-icon">

                <ImagePlus
                  size={26}
                  strokeWidth={1.5}
                />

              </div>


              <strong>

                {remainingSlots === 0
                  ? "Photograph limit reached"
                  : "Choose photographs"}

              </strong>


              <span>

                JPEG, PNG or WebP · Up to 5 MB each

              </span>


              <small>

                {remainingSlots} more{" "}

                {remainingSlots === 1
                  ? "photograph"
                  : "photographs"}{" "}

                allowed

              </small>

            </button>

          </div>


          {/* VALIDATION ERROR */}

          {validationError && (

            <div
              className="edit-photo-validation"
              role="alert"
            >

              <AlertCircle
                size={19}
                strokeWidth={1.7}
              />

              <p>{validationError}</p>

            </div>

          )}


          {/* PENDING CHANGES */}

          {(removedCount > 0 ||
            newPhotos.length > 0) && (

            <div className="edit-photo-summary">

              <h4>Pending changes</h4>


              <div>

                <span>Photographs to remove</span>

                <strong className="edit-photo-remove-count">

                  {removedCount}

                </strong>

              </div>


              <div>

                <span>Photographs to upload</span>

                <strong>

                  {newPhotos.length}

                </strong>

              </div>


              <div className="edit-photo-summary-total">

                <span>Final photograph count</span>

                <strong>{totalPhotos}</strong>

              </div>

            </div>

          )}


          {/* INFORMATION */}

          <div className="edit-location-instructions">

            <Info
              size={18}
              strokeWidth={1.5}
            />

            <p>

              Photograph additions and removals
              will only be applied when you save
              your outing. You can undo pending
              removals before saving.

            </p>

          </div>

        </>

      )}

    </fieldset>

  );

}

export default EditOutingPhotos;