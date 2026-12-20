import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { uiText } from "@/i18n";
import {
  createSupplierJob,
  updateSupplierJob,
  formToCreatePayload,
  jobToFormValues,
  recruitmentApi,
} from "@/features/dash/supplier/recruitment";
import { MY_JOBS_PATH } from "../constant/constants";
import { emptyJobForm, jobPayloadError } from "../utils/jobForm";

/** Create (no `jobId`) or edit a job post; returns to My Job Posts on success. */
export const useJobForm = (jobId) => {
  const isEdit = Boolean(jobId);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const saving = useSelector((state) => state.supplierRecruitment.saving);

  const [form, setForm] = useState(emptyJobForm);
  const [loadedJobId, setLoadedJobId] = useState(null);
  const loadingJob = isEdit && loadedJobId !== jobId;

  useEffect(() => {
    if (!isEdit) return undefined;
    let cancelled = false;

    recruitmentApi
      .getJobById(jobId)
      .then((job) => {
        if (cancelled) return;
        setForm(jobToFormValues(job));
        setLoadedJobId(jobId);
      })
      .catch((err) => {
        if (cancelled) return;
        toast.error(recruitmentApi.getApiErrorMessage(err, uiText("dash.recruitment.loadFailed")));
        navigate(MY_JOBS_PATH);
      });

    return () => {
      cancelled = true;
    };
  }, [isEdit, jobId, navigate]);

  const fieldChange = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const setImageUrl = (imageUrl) => setForm((prev) => ({ ...prev, imageUrl }));

  const uploadImage = async (file) => {
    try {
      return await recruitmentApi.uploadJobImage(file);
    } catch (err) {
      throw new Error(recruitmentApi.getApiErrorMessage(err, uiText("dash.recruitment.logoFailed")));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving || loadingJob) return;

    const payload = formToCreatePayload(form);
    if (isEdit && !payload.imageUrl) payload.imageUrl = null;
    const invalid = jobPayloadError(payload);
    if (invalid) {
      toast.error(
        invalid === "Please fill in all required fields"
          ? uiText("dash.recruitment.fieldsRequired")
          : invalid === "Add at least one requirement"
            ? uiText("dash.recruitment.requirementRequired")
            : invalid,
      );
      return;
    }

    const result = isEdit
      ? await dispatch(updateSupplierJob({ jobId, payload }))
      : await dispatch(createSupplierJob(payload));
    const ok = isEdit
      ? updateSupplierJob.fulfilled.match(result)
      : createSupplierJob.fulfilled.match(result);

    if (ok) {
      toast.success(isEdit ? uiText("dash.recruitment.updated") : uiText("dash.recruitment.published"));
      navigate(MY_JOBS_PATH);
      return;
    }
    toast.error(
      result.payload ||
        (isEdit ? uiText("dash.recruitment.updateFailed") : uiText("dash.recruitment.publishFailed")),
    );
  };

  return {
    isEdit,
    form,
    loadingJob,
    saving,
    fieldChange,
    setImageUrl,
    uploadImage,
    submit,
  };
};
