import { ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import AvatarPicker from "./AvatarPicker";

/** Profile header: brand cover, avatar picker, display name, email, role badge and upload hint. */
const ProfileSummary = ({ values, onAvatarChange, uploading }) => (
  <Card className="overflow-hidden">
    <div className="h-24 bg-gradient-to-br from-deep-blue via-[#0B4F8A] to-primary sm:h-28" aria-hidden />
    <div className="flex flex-col gap-4 px-4 pb-5 sm:flex-row sm:items-end sm:px-6">
      <div className="-mt-14 self-start sm:-mt-16">
        <AvatarPicker
          src={values.avatar}
          initials={values.initials}
          alt={values.displayName}
          onPick={onAvatarChange}
          uploading={uploading}
          size="xl"
          avatarClassName="border-4 border-white shadow-sm"
        />
      </div>
      <div className="min-w-0 flex-1 sm:pb-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="truncate text-[22px] font-bold leading-tight text-deep-blue">
            {values.displayName}
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            Administrator
          </span>
        </div>
        <p className="truncate text-[14px] text-[#64748B]">{values.displayEmail}</p>
        {onAvatarChange ? (
          <p className="mt-1 text-[12px] text-[#98A2B3]">
            {uploading ? "Uploading photo…" : "Click the photo to change it · JPG, PNG or WebP"}
          </p>
        ) : null}
      </div>
    </div>
  </Card>
);

export default ProfileSummary;
