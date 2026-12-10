import { Camera } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import { PROFILE_IMAGE_HINTS } from '../../constant/constants';
import { toInitials } from '../../utils/profileSetup';
import ImagePickButton from './ImagePickButton';

const coverLabel = (uploading, hasCover) => {
  if (uploading) return 'Uploading…';
  return hasCover ? 'Change cover' : 'Add cover';
};

/** Cover banner and avatar, each clickable to upload, plus the form title. */
const ProfileMediaHeader = ({
  values,
  title,
  subtitle,
  onUploadAvatar,
  onUploadCover,
  uploading,
}) => (
  <>
    <div className="relative h-32 overflow-hidden bg-deep-blue sm:h-36 ">
      {values.coverUrl ? (
        <img src={values.coverUrl} alt="" className="h-full w-full object-cover opacity-90" />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-deep-blue/40 to-transparent" />
      <ImagePickButton
        onPick={onUploadCover}
        disabled={uploading || !onUploadCover}
        title={PROFILE_IMAGE_HINTS.cover}
        className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white/90 px-3 py-1.5 text-[12px] font-semibold text-deep-blue shadow-sm transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 sm:right-4 sm:top-4"
      >
        <Camera className="h-3.5 w-3.5" />
        {coverLabel(uploading, Boolean(values.coverUrl))}
      </ImagePickButton>
    </div>

    <div className="relative border-b border-[#E4E7EC] px-4 pb-5 pt-3 sm:px-6 sm:pb-6 sm:pt-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-5">
        <ImagePickButton
          onPick={onUploadAvatar}
          disabled={uploading || !onUploadAvatar}
          label="Change profile photo"
          title={PROFILE_IMAGE_HINTS.avatar}
          className="group relative -mt-[4.25rem] self-start rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60 sm:-mt-[4.75rem]"
        >
          <Avatar
            src={values.avatarUrl || null}
            alt=""
            initials={toInitials(values.firstName, values.lastName)}
            size="xl"
            className="border-[3px] border-white"
          />
          <span className="absolute inset-[3px] flex items-center justify-center rounded-full bg-deep-blue/40 opacity-0 transition-opacity group-hover:opacity-100 group-disabled:opacity-0">
            <Camera className="h-6 w-6 text-white" />
          </span>
          <span className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary text-white">
            <Camera className="h-4 w-4" />
          </span>
        </ImagePickButton>

        <div className="min-w-0 sm:pb-0.5">
          <h1 className="text-[22px] font-bold leading-tight text-deep-blue sm:text-[26px]">
            {title}
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">{subtitle}</p>
          <p className="mt-1 text-[12px] text-[#98A2B3]">{PROFILE_IMAGE_HINTS.summary}</p>
        </div>
      </div>
    </div>
  </>
);

export default ProfileMediaHeader;
