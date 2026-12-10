import { Link } from "react-router";
import { ArrowUpRight, ImageOff } from "lucide-react";
import { CONTENT_STATUS_CLASS } from "../../constant/constants";

/** One ad / listing / job as a card: image with status, title link, meta line, stats and a View link. */
const ContentCard = ({ item, details }) => (
  <li className="group flex flex-col overflow-hidden rounded-xl border border-[#E4E7EC] bg-white transition-shadow hover:shadow-md">
    <Link
      to={details.href}
      tabIndex={-1}
      aria-hidden
      className="relative block aspect-[16/9] bg-[#F9FAFB]"
    >
      {item.imageUrl ? (
        <img src={item.imageUrl} alt="" className="h-full w-full object-contain p-2" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-[#98A2B3]">
          <ImageOff className="h-7 w-7" aria-hidden />
        </span>
      )}
      <span
        className={`absolute left-2.5 top-2.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
          CONTENT_STATUS_CLASS[item.status] || CONTENT_STATUS_CLASS.EXPIRED
        }`}
      >
        {item.status}
      </span>
    </Link>

    <div className="flex flex-1 flex-col gap-1 p-3.5">
      <Link
        to={details.href}
        className="line-clamp-2 text-[14px] font-semibold leading-snug text-deep-blue hover:text-primary hover:underline"
      >
        {item.title}
      </Link>
      <p className="truncate text-[12px] text-[#64748B]">
        {details.meta.filter(Boolean).join(" · ")}
      </p>

      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          {details.stats.map((stat) => (
            <span
              key={stat.label}
              className="inline-flex items-center gap-1 text-[12px] text-[#64748B]"
            >
              <stat.icon className="h-3.5 w-3.5" aria-hidden />
              {stat.value} {stat.label}
            </span>
          ))}
        </div>
        <Link
          to={details.href}
          aria-label={`View ${item.title}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-primary/30 px-2.5 py-1 text-[12px] font-semibold text-primary transition-colors hover:bg-[#E8F3FB]"
        >
          View
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  </li>
);

export default ContentCard;
