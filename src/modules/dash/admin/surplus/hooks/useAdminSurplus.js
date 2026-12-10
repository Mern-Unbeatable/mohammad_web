import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  fetchListingsList,
  removeListing,
  toSurplusCardModel,
} from "@/features/dash/admin/surplus";

export const useAdminSurplus = () => {
  const dispatch = useDispatch();
  const { listings, listingsMeta, listingsLoading, deleting, error } = useSelector(
    (state) => state.adminSurplus,
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    dispatch(
      fetchListingsList({
        page,
        pageSize: 12,
        search: search || undefined,
        status: status || undefined,
      }),
    );
  }, [dispatch, page, search, status]);

  const items = useMemo(
    () => (listings || []).map(toSurplusCardModel).filter(Boolean),
    [listings],
  );

  const requestDelete = (listingId) => {
    if (deleting) return;
    const listing = items.find((item) => item.id === listingId);
    if (listing) setPendingDelete(listing);
  };

  const cancelDelete = () => {
    if (!deleting) setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete?.id || deleting) return;
    const result = await dispatch(removeListing(pendingDelete.id));
    if (removeListing.fulfilled.match(result)) {
      toast.success("Listing removed");
      setPendingDelete(null);
      return;
    }
    toast.error(result.payload || "Failed to remove listing");
  };

  return {
    items,
    loading: listingsLoading && !items.length,
    error,
    search,
    setSearch,
    status,
    setStatus: (next) => {
      setStatus(next);
      setPage(1);
    },
    page: listingsMeta?.page || page,
    totalPages: listingsMeta?.totalPages || 1,
    changePage: setPage,
    deleting,
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
};
