import {
  MapPin,
  Check,
  X,
  Pencil,
  Trash2,
  MousePointerClick,
} from "lucide-react";

import "../../styles/location-toolbar.css";

function LocationToolbar({
  isSelecting,
  selectedLocation,
  confirmedLocation,
  onStart,
  onConfirm,
  onCancel,
  onRemove,
}) {

  return (
    <div
      className="location-toolbar-container"
      role="group"
      aria-label="Location selection controls"
    >

      {/* Default state */}
      {!isSelecting && !confirmedLocation && (

        <button
          type="button"
          className="location-drop-button"
          onClick={onStart}
        >

          <MapPin
            size={18}
            strokeWidth={1.8}
          />

          <span>Drop a pin</span>

        </button>

      )}

      {/* Location selection mode */}
      {isSelecting && (

        <div className="location-toolbar">

          <div className="location-toolbar-info">

            <div className="location-toolbar-icon">

              {selectedLocation ? (

                <MapPin
                  size={20}
                  strokeWidth={1.7}
                />

              ) : (

                <MousePointerClick
                  size={20}
                  strokeWidth={1.7}
                />

              )}

            </div>

            <div
              className="location-toolbar-text"
              aria-live="polite"
            >

              <strong>
                {selectedLocation
                  ? "Pin placed"
                  : "Choose a location"}
              </strong>

              <span>
                {selectedLocation
                  ? "Drag the pin to adjust"
                  : "Click anywhere on the map"}
              </span>

            </div>

          </div>

          <div className="location-toolbar-actions">

            <button
              type="button"
              className="location-cancel-button"
              onClick={onCancel}
            >

              <X size={16} strokeWidth={1.8} />

              <span>Cancel</span>

            </button>

            <button
              type="button"
              className="location-confirm-button"
              onClick={onConfirm}
              disabled={!selectedLocation}
            >

              <Check size={17} strokeWidth={2} />

              <span>Confirm location</span>

            </button>

          </div>

        </div>

      )}

      {/* Confirmed location state */}
      {!isSelecting && confirmedLocation && (

        <div className="location-toolbar">

          <div className="location-toolbar-info">

            <div className="location-toolbar-icon confirmed">

              <Check
                size={20}
                strokeWidth={2}
              />

            </div>

            <div className="location-toolbar-text">

              <strong>Location selected</strong>

              <span>Ready for your outing</span>

            </div>

          </div>

          <div className="location-toolbar-actions">

            <button
              type="button"
              className="location-change-button"
              onClick={onStart}
            >

              <Pencil size={15} strokeWidth={1.8} />

              <span>Change</span>

            </button>

            <button
              type="button"
              className="location-remove-button"
              onClick={onRemove}
              aria-label="Remove selected location"
              title="Remove location"
            >

              <Trash2 size={17} strokeWidth={1.7} />

            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default LocationToolbar;