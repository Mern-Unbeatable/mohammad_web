import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { createListing, updateListing, marketplaceApi } from '@/features/dash/user/marketplace';
import { useAuth } from '@/modules/auth';
import {
  emptyListingForm,
  listingImageUrls,
  listingSeller,
  listingToForm,
  validateListingForm,
} from '../utils/listingForm';
import { existingPhoto, splitPhotos } from '../utils/listingPhotos';
import {
  DESCRIPTION_MAX_LENGTH,
  MY_LISTINGS_PATH,
  TITLE_MAX_LENGTH,
} from '../constant/constants';
import { useListingPhotos } from './useListingPhotos';
import { uiText } from '@/i18n';

const listingErrorText = (error) => {
  if (error === 'Product name is required') return uiText('dash.marketplace.titleRequired');
  if (error === `Product name must be ${TITLE_MAX_LENGTH} characters or less`) {
    return uiText('dash.marketplace.titleMax', { max: TITLE_MAX_LENGTH });
  }
  if (error === 'Description is required') return uiText('dash.marketplace.descriptionRequired');
  if (error === `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less`) {
    return uiText('dash.marketplace.descriptionMax', { max: DESCRIPTION_MAX_LENGTH });
  }
  if (error === 'Please select a valid category and condition') return uiText('dash.marketplace.invalidCategory');
  if (error === 'Please select a valid year') return uiText('dash.marketplace.invalidYear');
  if (error === 'Please enter a valid price') return uiText('dash.marketplace.invalidPrice');
  return error;
};

/** Create / edit listing: loads the listing for edit, validates, uploads photos and saves. */
export const useListingForm = () => {
  const { listingId } = useParams();
  const isEdit = Boolean(listingId);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { saving } = useSelector((state) => state.userMarketplace);
  const profileUser = useSelector((state) => state.userProfile.user);
  const { user: authUser } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [loadingListing, setLoadingListing] = useState(isEdit);
  const [form, setForm] = useState(emptyListingForm);

  const busy = saving || uploading || loadingListing;
  const { photos, setPhotos, pickPhotos, removePhoto } = useListingPhotos({ disabled: busy });
  const seller = listingSeller(profileUser || authUser);

  useEffect(() => {
    if (!isEdit) return undefined;

    let cancelled = false;
    setLoadingListing(true);

    (async () => {
      try {
        const listing = await marketplaceApi.getListingById(listingId);
        if (cancelled || !listing) return;
        setForm(listingToForm(listing));
        setPhotos(listingImageUrls(listing).map(existingPhoto));
      } catch (err) {
        if (!cancelled) {
          toast.error(marketplaceApi.getApiErrorMessage(err, uiText('dash.marketplace.loadFailed')));
          navigate(MY_LISTINGS_PATH);
        }
      } finally {
        if (!cancelled) setLoadingListing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isEdit, listingId, navigate, setPhotos]);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;

    const { error, values } = validateListingForm(form);
    if (error) {
      toast.error(listingErrorText(error));
      return;
    }

    setUploading(true);
    try {
      const { existingUrls, newFiles } = splitPhotos(photos);

      let uploadedUrls = [];
      if (newFiles.length) {
        const uploaded = await marketplaceApi.uploadFiles(newFiles);
        uploadedUrls = uploaded.map((row) => row.url).filter(Boolean);
        if (uploadedUrls.length !== newFiles.length) {
          throw new Error(uiText('dash.marketplace.photosPartial'));
        }
      }

      const payload = {
        ...values,
        images: [...existingUrls, ...uploadedUrls],
        ...(seller.location ? { location: String(seller.location).trim() } : {}),
      };

      const result = isEdit
        ? await dispatch(updateListing({ listingId, payload }))
        : await dispatch(createListing(payload));

      const matched = isEdit
        ? updateListing.fulfilled.match(result)
        : createListing.fulfilled.match(result);

      if (matched) {
        toast.success(uiText(isEdit ? 'dash.marketplace.updated' : 'dash.marketplace.published'));
        navigate(MY_LISTINGS_PATH);
        return;
      }
      toast.error(
        result.payload || uiText(isEdit ? 'dash.marketplace.updateFailed' : 'dash.marketplace.createFailed'),
      );
    } catch (err) {
      toast.error(marketplaceApi.getApiErrorMessage(err, uiText('dash.marketplace.uploadFailed')));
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
    seller,
    photos,
    pickPhotos,
    removePhoto,
  };
};
