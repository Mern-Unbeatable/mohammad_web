/** Map API surplus listings onto SurplusCard / detail UI props (admin). */
import {
  formatListedAt,
  formatSurplusPrice,
  kindFromApi,
  pricingFromApi,
  statusFromApi,
  SURPLUS_KIND_OPTIONS,
  SURPLUS_PRICING_OPTIONS,
  kindToApi,
  pricingToApi,
} from "@/features/dash/user/surplus/surplusMappers";

export {
  SURPLUS_KIND_OPTIONS,
  SURPLUS_PRICING_OPTIONS,
  kindToApi,
  pricingToApi,
  formatListedAt,
  formatSurplusPrice,
};

export function toSurplusCardModel(listing) {
  if (!listing) return null;

  const owner = listing.owner || listing.seller || {};
  const name =
    owner.name ||
    [owner.firstName, owner.lastName].filter(Boolean).join(" ") ||
    "Laboratory";
  const initials =
    owner.initials ||
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") ||
    "L";

  const image = listing.image || listing.imageUrl || "";

  return {
    ...listing,
    kind: kindFromApi(listing.kind),
    kindApi: listing.kind,
    pricingType: pricingFromApi(listing.pricingType),
    pricingTypeApi: listing.pricingType,
    price: listing.price == null ? null : Number(listing.price),
    priceLabel: formatSurplusPrice(listing),
    quantity: listing.quantity ?? "—",
    expiresAt: listing.expiresAt || null,
    daysUntilExpiry: listing.daysUntilExpiry ?? null,
    expiryLabel: listing.expiryLabel || null,
    isExpiringSoon: Boolean(listing.isExpiringSoon),
    statusLabel: statusFromApi(listing.status),
    image,
    imageUrl: listing.imageUrl || image || null,
    listedAt: formatListedAt(listing.listedAt || listing.createdAt),
    owner: {
      id: owner.id,
      name,
      initials,
      title: owner.title || "Member",
      company: owner.company || "—",
      location: owner.location || owner.country || null,
      email: owner.email || null,
      phone: owner.phone || null,
      avatar: owner.avatar || null,
      avatarClass: "bg-[#E8F3FB] text-primary",
    },
    seller: {
      id: owner.id,
      name,
      initials,
      title: owner.title || "Member",
      company: owner.company || "—",
      location: owner.location || owner.country || null,
      email: owner.email || null,
      phone: owner.phone || null,
      avatar: owner.avatar || null,
      avatarClass: "bg-[#E8F3FB] text-primary",
    },
  };
}
