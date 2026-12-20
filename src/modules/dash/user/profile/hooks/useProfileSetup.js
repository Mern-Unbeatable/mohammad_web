import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { profileCountries } from "@/modules/dash/user/data/subscription";
import {
  fetchUserProfile,
  updateUserProfile,
  clearProfileError,
  setProfileField,
} from "@/features/dash/user/profile";
import { PROFILE_PATH } from "../constant/constants";
import { countryOptions, profileFormError } from "../utils/profileSetup";
import { useProfileImageUpload } from "./useProfileImageUpload";
import { uiText } from "@/i18n";

/** Edit-profile form: load, field changes, avatar / cover upload and save. */
export function useProfileSetup() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { form, loading, saving, error, saveError } = useSelector(
    (state) => state.userProfile,
  );

  useEffect(() => {
    dispatch(clearProfileError());
    dispatch(fetchUserProfile());
  }, [dispatch]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  useEffect(() => {
    if (saveError) toast.error(saveError);
  }, [saveError]);

  const countries = useMemo(
    () => countryOptions(form.country, profileCountries),
    [form.country],
  );

  const setField = (key, value) => dispatch(setProfileField({ key, value }));
  const images = useProfileImageUpload({ onUploaded: setField, disabled: saving });

  const submit = async (e) => {
    e.preventDefault();
    if (saving || images.uploading) return;

    const invalid = profileFormError(form);
    if (invalid) {
      toast.error(uiText("dash.profile.nameRequired"));
      return;
    }

    const result = await dispatch(updateUserProfile(form));
    if (updateUserProfile.fulfilled.match(result)) {
      toast.success(uiText("dash.profile.updated"));
      navigate(PROFILE_PATH);
      return;
    }
    toast.error(result.payload || uiText("dash.profile.updateFailed"));
  };

  return {
    form,
    loading,
    saving,
    uploading: images.uploading,
    countries,
    setField,
    uploadAvatar: images.uploadAvatar,
    uploadCover: images.uploadCover,
    submit,
  };
}
