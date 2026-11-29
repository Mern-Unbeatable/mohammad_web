import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { createListing, updateListing, surplusApi } from '@/features/dash/user/surplus';
import { useAuth } from '@/modules/auth';
import {
  emptySurplusForm,
  surplusImageUrl,
  surplusOwner,
  surplusToForm,
  validateSurplusForm,
} from '../utils/surplusForm';
import { existingPhoto, splitPhotos } from '../utils/surplusPhotos';
import {
  MY_SURPLUS_PATH,
  SUBSCRIPTION_PATH,
  SUBSCRIPTION_REQUIRED_CODE,
} from '../constant/constants';
import { useSurplusPhotos } from './useSurplusPhotos';

const isSubscriptionRequired = (payload) =>
  payload?.code === SUBSCRIPTION_REQUIRED_CODE || payload?.status === 403;

/** Create / edit surplus listing: loads for edit, validates, uploads photo and saves. */
export const useSurplusForm = () => {
  const { listingId } = useParams();
  const isEdit = Boolean(listingId);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { saving } = useSelector((state) => state.userSurplus);
  const profileUser = useSelector((state) => state.userProfile.user);
  const { user: authUser } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [loadingListing, setLoadingListing] = useState(isEdit);
  const [form, setForm] = useState(emptySurplusForm);

  const busy = saving || uploading || loadingListing;
  const { photos, setPhotos, pickPhotos, removePhoto } = useSurplusPhotos({ disabled: busy });
  const owner = surplusOwner(profileUser || authUser);

  useEffect(() => {
    if (!isEdit) return undefined;

    let cancelled = false;
    setLoadingListing(true);

    (async () => {
      try {
        const listing = await surplusApi.getListingById(listingId);
        if (cancelled || !listing) return;
        setForm(surplusToForm(listing));
        const imageUrl = surplusImageUrl(listing);
        setPhotos(imageUrl ? [existingPhoto(imageUrl)] : []);
      } catch (err) {
        if (!cancelled) {
          toast.error(surplusApi.getApiErrorMessage(err, 'Failed to load listing'));
          navigate(MY_SURPLUS_PATH);
        }
      } finally {
        if (!cancelled) setLoadingListing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isEdit, listingId, navigate, setPhotos]);

  const update = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'pricingType' && value === 'Free') next.price = '';
      if (key === 'kind' && value === 'Looking For' && !prev.expiresAt) {
        // Looking For expiry stays optional; leave as-is.
      }
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;

    const { error, values } = validateSurplusForm(form);
    if (error) {
      toast.error(error);
      return;
    }

    setUploading(true);
    try {
      const { existingUrls, newFiles } = splitPhotos(photos);

      let imageUrl = existingUrls[0] || null;
      if (newFiles[0]) {
        const uploaded = await surplusApi.uploadFile(newFiles[0]);
        imageUrl = uploaded.url;
      }

      const payload = {
        ...values,
        imageUrl: imageUrl || null,
      };

      const result = isEdit
        ? await dispatch(updateListing({ listingId, payload }))
        : await dispatch(createListing(payload));

      const matched = isEdit
        ? updateListing.fulfilled.match(result)
        : createListing.fulfilled.match(result);

      if (matched) {
        toast.success(isEdit ? 'Listing updated' : 'Listing published');
        navigate(MY_SURPLUS_PATH);
        return;
      }

      if (isSubscriptionRequired(result.payload)) {
        toast.error('An active subscription is required to publish surplus listings.');
        navigate(SUBSCRIPTION_PATH);
        return;
      }

      const message =
        typeof result.payload === 'string'
          ? result.payload
          : result.payload?.message ||
            (isEdit ? 'Failed to update listing' : 'Failed to create listing');
      toast.error(message);
    } catch (err) {
      if (err?.code === SUBSCRIPTION_REQUIRED_CODE || err?.status === 403) {
        toast.error('An active subscription is required to publish surplus listings.');
        navigate(SUBSCRIPTION_PATH);
        return;
      }
      toast.error(surplusApi.getApiErrorMessage(err, 'Failed to upload photo'));
    } finally {
      setUploading(false);
    }
  };

  return {
    isEdit,
    form,
    update,
    submit,
    busy,
    saving,
    uploading,
    loadingListing,
    owner,
    photos,
    pickPhotos,
    removePhoto,
  };
};
