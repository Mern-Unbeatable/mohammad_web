import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { createListing, updateListing, surplusApi } from '@/features/dash/user/surplus';
import { useAuth } from '@/modules/auth';
import {
  emptySurplusForm,
  surplusOwner,
  surplusToForm,
  validateSurplusForm,
} from '../utils/surplusForm';
import {
  MY_SURPLUS_PATH,
  SUBSCRIPTION_PATH,
  SUBSCRIPTION_REQUIRED_CODE,
} from '../constant/constants';
import { uiText } from '@/i18n';
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../constant/constants';

const REFERENCE_MAX_LENGTH = 100;

const surplusErrorText = (error) => {
  if (error === 'Supplier reference is required') return uiText('dash.surplus.refRequired');
  if (error === `Supplier reference must be ${REFERENCE_MAX_LENGTH} characters or less`) {
    return uiText('dash.surplus.refMax', { max: REFERENCE_MAX_LENGTH });
  }
  if (error === 'Please select Offering or Looking For') return uiText('dash.surplus.kindRequired');
  if (error === 'Product name is required') return uiText('dash.surplus.titleRequired');
  if (error === `Product name must be ${TITLE_MAX_LENGTH} characters or less`) {
    return uiText('dash.surplus.titleMax', { max: TITLE_MAX_LENGTH });
  }
  if (error === `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less`) {
    return uiText('dash.surplus.descriptionMax', { max: DESCRIPTION_MAX_LENGTH });
  }
  if (error === 'Quantity must be a whole number of at least 1') return uiText('dash.surplus.quantityInvalid');
  if (error === 'Please select Free or Paid') return uiText('dash.surplus.pricingRequired');
  if (error === 'Expiry date is required for offerings') return uiText('dash.surplus.expiryRequired');
  if (error === 'Please enter a valid expiry date') return uiText('dash.surplus.expiryInvalid');
  if (error === 'Expiry date must be today or in the future') return uiText('dash.surplus.expiryPast');
  if (error === 'Please enter a valid price greater than 0') return uiText('dash.surplus.priceInvalid');
  return error;
};

const isSubscriptionRequired = (payload) =>
  payload?.code === SUBSCRIPTION_REQUIRED_CODE || payload?.status === 403;

/** Create / edit surplus listing: loads for edit, validates, and saves (no images). */
export const useSurplusForm = () => {
  const { listingId } = useParams();
  const isEdit = Boolean(listingId);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { saving } = useSelector((state) => state.userSurplus);
  const profileUser = useSelector((state) => state.userProfile.user);
  const { user: authUser } = useAuth();
  const [loadingListing, setLoadingListing] = useState(isEdit);
  const [form, setForm] = useState(emptySurplusForm);

  const busy = saving || loadingListing;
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
      } catch (err) {
        if (!cancelled) {
          toast.error(surplusApi.getApiErrorMessage(err, uiText('dash.surplus.loadFailed')));
          navigate(MY_SURPLUS_PATH);
        }
      } finally {
        if (!cancelled) setLoadingListing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isEdit, listingId, navigate]);

  const update = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'pricingType' && value === 'Free') next.price = '';
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;

    const { error, values } = validateSurplusForm(form);
    if (error) {
      toast.error(surplusErrorText(error));
      return;
    }

    const result = isEdit
      ? await dispatch(updateListing({ listingId, payload: values }))
      : await dispatch(createListing(values));

    const matched = isEdit
      ? updateListing.fulfilled.match(result)
      : createListing.fulfilled.match(result);

    if (matched) {
      toast.success(uiText(isEdit ? 'dash.surplus.updated' : 'dash.surplus.published'));
      navigate(MY_SURPLUS_PATH);
      return;
    }

    if (isSubscriptionRequired(result.payload)) {
      toast.error(uiText('dash.surplus.publishNeedPlan'));
      navigate(SUBSCRIPTION_PATH);
      return;
    }

    const message =
      typeof result.payload === 'string'
        ? result.payload
        : result.payload?.message ||
          uiText(isEdit ? 'dash.surplus.updateFailed' : 'dash.surplus.createFailed');
    toast.error(message);
  };

  return {
    isEdit,
    form,
    update,
    submit,
    busy,
    saving,
    loadingListing,
    owner,
  };
};
