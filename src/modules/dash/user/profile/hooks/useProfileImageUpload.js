import { useState } from "react";
import { toast } from "react-hot-toast";
import { profileApi } from "@/features/dash/user/profile";
import { isProfileImage } from "../utils/profileSetup";

const SUCCESS_MESSAGE = {
  avatarUrl: "Profile photo ready",
  coverUrl: "Cover photo ready",
};

/**
 * Avatar / cover upload for the profile form. Uploads the file, then hands the
 * URL to `onUploaded(fieldKey, url)`; `disabled` blocks uploads while saving.
 */
export function useProfileImageUpload({ onUploaded, disabled = false }) {
  const [uploading, setUploading] = useState(false);

  const upload = async (fieldKey, file) => {
    if (!file || uploading || disabled) return;
    if (!isProfileImage(file)) {
      toast.error("Please upload a JPG, PNG, or WebP image");
      return;
    }
    setUploading(true);
    try {
      const data = await profileApi.uploadFile(file);
      onUploaded(fieldKey, data.url);
      toast.success(SUCCESS_MESSAGE[fieldKey]);
    } catch (err) {
      toast.error(profileApi.getApiErrorMessage(err, "Failed to upload image"));
    } finally {
      setUploading(false);
    }
  };

  return {
    uploading,
    uploadAvatar: (file) => upload("avatarUrl", file),
    uploadCover: (file) => upload("coverUrl", file),
  };
}
