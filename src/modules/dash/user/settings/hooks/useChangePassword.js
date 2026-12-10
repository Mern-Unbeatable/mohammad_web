import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { changeUserPassword } from "@/features/dash/user/profile";
import { EMPTY_PASSWORDS, MESSAGES } from "../constant/constants";
import { passwordChecks, passwordError, toPasswordPayload } from "../utils/password";

/** Current / new / confirm password form state and the update request, with toasts. */
export function useChangePassword() {
  const dispatch = useDispatch();
  const { changingPassword } = useSelector((state) => state.userProfile);
  const [values, setValues] = useState(EMPTY_PASSWORDS);

  const change = (key, value) => setValues((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (changingPassword) return;
    const invalid = passwordError(values);
    if (invalid) {
      toast.error(invalid);
      return;
    }
    const result = await dispatch(changeUserPassword(toPasswordPayload(values)));
    if (changeUserPassword.fulfilled.match(result)) {
      setValues(EMPTY_PASSWORDS);
      toast.success(MESSAGES.PASSWORD_UPDATED);
    } else {
      toast.error(result.payload || MESSAGES.PASSWORD_FAILED);
    }
  };

  return {
    values,
    change,
    submit,
    saving: changingPassword,
    checks: passwordChecks(values.next),
    mismatch: Boolean(values.confirm) && values.next !== values.confirm,
  };
}
