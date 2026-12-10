import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import PanelBackButton from "@/components/layout/PanelBackButton";
import PanelPage from "@/components/layout/PanelPage";
import { SurplusDetailSkeleton } from "@/components/loader";
import Avatar from "@/components/ui/Avatar";
import Card from "@/components/ui/Card";
import {
  fetchListingDetails,
  removeListing,
  clearSelectedListing,
  toSurplusCardModel,
} from "@/features/dash/admin/surplus";
import { StartConversationModal, useStartConversation } from "@/modules/messages";
import { CHAT_BASE_PATHS } from "@/features/messages/chatPaths";

const AdminSurplusDetailView = () => {
  const { listingId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const startConversation = useStartConversation(CHAT_BASE_PATHS.ADMIN);
  const { selectedListing, selectedListingLoading, deleting } = useSelector(
    (state) => state.adminSurplus,
  );
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    dispatch(clearSelectedListing());
    if (listingId) dispatch(fetchListingDetails(listingId));
    return () => dispatch(clearSelectedListing());
  }, [dispatch, listingId]);

  const listing = selectedListing ? toSurplusCardModel(selectedListing) : null;
  const owner = listing?.owner;

  if (selectedListingLoading && !listing) {
    return (
      <PanelPage>
        <SurplusDetailSkeleton />
      </PanelPage>
    );
  }

  if (!listing) {
    return (
      <PanelPage>
        <PanelBackButton to="/admin/surplus" />
        <p className="mt-4 text-[14px] text-[#64748B]">Listing not found.</p>
      </PanelPage>
    );
  }

  const handleRemove = async () => {
    const result = await dispatch(removeListing(listing.id));
    if (removeListing.fulfilled.match(result)) {
      toast.success("Listing removed");
      navigate("/admin/surplus");
      return;
    }
    toast.error(result.payload || "Failed to remove listing");
  };

  return (
    <PanelPage>
      <PanelBackButton to="/admin/surplus" />
      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden">
          <div className="space-y-2 p-5">
            {listing.supplierReference ? (
              <p className="font-mono text-[12px] text-[#64748B]">
                Ref: {listing.supplierReference}
              </p>
            ) : null}
            <h1 className="text-[22px] font-bold text-deep-blue">{listing.title}</h1>
            <p className="text-[13px] text-[#64748B]">
              {listing.kind} · Qty {listing.quantity} · {listing.statusLabel}
            </p>
            <p className="text-[18px] font-bold text-green-primary">{listing.priceLabel}</p>
            {listing.expiryLabel ? (
              <p className="text-[13px] text-amber-700">{listing.expiryLabel}</p>
            ) : null}
            {listing.description ? (
              <p className="whitespace-pre-wrap text-[14px] text-[#475467]">{listing.description}</p>
            ) : null}
          </div>
        </Card>

        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#98A2B3]">
              User info
            </p>
            <Card className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <Avatar
                  src={owner?.avatar}
                  alt={owner?.name}
                  initials={owner?.initials}
                  size="md"
                  className={owner?.avatarClass}
                />
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-deep-blue">
                    {owner?.name || "Unknown"}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-snug text-[#64748B]">
                    {[owner?.title, owner?.company].filter(Boolean).join(" · ") || "Member"}
                  </p>
                </div>
              </div>

              <ul className="space-y-2 border-t border-[#EEF2F6] pt-3 text-[12px] text-[#475467]">
                {owner?.company ? (
                  <li className="flex items-start gap-2">
                    <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A2B3]" />
                    <span>{owner.company}</span>
                  </li>
                ) : null}
                {owner?.location ? (
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A2B3]" />
                    <span>{owner.location}</span>
                  </li>
                ) : null}
                {owner?.email ? (
                  <li className="flex items-start gap-2">
                    <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A2B3]" />
                    <a href={`mailto:${owner.email}`} className="break-all hover:text-primary">
                      {owner.email}
                    </a>
                  </li>
                ) : null}
                {owner?.phone ? (
                  <li className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A2B3]" />
                    <a href={`tel:${owner.phone}`} className="hover:text-primary">
                      {owner.phone}
                    </a>
                  </li>
                ) : null}
              </ul>

              {owner?.id ? (
                <Link
                  to={`/admin/users/${owner.id}`}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-secondary px-4 py-2.5 text-[13px] font-semibold text-primary hover:bg-[#E3EEF8]"
                >
                  View user profile
                </Link>
              ) : null}
            </Card>
          </div>

          <Card className="space-y-2 p-5">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="w-full rounded-md bg-primary px-3 py-2 text-[13px] font-semibold text-white hover:bg-[#066BB0]"
            >
              Contact owner
            </button>
            <button
              type="button"
              onClick={handleRemove}
              disabled={deleting}
              className="w-full rounded-md border border-red-200 px-3 py-2 text-[13px] font-semibold text-red-600 disabled:opacity-50"
            >
              {deleting ? "Removing…" : "Remove listing"}
            </button>
          </Card>
        </aside>
      </div>

      <StartConversationModal
        open={contactOpen}
        title="Contact owner"
        description={`Message ${owner?.name || "the owner"} about this listing.`}
        placeholder="Hello, regarding this surplus listing…"
        recipient={owner}
        listing={selectedListing}
        onClose={() => setContactOpen(false)}
        onSend={(message) =>
          startConversation({
            recipientId: owner?.id,
            message,
            surplusListingId: listing.id,
          })
        }
      />
    </PanelPage>
  );
};

export default AdminSurplusDetailView;
