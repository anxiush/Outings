import { Link } from "react-router-dom";

import {
  Bookmark,
  MapPin,
  Compass,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";

import { useWishlist } from "../hooks/useWishlist";

import BookmarkButton from "../components/common/BookmarkButton";

import "../styles/wishlist.css";


// ========================================
// WISHLIST PAGE
// ========================================

function WishlistPage() {

  const {
    wishlist,
    loading,
    error,
    refreshWishlist,
  } = useWishlist();


  return (

    <section className="wishlist-page">

      {/* PAGE HEADER */}

      <header className="wishlist-header">

        <span className="wishlist-eyebrow">
          Your next adventure
        </span>

        <h1>Wishlist.</h1>

        <p>
          Places you'd love to explore someday.
        </p>

      </header>


      {/* ERROR MESSAGE */}

      {error && (

        <div
          className="wishlist-error"
          role="alert"
        >

          <AlertCircle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={refreshWishlist}
            disabled={loading}
          >

            <RefreshCw size={15} />

            Retry

          </button>

        </div>

      )}


      {/* LOADING STATE */}

      {loading ? (

        <div
          className="wishlist-state"
          role="status"
        >

          <LoaderCircle
            size={30}
            className="wishlist-spinner"
          />

          <p>Loading your saved places...</p>

        </div>


      /* EMPTY STATE */

      ) : wishlist.length === 0 ? (

        !error && (

          <div className="wishlist-state">

            <Bookmark
              size={44}
              strokeWidth={1.2}
            />

            <h2>Somewhere new awaits.</h2>

            <p>
              Save places from Discover and
              come back to them whenever
              you're ready for your next adventure.
            </p>

            <Link
              to="/app/discover"
              className="wishlist-discover-link"
            >

              <Compass size={17} />

              Explore Discover

              <ArrowUpRight size={16} />

            </Link>

          </div>

        )


      /* SAVED PLACES */

      ) : (

        <div className="wishlist-content">

          <div
            className="wishlist-count"
            role="status"
          >

            {wishlist.length}{" "}

            {wishlist.length === 1
              ? "saved place"
              : "saved places"}

          </div>


          <div className="wishlist-list">

            {wishlist.map((item) => {

              const place =
                item.place_details || {};

              return (

                <article
                  key={item.id}
                  className="wishlist-item"
                >

                  <div className="wishlist-item-icon">

                    <MapPin
                      size={26}
                      strokeWidth={1.4}
                    />

                  </div>


                  <div className="wishlist-item-content">

                    <span className="wishlist-category">

                      {place.category_name ||
                        "Destination"}

                    </span>

                    <h2>

                      {place.name || "Saved place"}

                    </h2>

                    <p>

                      {place.city ||
                        place.address ||
                        "Location unavailable"}

                    </p>

                  </div>


                  <BookmarkButton
                    placeId={item.place}
                  />

                </article>

              );

            })}

          </div>

        </div>

      )}

    </section>

  );

}

export default WishlistPage;