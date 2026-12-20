import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Megaphone } from "lucide-react";
import Card from "@/components/ui/Card";
import ExpandableText from "@/components/common/ExpandableText/ExpandableText";
import { formatAdFee } from "@/features/dash/supplier/advertisements/adsMappers";
import { useLocale, useT } from "@/i18n";
import "./FeedSponsoredPost.css";

/**
 * FeedSponsoredPost: Displays remaining feed advertisements as sponsored posts.
 * 
 * Similar to FeedAdvertisementCard but styled as a regular post to blend into the feed.
 * Used for ads that don't fit in the sidebar (4th ad and beyond).
 * 
 * Features:
 * - Sponsored post layout (looks like organic feed post)
 * - Responsive design
 * - Impression tracking
 * - Click tracking
 */
const FeedSponsoredPost = memo(({
  ad,
  onTrackImpression,
  onTrackClick,
}) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const cardRef = useRef(null);
  const impressionTrackedRef = useRef(false);
  const [redirecting, setRedirecting] = useState(false);

  // Track impression when ad becomes visible in viewport
  useEffect(() => {
    if (!cardRef.current || impressionTrackedRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !impressionTrackedRef.current) {
          impressionTrackedRef.current = true;
          onTrackImpression?.(ad.id);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [ad.id, onTrackImpression]);

  const handleCTAClick = useCallback(async () => {
    if (redirecting) return;
    setRedirecting(true);
    try {
      const result = await onTrackClick?.(ad.id);
      const redirectUrl = result || `/contacts/${ad.supplier.id}`;
      window.location.assign(redirectUrl);
    } finally {
      setRedirecting(false);
    }
  }, [ad.id, ad.supplier.id, onTrackClick, redirecting]);

  const getCTAText = () => {
    switch (ad.category) {
      case "PRODUCT":
        return t("dash.ads.viewProduct");
      case "SERVICE":
        return t("dash.ads.viewService");
      case "PROMO":
        return t("dash.ads.viewOffer");
      case "WEBINAR":
        return t("dash.ads.register");
      default:
        return t("dash.ads.learnMore");
    }
  };

  const getSupplierName = () => {
    const { firstName, lastName, company } = ad.supplier;
    if (company) return company;
    const name = [firstName, lastName].filter(Boolean).join(" ");
    return name || t("dash.ads.supplier");
  };

  return (
    <Card className="feed-sponsored-post" ref={cardRef}>
      {/* Header with Sponsored badge */}
      <div className="feed-sponsored-post-header">
        <div className="feed-sponsored-post-supplier">
          {ad.supplier.avatarUrl ? (
            <img
              src={ad.supplier.avatarUrl}
              alt={getSupplierName()}
              className="feed-sponsored-post-avatar"
            />
          ) : (
            <div className="feed-sponsored-post-avatar-initials">
              {ad.supplier.initials || "S"}
            </div>
          )}
          <div className="feed-sponsored-post-supplier-info">
            <p className="feed-sponsored-post-supplier-name">{getSupplierName()}</p>
            <p className="feed-sponsored-post-category">
              {ad.category === "PRODUCT" && t("dash.ads.product")}
              {ad.category === "SERVICE" && t("dash.ads.service")}
              {ad.category === "PROMO" && t("dash.ads.promotion")}
              {ad.category === "WEBINAR" && t("dash.ads.webinar")}
            </p>
          </div>
        </div>
        <div className="feed-sponsored-badge" aria-label={t("dash.ads.sponsored")}>
          <Megaphone size={12} strokeWidth={2.25} aria-hidden="true" />
          <span>{t("dash.ads.sponsored")}</span>
        </div>
      </div>

      {/* Media */}
      {ad.imageUrl || ad.videoUrl ? (
        <div className="feed-sponsored-post-media">
          {ad.videoUrl ? (
            <video
              src={ad.videoUrl}
              className="feed-sponsored-post-media-content"
              controls
              loading="lazy"
            />
          ) : (
            <img
              src={ad.imageUrl}
              alt={ad.title}
              className="feed-sponsored-post-media-content"
              loading="lazy"
            />
          )}
        </div>
      ) : null}

      {/* Content */}
      <div className="feed-sponsored-post-content">
        <h3 className="feed-sponsored-post-title">{ad.title}</h3>
        {ad.description ? (
          <ExpandableText
            text={ad.description}
            lines={3}
            className="feed-sponsored-post-description"
          />
        ) : null}

        {/* Metadata */}
        {(ad.price || ad.location || ad.eventDate) && (
          <div className="feed-sponsored-post-metadata">
            {ad.price != null && Number(ad.price) > 0 && (
              <span className="feed-sponsored-post-metadata-item feed-sponsored-post-price">
                {formatAdFee(ad.price)}
              </span>
            )}
            {ad.location && (
              <span className="feed-sponsored-post-metadata-item">
                📍 {ad.location}
              </span>
            )}
            {ad.eventDate && (
              <span className="feed-sponsored-post-metadata-item">
                📅 {new Date(ad.eventDate).toLocaleDateString(dateLocale)}
              </span>
            )}
          </div>
        )}

        {/* CTA Button */}
        <button
          className="feed-sponsored-post-cta-button"
          onClick={handleCTAClick}
          disabled={redirecting}
          aria-label={`${getCTAText()} - ${ad.title}`}
        >
          {getCTAText()}
        </button>
      </div>
    </Card>
  );
});

FeedSponsoredPost.displayName = "FeedSponsoredPost";

export default FeedSponsoredPost;
