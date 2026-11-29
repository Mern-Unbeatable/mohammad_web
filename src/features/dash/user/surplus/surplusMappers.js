/** Map API surplus listings onto SurplusCard / detail UI props. */
import { formatDate } from "@/shared/utils/dates/date";

export const SURPLUS_KIND_OPTIONS = ["All", "Offering", "Looking For"];
export const SURPLUS_PRICING_OPTIONS = ["All", "Free", "Paid"];

const KIND_TO_API = {
  All: undefined,
  Offering: "OFFERING",
  "Looking For": "LOOKING_FOR",
};

const KIND_LABEL = {
  OFFERING: "Offering",
  LOOKING_FOR: "Looking For",
};

const PRICING_TO_API = {
  All: undefined,
  Free: "FREE",
  Paid: "PAID",
};

const PRICING_LABEL = {
  FREE: "Free",
  PAID: "Paid",
};

const STATUS_LABEL = {
  ACTIVE: "Active",
  EXPIRED: "Expired",
  FULFILLED: "Fulfilled",
  REMOVED: "Removed",
};

export const kindToApi = (label) => KIND_TO_API[label];
export const kindFromApi = (apiKey) => KIND_LABEL[apiKey] || "Offering";
export const pricingToApi = (label) => PRICING_TO_API[label];
export const pricingFromApi = (apiKey) => PRICING_LABEL[apiKey] || "Free";
export const statusFromApi = (apiKey) => STATUS_LABEL[apiKey] || apiKey || "Active";

export function formatListedAt(dateValue) {
  return formatDate(dateValue, { format: "monthYear" });
}

export function formatSurplusPrice(listing) {
  if (!listing) return "Free";
  if (listing.pricingType === "FREE" || listing.price == null || listing.price === "") {
    return "Free";
  }
  const price = Number(listing.price);
  if (!Number.isFinite(price)) return "Free";
  return new Intl.NumberFormat("en-BE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(price);
}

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
    id: listing.id,
    title: listing.title || "",
    description: listing.description || "",
    quantity: listing.quantity ?? "—",
    kind: KIND_LABEL[listing.kind] || listing.kind,
    kindApi: listing.kind,
    pricingType: PRICING_LABEL[listing.pricingType] || listing.pricingType,
    pricingTypeApi: listing.pricingType,
    price: listing.price == null ? null : Number(listing.price),
    priceLabel: formatSurplusPrice(listing),
    expiresAt: listing.expiresAt || null,
    daysUntilExpiry: listing.daysUntilExpiry ?? null,
    expiryLabel: listing.expiryLabel || null,
    isExpiringSoon: Boolean(listing.isExpiringSoon),
    status: listing.status || "ACTIVE",
    statusLabel: statusFromApi(listing.status),
    image,
    imageUrl: listing.imageUrl || image || null,
    listedAt: formatListedAt(listing.listedAt || listing.createdAt),
    isSaved: Boolean(listing.isSaved ?? listing.saved),
    ownerId: listing.ownerId || owner.id || null,
    owner: {
      id: owner.id,
      name,
      initials,
      title: owner.title || "Member",
      company: owner.company || "—",
      avatar: owner.avatar || null,
      email: owner.email || null,
      phone: owner.phone || null,
      contactVisible: owner.contactVisible,
      avatarClass: "bg-[#E8F3FB] text-primary",
    },
    /** Alias so shared seller contact helpers can reuse owner fields. */
    seller: {
      id: owner.id,
      name,
      initials,
      title: owner.title || "Member",
      company: owner.company || "—",
      avatar: owner.avatar || null,
      email: owner.email || null,
      phone: owner.phone || null,
      avatarClass: "bg-[#E8F3FB] text-primary",
    },
    raw: listing,
  };
}

export function toSurplusDetailModel(listing) {
  return toSurplusCardModel(listing);
}
