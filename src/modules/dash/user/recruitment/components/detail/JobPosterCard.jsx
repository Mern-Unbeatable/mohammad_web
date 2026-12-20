import { Link } from "react-router";
import { MapPin } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { useT } from "@/i18n";

/**
 * "Posted by" card for the member who created a job (also used for General posts
 * and marketplace sellers). Pass `profileHref={null}` to show the card without links.
 */
const JobPosterCard = ({
  owner,
  isSelf = false,
  profilePath,
  profileHref: hrefOverride,
  title,
  labels,
}) => {
  const t = useT();
  if (!owner?.id) return null;

  const text = {
    member: t("dash.common.member"),
    you: t("dash.recruitment.youParen"),
    viewProfile: t("dash.recruitment.viewProfile"),
    viewProfileOf: (name) => t("dash.recruitment.viewProfileOf", { name }),
    ...labels,
  };
  const heading = title ?? t("dash.recruitment.postedBy");
  const name =
    owner.name ||
    [owner.firstName, owner.lastName].filter(Boolean).join(" ") ||
    text.member;
  const ownerTitle = owner.title === "Member" ? text.member : owner.title;
  const headline = [ownerTitle, owner.company].filter(Boolean).join(" · ");
  const location = owner.location || owner.country;
  const profileHref =
    hrefOverride !== undefined
      ? hrefOverride
      : profilePath
        ? profilePath(owner.id)
        : isSelf
          ? "/profile"
          : `/contacts/${owner.id}`;

  const avatar = <Avatar src={owner.avatar} alt={name} size="md" />;
  const nameContent = (
    <>
      {name}
      {isSelf ? (
        <span className="ml-1.5 text-[12px] font-medium text-[#98A2B3]">{text.you}</span>
      ) : null}
    </>
  );

  return (
    <section className="rounded-xl border border-[#E4E7EC] bg-white p-4">
      <h2 className="text-[18px] font-bold text-deep-blue">{heading}</h2>

      <div className="mt-3 flex items-start gap-3">
        {profileHref ? (
          <Link to={profileHref} aria-label={text.viewProfileOf(name)}>
            {avatar}
          </Link>
        ) : (
          avatar
        )}
        <div className="min-w-0 flex-1">
          {profileHref ? (
            <Link
              to={profileHref}
              className="block truncate text-[15px] font-semibold text-deep-blue hover:text-primary hover:underline"
            >
              {nameContent}
            </Link>
          ) : (
            <p className="truncate text-[15px] font-semibold text-deep-blue">{nameContent}</p>
          )}
          {headline ? (
            <p className="mt-0.5 text-[13px] text-[#64748B] [overflow-wrap:anywhere]">
              {headline}
            </p>
          ) : null}
          {location ? (
            <p className="mt-1 flex items-center gap-1 text-[12px] text-[#98A2B3]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-pink-light" />
              <span className="truncate">{location}</span>
            </p>
          ) : null}
        </div>
      </div>

      {profileHref ? (
        <Link
          to={profileHref}
          className="mt-4 flex w-full items-center justify-center rounded-lg border border-primary/30 bg-[#E8F3FB] px-4 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-[#D3E8F7]"
        >
          {text.viewProfile}
        </Link>
      ) : null}
    </section>
  );
};

export default JobPosterCard;
