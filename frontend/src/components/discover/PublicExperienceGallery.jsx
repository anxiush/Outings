import {
  useEffect,
  useState,
} from "react";

import {
  Images,
  Compass,
  ImageOff,
  LoaderCircle,
  Maximize2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import {
  getExperiencePhotos,
  getExperiencePhotoBlob,
} from "../../api/experiencePhotos";

import PhotoLightbox from "../journal/PhotoLightbox";

import "../../styles/public-experience-gallery.css";


// ========================================
// INDIVIDUAL GALLERY PHOTOGRAPH
// ========================================

function GalleryPhoto({
  photo,
  title,
  index,
  onOpen,
}) {

  const [image, setImage] = useState({
    status: "loading",
    url: "",
  });


  useEffect(() => {

    const controller = new AbortController();

    const { signal } = controller;

    let objectUrl = "";


    async function loadPhoto() {

      setImage({
        status: "loading",
        url: "",
      });


      try {

        const blob = await getExperiencePhotoBlob(
          photo.id,
          signal
        );


        if (signal.aborted) {
          return;
        }


        if (
          !(blob instanceof Blob) ||
          !blob.type.startsWith("image/")
        ) {

          throw new Error(
            "Invalid photograph response."
          );

        }


        objectUrl = URL.createObjectURL(blob);


        setImage({
          status: "ready",
          url: objectUrl,
        });

      } catch (error) {

        if (!signal.aborted) {

          setImage({
            status: "error",
            url: "",
          });

        }

      }

    }


    loadPhoto();


    return () => {

      controller.abort();

      if (objectUrl) {

        URL.revokeObjectURL(objectUrl);

      }

    };

  }, [photo.id]);


  // ======================================
  // LOADING STATE
  // ======================================

  if (image.status === "loading") {

    return (

      <div
        className="public-gallery-photo public-gallery-loading"
        role="status"
        aria-label="Loading photograph"
      >

        <LoaderCircle
          size={27}
          strokeWidth={1.4}
          className="public-story-spinner"
        />

      </div>

    );

  }


  // ======================================
  // ERROR STATE
  // ======================================

  if (image.status === "error") {

    return (

      <div className="public-gallery-photo public-gallery-photo-error">

        <ImageOff
          size={30}
          strokeWidth={1.3}
        />

        <span>Photograph unavailable</span>

      </div>

    );

  }


  // ======================================
  // SUCCESS STATE
  // ======================================

  return (

    <button
      type="button"
      className="public-gallery-photo"
      onClick={() => onOpen(index)}
      aria-label={`Open photograph ${index + 1} from ${title}`}
    >

      <img
        src={image.url}
        alt={`Photograph ${index + 1} from ${title}`}
        decoding="async"
        onError={() => {

          setImage({
            status: "error",
            url: "",
          });

        }}
      />


      <span className="public-gallery-expand">

        <Maximize2
          size={17}
          strokeWidth={1.6}
        />

      </span>

    </button>

  );

}


// ========================================
// PUBLIC EXPERIENCE GALLERY
// ========================================

function PublicExperienceGallery({
  experienceId,
  title,
}) {

  const [photos, setPhotos] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [revision, setRevision] = useState(0);

  const [lightboxIndex, setLightboxIndex] =
    useState(null);


  // ======================================
  // RETRIEVE PHOTOGRAPHS
  // ======================================

  useEffect(() => {

    const controller = new AbortController();

    const { signal } = controller;


    async function loadPhotos() {

      setLoading(true);

      setError("");

      setPhotos([]);

      setLightboxIndex(null);


      try {

        const data = await getExperiencePhotos(
          experienceId,
          signal
        );


        if (signal.aborted) {
          return;
        }


        if (!Array.isArray(data)) {

          throw new Error(
            "Unexpected photograph response."
          );

        }


        setPhotos(data);

      } catch (error) {

        if (!signal.aborted) {

          setError(
            "Unable to load photographs. Please try again."
          );

        }

      } finally {

        if (!signal.aborted) {

          setLoading(false);

        }

      }

    }


    loadPhotos();


    return () => {

      controller.abort();

    };

  }, [experienceId, revision]);


  // ======================================
  // LIGHTBOX CONTROLS
  // ======================================

  function openLightbox(index = 0) {

    if (
      index >= 0 &&
      index < photos.length
    ) {

      setLightboxIndex(index);

    }

  }


  function closeLightbox() {

    setLightboxIndex(null);

  }


  // ======================================
  // RETRY PHOTOGRAPH REQUEST
  // ======================================

  function retryPhotos() {

    setLoading(true);

    setError("");

    setRevision(
      (previous) => previous + 1
    );

  }


  // ======================================
  // GALLERY LAYOUT
  // ======================================

  const previewPhotos = photos.slice(0, 3);


  const layoutClass =

    photos.length === 1

      ? "is-single"

      : photos.length === 2

        ? "is-double"

        : "is-mosaic";


  return (

    <section
      className="public-experience-gallery"
      aria-label="Experience photographs"
    >

      {/* GALLERY LOADING STATE */}

      {loading ? (

        <div
          className="public-gallery-state"
          role="status"
        >

          <LoaderCircle
            size={35}
            strokeWidth={1.3}
            className="public-story-spinner"
          />

          <h3>Collecting memories.</h3>

          <p>Loading photographs from this outing.</p>

        </div>


      /* GALLERY ERROR STATE */

      ) : error ? (

        <div
          className="public-gallery-state"
          role="alert"
        >

          <AlertCircle
            size={38}
            strokeWidth={1.3}
          />

          <h3>Photographs unavailable.</h3>

          <p>{error}</p>

          <button
            type="button"
            className="public-gallery-action"
            onClick={retryPhotos}
          >

            <RefreshCw size={15} />

            Try again

          </button>

        </div>


      /* EMPTY GALLERY */

      ) : photos.length === 0 ? (

        <div className="public-gallery-state public-gallery-empty">

          <Compass
            size={58}
            strokeWidth={0.9}
          />

          <h3>A memory beyond photographs.</h3>

          <p>

            This explorer hasn't added photographs
            to their story.

          </p>

        </div>


      /* PHOTOGRAPH COLLECTION */

      ) : (

        <>

          <div className="public-gallery-heading">

            <span>

              Moments from the outing

            </span>

            <span>

              {photos.length}{" "}

              {photos.length === 1
                ? "photograph"
                : "photographs"}

            </span>

          </div>


          {/* GALLERY PREVIEW */}

          <div
            className={`public-gallery-grid ${layoutClass}`}
          >

            {previewPhotos.map((photo, index) => (

              <GalleryPhoto
                key={photo.id}
                photo={photo}
                title={title}
                index={index}
                onOpen={openLightbox}
              />

            ))}

          </div>


          {/* GALLERY FOOTER */}

          <div className="public-gallery-footer">

            <p>

              Memories captured along the way.

            </p>

            <button
              type="button"
              className="public-gallery-action"
              onClick={() => openLightbox(0)}
            >

              <Images
                size={17}
                strokeWidth={1.5}
              />

              {photos.length === 1

                ? "View photograph"

                : `View all ${photos.length} photographs`}

            </button>

          </div>


          {/* REUSABLE PHOTOGRAPH LIGHTBOX */}

          {lightboxIndex !== null && (

            <PhotoLightbox
              photos={photos}
              initialIndex={lightboxIndex}
              title={title}
              onClose={closeLightbox}
            />

          )}

        </>

      )}

    </section>

  );

}

export default PublicExperienceGallery;