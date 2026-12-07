import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  changeAdminPassword,
  clearProfileError,
  fetchAdminProfile,
  mapUserToForm,
  setProfileField,
  updateAdminAvatar,
  updateAdminProfile,
} from "@/features/dash/admin/profile";
import {
  avatarFileError,
  nameChanged,
  passwordChecks,
  passwordError,
  toPasswordPayload,
} from "../utils/profileForm";
import { EMPTY_PASSWORDS, MESSAGES } from "../constant/constants";

const ignoreSubmit = (e) => e.preventDefault();

/** Loads the admin's profile; name / avatar / password updates with toasts. */
export const useAdminProfile = () => {
  const dispatch = useDispatch();
  const { user, form, loading, savingProfile, uploadingAvatar, savingPassword, error, saveError } =
    useSelector((state) => state.adminProfile);
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);

  useEffect(() => {
    dispatch(clearProfileError());
    dispatch(fetchAdminProfile());
  }, [dispatch]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  useEffect(() => {
    if (saveError) toast.error(saveError);
  }, [saveError]);

  // The name as last saved, so the form can tell when there is something to save.
  const savedName = user ? mapUserToForm(user).name : form.name;
  const dirty = nameChanged(form.name, savedName);

  const changeProfileField = (key, value) => dispatch(setProfileField({ key, value }));
  const changePasswordField = (key, value) =>
    setPasswords((prev) => ({ ...prev, [key]: value }));
  const resetProfile = () => dispatch(setProfileField({ key: "name", value: savedName }));

  const updateProfile = async (e) => {
    e.preventDefault();
    const trimmed = form.name.trim();
    if (!trimmed) {
      toast.error(MESSAGES.NAME_REQUIRED);
      return;
    }
    const result = await dispatch(updateAdminProfile(trimmed));
    if (updateAdminProfile.fulfilled.match(result)) toast.success(MESSAGES.PROFILE_UPDATED);
  };

  const changeAvatar = async (file) => {
    if (uploadingAvatar) return;
    const invalid = avatarFileError(file);
    if (invalid) {
      toast.error(invalid);
      return;
    }
    const result = await dispatch(updateAdminAvatar(file));
    if (updateAdminAvatar.fulfilled.match(result)) toast.success(MESSAGES.AVATAR_UPDATED);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const invalid = passwordError(passwords);
    if (invalid) {
      toast.error(invalid);
      return;
    }
    const result = await dispatch(changeAdminPassword(toPasswordPayload(passwords)));
    if (changeAdminPassword.fulfilled.match(result)) {
      setPasswords(EMPTY_PASSWORDS);
      toast.success(MESSAGES.PASSWORD_UPDATED);
    }
  };

  return {
    // Only the first load (no profile in the store yet) shows the skeleton; later visits refresh quietly.
    loading: loading && !user,
    form,
    passwords,
    dirty,
    savingProfile,
    savingPassword,
    passwordChecks: passwordChecks(passwords.next),
    passwordMismatch: Boolean(passwords.confirm) && passwords.next !== passwords.confirm,
    changeProfileField,
    changePasswordField,
    resetProfile,
    updateProfile: savingProfile ? ignoreSubmit : updateProfile,
    changePassword: savingPassword ? ignoreSubmit : changePassword,
    changeAvatar,
    uploadingAvatar,
  };
};
