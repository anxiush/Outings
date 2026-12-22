import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  WishlistContext,
} from "../hooks/useWishlist";

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../api/wishlist";


// ========================================
// WISHLIST PROVIDER
// ========================================

function WishlistProvider({ children }) {

  const [wishlist, setWishlist] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);

  const busyRef = useRef(false);

  const controllerRef = useRef(null);


  // ======================================
  // LOAD WISHLIST
  // ======================================

  async function refreshWishlist(signal) {

    setLoading(true);
    setError("");

    try {

      const data = await getWishlist(signal);

      if (!signal?.aborted) {
        setWishlist(data);
      }

    } catch (error) {

      if (!signal?.aborted) {
        setError("Unable to load your wishlist.");
      }

    } finally {

      if (!signal?.aborted) {
        setLoading(false);
      }

    }

  }


  useEffect(() => {

    const controller = new AbortController();

    controllerRef.current = controller;

    refreshWishlist(controller.signal);

    return () => controller.abort();

  }, []);


  // ======================================
  // CHECK IF PLACE IS SAVED
  // ======================================

  function isSaved(placeId) {

    return wishlist.some(
      (item) => String(item.place) === String(placeId)
    );

  }


  // ======================================
  // SAVE OR REMOVE A PLACE
  // ======================================

  async function toggleWishlist(placeId) {

    if (
      !placeId ||
      loading ||
      busyRef.current
    ) {
      return;
    }

    const signal = controllerRef.current?.signal;

    if (!signal || signal.aborted) {
      return;
    }

    busyRef.current = true;

    setBusy(true);
    setError("");

    try {

      const existingItem = wishlist.find(
        (item) => String(item.place) === String(placeId)
      );


      if (existingItem) {

        await removeFromWishlist(
          existingItem.id,
          signal
        );

        if (!signal.aborted) {

          setWishlist((previous) =>
            previous.filter(
              (item) => item.id !== existingItem.id
            )
          );

        }

      } else {

        const newItem = await addToWishlist(
          placeId,
          signal
        );

        if (!signal.aborted) {

          setWishlist((previous) => [
            newItem,
            ...previous,
          ]);

        }

      }

    } catch (error) {

      if (!signal.aborted) {

        // Synchronize with the backend after a failed request.
        await refreshWishlist(signal);

        if (!signal.aborted) {
          setError("Unable to update your wishlist. Please try again.");
        }

      }

    } finally {

      busyRef.current = false;

      if (!signal.aborted) {
        setBusy(false);
      }

    }

  }


  // ======================================
  // PROVIDER VALUES
  // ======================================

  return (

    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        error,
        busy,
        isSaved,
        toggleWishlist,
        refreshWishlist: () =>
          refreshWishlist(controllerRef.current?.signal),
      }}
    >

      {children}

    </WishlistContext.Provider>

  );

}

export default WishlistProvider;