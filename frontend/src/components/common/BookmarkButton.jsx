import {
  Bookmark,
  BookmarkCheck,
} from "lucide-react";

import {
  useWishlist,
} from "../../hooks/useWishlist";

import "../../styles/bookmark.css";


function BookmarkButton({ placeId }) {

  const {
    isSaved,
    toggleWishlist,
    loading,
    busy,
  } = useWishlist();


  const saved = isSaved(placeId);

  const label = saved
    ? "Remove from wishlist"
    : "Save to wishlist";


  return (

    <button
      type="button"
      className={`bookmark-button ${
        saved ? "is-saved" : ""
      }`}
      disabled={loading || busy || !placeId}
      aria-label={label}
      aria-pressed={saved}
      title={label}
      onClick={() => toggleWishlist(placeId)}
    >

      {saved ? (

        <BookmarkCheck
          size={20}
          strokeWidth={1.7}
        />

      ) : (

        <Bookmark
          size={20}
          strokeWidth={1.7}
        />

      )}

    </button>

  );

}

export default BookmarkButton;