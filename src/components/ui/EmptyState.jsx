import { Inbox } from "lucide-react";

/** Centered empty list: icon, title, then the detail message. */
const EmptyState = ({
  title = "You're all caught up",
  message,
  icon: Icon = Inbox,
  className = "py-16",
}) => (
  <div className={`flex flex-col items-center justify-center gap-2 px-5 text-center ${className}`}>
    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F5F7] text-[#98A2B3]">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
    {title ? <p className="text-[13px] font-medium text-deep-blue">{title}</p> : null}
    {message ? <p className="text-[12px] text-[#64748B]">{message}</p> : null}
  </div>
);

export default EmptyState;
