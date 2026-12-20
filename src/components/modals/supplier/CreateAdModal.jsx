import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  GraduationCap,
  ImageIcon,
  Info,
  Lock,
  Microscope,
  RefreshCw,
  Settings2,
  Tag,
  Video,
  X,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import StatusBadge from '@/components/data-display/DataTable/StatusBadge';
import { AdDetailCard } from '@/modules/dash/supplier/ads';
import { AD_CATEGORIES } from '@/modules/dash/supplier/data/advertisements';
import {
  createSupplierAd,
  updateSupplierAd,
  fetchSupplierAdPricing,
  formToCreatePayload,
  adToForm,
  toDurationTiers,
  defaultDurationId,
  adsApi,
} from '@/features/dash/supplier/advertisements';
import { panelPrimaryBtn, panelSecondaryBtn } from '@/components/layout/panelPageTheme';
import { FormLabel, Input, RichTextArea, Select } from '@/components/form-controls';
import { useLocale, useT } from '@/i18n';
import { formatDate } from '@/shared/utils/dates/date';

const STEPPER_STEPS_INITIAL = ['type', 'details', 'media', 'duration'];
const STEPPER_STEPS_FULL = ['type', 'details', 'media', 'duration', 'preview', 'payment'];

const STEP_ORDER = ['type', 'details', 'media', 'duration', 'preview', 'payment'];

const WEBINAR_DEFAULTS = {
  title: 'Advanced Mass Spectrometry Webinar 2026',
  location: 'Online (Zoom) / Dublin Convention Centre',
  organizer: 'BioLab Corp',
  description:
    'Describe your advertisement in detail. Explain the key benefits and features of your webinar or event.',
};

const CATEGORY_ICONS = {
  product: Microscope,
  service: Settings2,
  promo: Tag,
  webinar: GraduationCap,
};

const destinationCopy = (t, categoryId) => ({
  internalLabel: t(`supplier.adModal.destinations.${categoryId}.internal`),
  externalLabel: t(`supplier.adModal.destinations.${categoryId}.external`),
  resourceLabel: t(`supplier.adModal.destinations.${categoryId}.resource`),
  resourcePlaceholder: t(`supplier.adModal.destinations.${categoryId}.placeholder`),
});

const defaultForm = {
  categoryId: 'product',
  title: '',
  description: '',
  price: '',
  contact: '',
  eventDate: '',
  eventTime: '',
  location: '',
  organizer: '',
  destinationMode: '',
  destinationResourceId: '',
  destinationUrl: '',
  durationId: '',
  imageName: '',
  videoName: '',
};

const CreateAdModal = ({ open, onClose, onCreated, editAdId = null, initialAd = null }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { saving, pricing, pricingLoading, pricingError } = useSelector(
    (state) => state.supplierAds
  );
  const authUser = useSelector((state) => state.auth.user);
  const dialogRef = useRef(null);
  const [step, setStep] = useState('type');
  const [form, setForm] = useState(() =>
    initialAd ? { ...defaultForm, ...adToForm(initialAd) } : defaultForm
  );
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState({ image: false, video: false });
  const [destinationLoading, setDestinationLoading] = useState(false);
  const [destinationOptions, setDestinationOptions] = useState({
    products: [],
    posts: [],
  });
  const [estimateFrom] = useState(() => new Date());

  useEffect(() => {
    if (open) dispatch(fetchSupplierAdPricing());
  }, [open, dispatch]);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    const loadDestinationOptions = async () => {
      setDestinationLoading(true);
      try {
        const [products, posts] = await Promise.all([
          adsApi.getDestinationProducts(),
          adsApi.getDestinationPosts(),
        ]);
        if (!active) return;
        setDestinationOptions({
          products,
          posts,
        });
      } catch (err) {
        if (!active) return;
        setError(err?.message || t('supplier.adModal.errors.destinations'));
      } finally {
        if (active) setDestinationLoading(false);
      }
    };
    loadDestinationOptions();
    return () => {
      active = false;
    };
  }, [open, t]);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const tiers = useMemo(
    () =>
      toDurationTiers(pricing, estimateFrom).map((tier) => ({
        ...tier,
        startDate: formatDate(estimateFrom, { format: 'short', locale: dateLocale, fallback: tier.startDate }),
        endDate: formatDate(new Date(estimateFrom.getTime() + tier.days * 86_400_000), {
          format: 'short',
          locale: dateLocale,
          fallback: tier.endDate,
        }),
      })),
    [pricing, estimateFrom, dateLocale],
  );
  const selectedDurationId = tiers.some((tier) => tier.id === form.durationId)
    ? form.durationId
    : defaultDurationId(pricing);
  const duration = tiers.find((tier) => tier.id === selectedDurationId) || null;
  const pricingUnavailable = pricingError
    ? t('supplier.adModal.errors.pricingRetry', { error: pricingError })
    : t('supplier.adModal.errors.pricingLoading');

  const supplierCompany =
    authUser?.profile?.company ||
    authUser?.company ||
    authUser?.profile?.name ||
    authUser?.name ||
    [authUser?.profile?.firstName, authUser?.profile?.lastName]
      .filter(Boolean)
      .join(' ') ||
    t('supplier.adModal.yourCompany');
  const supplierInitials =
    authUser?.profile?.initials ||
    supplierCompany
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') ||
    'AD';
  const supplierLocation =
    form.location ||
    authUser?.profile?.location ||
    authUser?.profile?.country ||
    '—';

  const previewAd = useMemo(
    () => ({
      company: supplierCompany,
      companyInitials: supplierInitials,
      category: t(`supplier.adModal.categories.${form.categoryId}.label`),
      location: supplierLocation,
      title: form.title || t('supplier.adModal.previewTitleFallback'),
      description:
        form.description ||
        t('supplier.adModal.previewDescriptionFallback'),
      image: form.imageUrl || '',
      startDate: duration ? t('supplier.adModal.estimated', { date: duration.startDate }) : '—',
      expiryDate: duration ? t('supplier.adModal.estimated', { date: duration.endDate }) : '—',
      price: form.price ? `€${form.price}` : t('supplier.adModal.contactForPricing'),
      stats: null,
    }),
    [duration, form, supplierCompany, supplierInitials, supplierLocation, t]
  );

  const setField = (key, value) => {
    setError('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const isHttpUrl = (value) => /^https?:\/\//i.test(String(value || '').trim());

  const validateDestination = () => {
    const mode = form.destinationMode;
    if (!mode) {
      setError(t('supplier.adModal.errors.destination'));
      return false;
    }

    if (mode === 'EXTERNAL') {
      if (!isHttpUrl(form.destinationUrl)) {
        setError(t('supplier.adModal.errors.url'));
        return false;
      }
      return true;
    }

    if (form.categoryId === 'service') {
      return true;
    }

    if (!form.destinationResourceId) {
      setError(t('supplier.adModal.errors.internal'));
      return false;
    }
    return true;
  };

  const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
  const VIDEO_TYPES = ['video/mp4', 'video/quicktime'];
  const IMAGE_MAX = 10 * 1024 * 1024;
  const VIDEO_MAX = 100 * 1024 * 1024;

  const handleMediaSelect = async (kind, file) => {
    if (!file) return;
    const isImage = kind === 'image';
    const allowed = isImage ? IMAGE_TYPES : VIDEO_TYPES;
    const maxBytes = isImage ? IMAGE_MAX : VIDEO_MAX;
    if (!allowed.includes(file.type)) {
      setError(
        isImage
          ? t('supplier.adModal.errors.imageType')
          : t('supplier.adModal.errors.videoType')
      );
      return;
    }
    if (file.size > maxBytes) {
      setError(
        isImage
          ? t('supplier.adModal.errors.imageSize')
          : t('supplier.adModal.errors.videoSize')
      );
      return;
    }
    setError('');
    setUploading((prev) => ({ ...prev, [kind]: true }));
    try {
      const { url } = await adsApi.uploadAdMedia(file);
      setForm((prev) => ({
        ...prev,
        [isImage ? 'imageUrl' : 'videoUrl']: url,
        [isImage ? 'imageName' : 'videoName']: file.name,
      }));
    } catch (err) {
      setError(err?.message || t('supplier.adModal.errors.upload', { kind }));
    } finally {
      setUploading((prev) => ({ ...prev, [kind]: false }));
    }
  };

  const handleMediaRemove = (kind) => {
    const isImage = kind === 'image';
    setForm((prev) => ({
      ...prev,
      [isImage ? 'imageUrl' : 'videoUrl']: '',
      [isImage ? 'imageName' : 'videoName']: '',
    }));
  };

  const validateStep = () => {
    if (step === 'details') {
      if (!form.title.trim()) {
        setError(t('supplier.adModal.errors.title'));
        return false;
      }
      if (form.categoryId === 'webinar') {
        if (!form.eventDate) {
          setError(t('supplier.adModal.errors.eventDate'));
          return false;
        }
        if (!form.eventTime) {
          setError(t('supplier.adModal.errors.eventTime'));
          return false;
        }
      }
      if (!form.description.trim()) {
        setError(t('supplier.adModal.errors.description'));
        return false;
      }
      if (!validateDestination()) {
        return false;
      }
    }
    if (step === 'duration' && !duration) {
      setError(pricingUnavailable);
      return false;
    }
    setError('');
    return true;
  };

  const goNext = () => {
    if (!validateStep()) return;
    const index = STEP_ORDER.indexOf(step);
    if (index < STEP_ORDER.length - 1) setStep(STEP_ORDER[index + 1]);
  };

  const goBack = () => {
    setError('');
    const index = STEP_ORDER.indexOf(step);
    if (index > 0) setStep(STEP_ORDER[index - 1]);
  };

  const goToStep = (targetStep) => {
    const currentIndex = STEP_ORDER.indexOf(step);
    const targetIndex = STEP_ORDER.indexOf(targetStep);
    if (targetIndex <= currentIndex) {
      setError('');
      setStep(targetStep);
    }
  };

  const handleCategorySelect = (categoryId) => {
    setError('');
    setForm((prev) => {
      const destinationReset = {
        destinationMode: '',
        destinationResourceId: '',
        destinationUrl: '',
      };
      if (categoryId === 'webinar') {
        return {
          ...prev,
          categoryId,
          title: prev.title || WEBINAR_DEFAULTS.title,
          location: prev.location || WEBINAR_DEFAULTS.location,
          organizer: prev.organizer || WEBINAR_DEFAULTS.organizer,
          description: prev.description || WEBINAR_DEFAULTS.description,
          ...destinationReset,
        };
      }
      return { ...prev, categoryId, ...destinationReset };
    });
  };

  const stepperSteps = step === 'type' ? STEPPER_STEPS_INITIAL : STEPPER_STEPS_FULL;
  const stepperCurrent = step;

  const handlePay = async () => {
    if (saving || submitting) return;
    if (!duration) {
      setError(pricingUnavailable);
      return;
    }
    if (!validateDestination()) {
      return;
    }
    const payload = formToCreatePayload({ ...form, durationId: duration.id });
    if (!payload.title || !payload.description) {
      setError(t('supplier.adModal.errors.details'));
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const ad = editAdId
        ? await dispatch(updateSupplierAd({ adId: editAdId, payload })).unwrap()
        : await dispatch(createSupplierAd(payload)).unwrap();

      const adId = ad?.id || editAdId;

      // Already paid (e.g. editing a live ad without changing the duration) —
      // no further payment is required.
      if (ad?.paymentStatus === 'PAID' && ad?.status !== 'PENDING_PAYMENT') {
        setSuccess(true);
        onCreated?.(ad);
        return;
      }

      // Redirect to Stripe Checkout to pay the advertising fee.
      const checkout = await adsApi.startAdCheckout(adId);
      if (checkout?.checkoutUrl) {
        window.location.assign(checkout.checkoutUrl);
        return;
      }
      setError(t('supplier.adModal.errors.payment'));
    } catch (err) {
      const message =
        typeof err === 'string'
          ? err
          : err?.message ||
            (editAdId
              ? t('supplier.adModal.errors.resubmit')
              : t('supplier.adModal.errors.create'));
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = () => {
    onClose();
    navigate('/supplier/ads');
  };

  const destinationConfig = destinationCopy(t, form.categoryId);
  const destinationSummary =
    form.destinationMode === 'EXTERNAL'
      ? form.destinationUrl
      : form.categoryId === 'service'
        ? t('supplier.adModal.supplierProfile')
        : form.destinationResourceId
          ? (form.categoryId === 'product'
              ? destinationOptions.products
              : destinationOptions.posts
            ).find((item) => item.value === form.destinationResourceId)?.label || t('supplier.adModal.internalDestination')
          : t('supplier.adModal.notSelected');

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        className="flex max-h-[92dvh] w-full max-w-[640px] flex-col rounded-t-2xl bg-white shadow-xl sm:max-h-[90vh] sm:rounded-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-ad-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-4 pb-2 pt-4 sm:px-6 sm:pt-5">
          <div className="min-w-0 pr-2">
            <h2 id="create-ad-title" className="text-[18px] font-bold text-deep-blue sm:text-[20px]">
              {editAdId ? t('supplier.adModal.resubmitTitle') : t('supplier.adModal.createTitle')}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#64748B] sm:text-[14px]">
              {t('supplier.adModal.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[#64748B] hover:bg-[#E4E7EC]"
            aria-label={t('supplier.adModal.close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {success ? (
          <SuccessStep
            ad={previewAd}
            category={t(`supplier.adModal.categories.${form.categoryId}.label`)}
            duration={duration}
            onFinish={handleFinish}
          />
        ) : (
          <>
            <Stepper steps={stepperSteps} current={stepperCurrent} onStepClick={goToStep} />

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              {step === 'type' ? (
                <TypeStep categoryId={form.categoryId} onSelect={handleCategorySelect} />
              ) : null}
              {step === 'details' ? (
                <DetailsStep
                  categoryId={form.categoryId}
                  form={form}
                  onChange={setField}
                  loadingDestinations={destinationLoading}
                  destinationOptions={destinationOptions}
                />
              ) : null}
              {step === 'media' ? (
                <MediaStep
                  imageName={form.imageName}
                  videoName={form.videoName}
                  imageUrl={form.imageUrl}
                  uploading={uploading}
                  onSelect={handleMediaSelect}
                  onRemove={handleMediaRemove}
                />
              ) : null}
              {step === 'duration' ? (
                <DurationStep
                  tiers={tiers}
                  selected={duration}
                  loading={pricingLoading && !pricing}
                  error={pricing ? null : pricingError}
                  onRetry={() => dispatch(fetchSupplierAdPricing())}
                  onSelect={(id) => setField('durationId', id)}
                />
              ) : null}
              {step === 'preview' ? (
                <div className="space-y-3">
                  <p className="text-[14px] font-semibold text-deep-blue sm:text-[15px]">
                    {t('supplier.adModal.previewHeading')}
                  </p>
                  <AdDetailCard ad={previewAd} showSocial={false} />
                  <div className="rounded-xl border border-[#E4E7EC] bg-white px-4 py-3">
                    <p className="text-[12px] font-semibold text-[#64748B]">{t('supplier.adModal.destination')}</p>
                    <p className="mt-1 text-[14px] text-deep-blue">
                      {form.destinationMode === 'EXTERNAL'
                        ? `${destinationConfig?.externalLabel}: ${destinationSummary}`
                        : `${destinationConfig?.internalLabel}: ${destinationSummary}`}
                    </p>
                  </div>
                </div>
              ) : null}
              {step === 'payment' ? <PaymentStep total={duration?.priceLabel || '—'} /> : null}

              {error ? (
                <p className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[13px] text-[#DC2626]">
                  {error}
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 border-t border-[#E4E7EC] px-4 py-4 sm:px-6">
              {step === 'type' ? (
                <button type="button" onClick={goNext} className={`${panelPrimaryBtn} w-full py-3`}>
                  {t('supplier.adModal.continue')}
                </button>
              ) : (
                <div className="flex w-full items-center gap-3">
                  <button type="button" onClick={goBack} className={`${panelSecondaryBtn} shrink-0`}>
                    <ChevronLeft className="mr-1 inline h-4 w-4" />
                    {t('supplier.adModal.back')}
                  </button>

                  {step === 'payment' ? (
                    <button
                      type="button"
                      onClick={handlePay}
                      disabled={saving || submitting || !duration}
                      className={`${panelPrimaryBtn} min-w-0 flex-1 disabled:opacity-60`}
                    >
                      {saving || submitting
                        ? t('supplier.adModal.redirecting')
                        : duration
                          ? t('supplier.adModal.payAmount', { amount: duration.priceLabel })
                          : t('supplier.adModal.pay')}
                    </button>
                  ) : (
                    <button type="button" onClick={goNext} className={`${panelPrimaryBtn} min-w-0 flex-1`}>
                      {step === 'details'
                        ? t('supplier.adModal.continueMedia')
                        : step === 'media'
                          ? t('supplier.adModal.continueDuration')
                          : step === 'duration'
                            ? t('supplier.adModal.continuePreview')
                            : step === 'preview'
                              ? t('supplier.adModal.continuePayment')
                              : t('supplier.adModal.continue')}
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
};

const Stepper = ({ steps, current, onStepClick }) => {
  const t = useT();
  const currentIndex = steps.findIndex((id) => id === current);

  return (
    <div
      className={`grid shrink-0 border-b border-[#E4E7EC] px-4 sm:px-6`}
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((id, index) => {
        const active = id === current;
        const passed = index < currentIndex;

        return (
          <button
            key={id}
            type="button"
            onClick={() => (passed || active ? onStepClick(id) : undefined)}
            disabled={!passed && !active}
            className={`border-b-2 py-3 text-center text-[12px] font-semibold transition-colors sm:text-[13px] ${
              active
                ? 'border-primary text-primary'
                : passed
                  ? 'border-green-primary text-green-primary hover:opacity-80'
                  : 'cursor-default border-transparent text-[#98A2B3]'
            }`}
          >
            {t(`supplier.adModal.steps.${id}`)}
          </button>
        );
      })}
    </div>
  );
};

const CategoryBadge = ({ categoryId }) => {
  const t = useT();
  const Icon = CATEGORY_ICONS[categoryId] || Tag;

  return (
    <span className="inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-[13px] font-semibold text-primary sm:text-[14px]">
      <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
      {t(`supplier.adModal.categories.${categoryId}.label`)}
    </span>
  );
};

const TypeStep = ({ categoryId, onSelect }) => {
  const t = useT();
  return (
  <div className="space-y-4">
    <h3 className="text-[15px] font-bold text-deep-blue sm:text-[16px]">{t('supplier.adModal.categoryTitle')}</h3>

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {AD_CATEGORIES.map((item) => {
        const Icon = CATEGORY_ICONS[item.id] || Tag;
        const selected = categoryId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`rounded-xl border p-4 text-left transition-colors ${
              selected
                ? 'border-primary bg-secondary/60'
                : 'border-[#E4E7EC] bg-white hover:border-[#D0D5DD]'
            }`}
          >
            <Icon
              className={`mb-3 h-6 w-6 ${selected ? 'text-primary' : 'text-[#64748B]'}`}
              strokeWidth={1.8}
            />
            <p
              className={`text-[14px] font-bold sm:text-[15px] ${
                selected ? 'text-primary' : 'text-deep-blue'
              }`}
            >
              {t(`supplier.adModal.categories.${item.id}.label`)}
            </p>
            <p
              className={`mt-1 text-[12px] leading-relaxed sm:text-[13px] ${
                selected ? 'text-primary/80' : 'text-[#64748B]'
              }`}
            >
              {t(`supplier.adModal.categories.${item.id}.description`)}
            </p>
          </button>
        );
      })}
    </div>
  </div>
  );
};

const DetailsStep = ({
  categoryId,
  form,
  onChange,
  loadingDestinations,
  destinationOptions,
}) => {
  const t = useT();
  const isWebinar = categoryId === 'webinar';
  const destinationConfig = destinationCopy(t, categoryId);
  const internalOptions =
    categoryId === 'product' ? destinationOptions.products : destinationOptions.posts;

  return (
    <div className="space-y-4">
      <CategoryBadge categoryId={categoryId} />

      <div>
        <FormLabel htmlFor="ad-title" className="sm:text-[14px]">
          {t('supplier.adModal.titleLabel')} <span className="text-pink-light">*</span>
        </FormLabel>
        <Input
          id="ad-title"
          type="text"
          value={form.title}
          onChange={(e) => onChange('title', e.target.value)}
          placeholder={
            isWebinar
              ? t('supplier.adModal.webinarTitlePlaceholder')
              : t('supplier.adModal.titlePlaceholder')
          }
          className="sm:text-[15px]"
        />
      </div>

      {isWebinar ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <FormLabel htmlFor="event-date" className="sm:text-[14px]">
                {t('supplier.adModal.eventDate')} <span className="text-pink-light">*</span>
              </FormLabel>
              <Input
                id="event-date"
                type="date"
                value={form.eventDate}
                onChange={(e) => onChange('eventDate', e.target.value)}
                className="sm:text-[15px]"
              />
            </div>
            <div>
              <FormLabel htmlFor="event-time" className="sm:text-[14px]">
                {t('supplier.adModal.eventTime')} <span className="text-pink-light">*</span>
              </FormLabel>
              <Input
                id="event-time"
                type="time"
                value={form.eventTime}
                onChange={(e) => onChange('eventTime', e.target.value)}
                className="sm:text-[15px]"
              />
            </div>
          </div>
          <div>
            <FormLabel htmlFor="location" className="sm:text-[14px]">
              {t('supplier.adModal.location')}
            </FormLabel>
            <Input
              id="location"
              type="text"
              value={form.location}
              onChange={(e) => onChange('location', e.target.value)}
              placeholder={t('supplier.adModal.locationPlaceholder')}
              className="sm:text-[15px]"
            />
          </div>
          <div>
            <FormLabel htmlFor="price" className="sm:text-[14px]">
              {t('supplier.adModal.price')}
            </FormLabel>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-medium text-[#64748B]">
                $
              </span>
              <Input
                id="price"
                type="text"
                value={form.price}
                onChange={(e) => onChange('price', e.target.value)}
                placeholder="60"
                className="sm:text-[15px] pl-8"
              />
            </div>
          </div>
          <div>
            <FormLabel htmlFor="organizer" className="sm:text-[14px]">
              {t('supplier.adModal.organizer')}
            </FormLabel>
            <Input
              id="organizer"
              type="text"
              value={form.organizer}
              onChange={(e) => onChange('organizer', e.target.value)}
              placeholder="BioLab Corp"
              className="sm:text-[15px]"
            />
          </div>
        </>
      ) : null}

      {categoryId === 'service' ? (
        <div>
          <FormLabel htmlFor="contact" className="sm:text-[14px]">
            {t('supplier.adModal.contact')}
          </FormLabel>
          <Input
            id="contact"
            type="text"
            value={form.contact}
            onChange={(e) => onChange('contact', e.target.value)}
            placeholder="email@company.com / +353 1 234 5678"
            className="sm:text-[15px]"
          />
        </div>
      ) : null}

      {(categoryId === 'product' || categoryId === 'promo') && (
        <div>
          <FormLabel htmlFor="price" className="sm:text-[14px]">
            {categoryId === 'promo' ? t('supplier.adModal.offerPrice') : t('supplier.adModal.priceEuro')}
          </FormLabel>
          <Input
            id="price"
            type="text"
            value={form.price}
            onChange={(e) => onChange('price', e.target.value)}
            placeholder={categoryId === 'product' ? t('supplier.adModal.productPricePlaceholder') : '60'}
            className="sm:text-[15px]"
          />
        </div>
      )}

      <div>
        <FormLabel htmlFor="description" className="sm:text-[14px]">
          {t('supplier.adModal.description')} <span className="text-pink-light">*</span>
        </FormLabel>
        <RichTextArea
          id="description"
          value={form.description}
          onChange={(next) => onChange('description', next)}
          rows={5}
          maxLength={5000}
          placeholder={
            isWebinar
              ? t('supplier.adModal.webinarDescriptionPlaceholder')
              : t('supplier.adModal.descriptionPlaceholder')
          }
        />
      </div>

      <div className="space-y-3 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-4">
        <FormLabel as="p" className="mb-0 sm:text-[14px]">
          {t('supplier.adModal.destinationTitle')} <span className="text-pink-light">*</span>
        </FormLabel>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[14px] text-deep-blue">
            <input
              type="radio"
              name="destination-mode"
              value="INTERNAL"
              checked={form.destinationMode === 'INTERNAL'}
              onChange={(e) => {
                onChange('destinationMode', e.target.value);
                onChange('destinationUrl', '');
              }}
            />
            {destinationConfig.internalLabel}
          </label>
          <label className="flex items-center gap-2 text-[14px] text-deep-blue">
            <input
              type="radio"
              name="destination-mode"
              value="EXTERNAL"
              checked={form.destinationMode === 'EXTERNAL'}
              onChange={(e) => {
                onChange('destinationMode', e.target.value);
                onChange('destinationResourceId', '');
              }}
            />
            {destinationConfig.externalLabel}
          </label>
        </div>

        {form.destinationMode === 'INTERNAL' ? (
          categoryId === 'service' ? (
            <p className="text-[13px] text-[#64748B]">
              {t('supplier.adModal.serviceProfileHint')}
            </p>
          ) : (
            <div>
              <FormLabel htmlFor="destination-resource" className="sm:text-[14px]">
                {t('supplier.adModal.selectResource', { label: destinationConfig.resourceLabel })}
              </FormLabel>
              <Select
                id="destination-resource"
                value={form.destinationResourceId}
                onChange={(e) => onChange('destinationResourceId', e.target.value)}
                disabled={loadingDestinations}
                options={[
                  {
                    value: '',
                    label: loadingDestinations
                      ? t('supplier.adModal.loadingOptions')
                      : destinationConfig.resourcePlaceholder,
                  },
                  ...internalOptions,
                ]}
                className="sm:text-[15px]"
              />
            </div>
          )
        ) : null}

        {form.destinationMode === 'EXTERNAL' ? (
          <div>
            <FormLabel htmlFor="destination-url" className="sm:text-[14px]">
              {destinationConfig.externalLabel}
            </FormLabel>
            <Input
              id="destination-url"
              type="url"
              value={form.destinationUrl}
              onChange={(e) => onChange('destinationUrl', e.target.value)}
              placeholder="https://example.com"
              className="sm:text-[15px]"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};

const MediaStep = ({ imageName, videoName, imageUrl, uploading, onSelect, onRemove }) => {
  const t = useT();
  return (
  <div className="space-y-5">
    <div>
      <h3 className="text-[15px] font-bold text-deep-blue sm:text-[16px]">{t('supplier.adModal.uploadMedia')}</h3>
      <p className="mt-1 text-[13px] text-[#64748B] sm:text-[14px]">
        {t('supplier.adModal.uploadMediaHint')}
      </p>
    </div>

    {imageUrl ? (
      <div className="flex items-center gap-3 rounded-xl border border-[#E4E7EC] bg-white p-3">
        <img
          src={imageUrl}
          alt={imageName || t('supplier.adModal.imageAlt')}
          className="h-16 w-24 shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold text-deep-blue">{imageName || t('supplier.adModal.uploadedImage')}</p>
          <p className="text-[12px] text-green-primary">{t('supplier.adModal.uploaded')}</p>
        </div>
        <button
          type="button"
          onClick={() => onRemove('image')}
          className="shrink-0 rounded-lg px-2 py-1 text-[13px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
        >
          {t('supplier.adModal.remove')}
        </button>
      </div>
    ) : (
      <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#D0D5DD] bg-[#F9FAFB] px-4 py-10 text-center hover:border-primary hover:bg-secondary/20">
        <ImageIcon className="h-8 w-8 text-[#98A2B3]" />
        <span className="text-[14px] font-semibold text-deep-blue sm:text-[15px]">
          {uploading.image ? t('supplier.adModal.uploading') : t('supplier.adModal.dropImages')}
        </span>
        <span className="text-[12px] text-[#98A2B3] sm:text-[13px]">
          {t('supplier.adModal.imageHint')}
        </span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          disabled={uploading.image}
          onChange={(event) => {
            onSelect('image', event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </label>
    )}

    <div>
      <FormLabel as="p" className="sm:text-[14px] mb-2">{t('supplier.adModal.videoOptional')}</FormLabel>
      {videoName ? (
        <div className="flex items-center gap-3 rounded-xl border border-[#E4E7EC] bg-white px-4 py-4">
          <Video className="h-5 w-5 shrink-0 text-green-primary" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-deep-blue">{videoName}</p>
            <p className="text-[12px] text-green-primary">{t('supplier.adModal.uploaded')}</p>
          </div>
          <button
            type="button"
            onClick={() => onRemove('video')}
            className="shrink-0 rounded-lg px-2 py-1 text-[13px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
          >
            {t('supplier.adModal.remove')}
          </button>
        </div>
      ) : (
        <label className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[#E4E7EC] bg-white px-4 py-4 hover:border-primary hover:bg-secondary/10">
          <Video className="h-5 w-5 shrink-0 text-[#98A2B3]" />
          <div className="min-w-0 text-left">
            <p className="text-[14px] font-semibold text-deep-blue sm:text-[15px]">
              {uploading.video ? t('supplier.adModal.uploading') : t('supplier.adModal.addVideo')}
            </p>
            <p className="text-[12px] text-[#98A2B3] sm:text-[13px]">{t('supplier.adModal.videoHint')}</p>
          </div>
          <input
            type="file"
            accept="video/mp4,video/quicktime"
            className="sr-only"
            disabled={uploading.video}
            onChange={(event) => {
              onSelect('video', event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
      )}
    </div>
  </div>
  );
};

const DurationStep = ({ tiers, selected, loading, error, onRetry, onSelect }) => {
  const t = useT();
  const header = (
    <div>
      <h3 className="text-[15px] font-bold text-deep-blue sm:text-[16px] lg:text-[17px]">
        {t('supplier.adModal.durationTitle')}
      </h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-[#64748B] sm:text-[14px] lg:text-[15px]">
        {t('supplier.adModal.durationHint')}
      </p>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        {header}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-[168px] animate-pulse rounded-xl bg-[#F3F4F6]" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !tiers.length) {
    return (
      <div className="space-y-5">
        {header}
        <div className="flex flex-col items-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-6 text-center">
          <p className="text-[13px] text-[#DC2626] sm:text-[14px]">
            {error || t('supplier.adModal.noDurations')}
          </p>
          <button type="button" onClick={onRetry} className={panelSecondaryBtn}>
            <RefreshCw className="mr-1.5 inline h-4 w-4" />
            {t('supplier.adModal.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {header}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {tiers.map((tier) => {
          const active = selected?.id === tier.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => onSelect(tier.id)}
              className={`relative rounded-xl border px-3 pb-4 pt-5 text-center transition-colors sm:px-4 sm:pb-5 sm:pt-6 ${
                active
                  ? 'border-2 border-green-primary bg-green-secondary/40'
                  : 'border border-[#E4E7EC] bg-white hover:border-[#D0D5DD]'
              }`}
            >
              {tier.popular ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-green-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white sm:text-[11px]">
                  {t('supplier.adModal.mostPopular')}
                </span>
              ) : null}

              <p
                className={`text-[28px] font-bold leading-none sm:text-[32px] lg:text-[36px] ${
                  active ? 'text-green-primary' : 'text-deep-blue'
                }`}
              >
                {tier.days}
              </p>
              <p
                className={`mt-1 text-[13px] font-medium sm:text-[14px] lg:text-[15px] ${
                  active ? 'text-green-primary' : 'text-[#64748B]'
                }`}
              >
                {t('supplier.adModal.days')}
              </p>
              <p
                className={`mt-3 text-[20px] font-bold sm:text-[22px] lg:text-[24px] ${
                  active ? 'text-green-primary' : 'text-deep-blue'
                }`}
              >
                {tier.priceLabel}
              </p>
              <p
                className={`mt-3 text-[11px] leading-snug sm:text-[12px] lg:text-[13px] ${
                  active ? 'text-green-primary/80' : 'text-[#98A2B3]'
                }`}
              >
                {t('supplier.adModal.estimateRange', { start: tier.startDate, end: tier.endDate })}
              </p>
            </button>
          );
        })}
      </div>

      {selected ? (
        <div className="rounded-xl border border-pink-secondary/60 bg-pink-secondary/25 px-4 py-4 sm:px-5">
          <p className="text-[14px] font-bold text-pink-light sm:text-[15px]">{t('supplier.adModal.summary')}</p>
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <DurationSummaryItem label={t('supplier.adModal.duration')} value={t('supplier.adModal.durationCount', { count: selected.days })} />
            <DurationSummaryItem label={t('supplier.adModal.estStart')} value={selected.startDate} />
            <DurationSummaryItem label={t('supplier.adModal.estEnd')} value={selected.endDate} />
            <DurationSummaryItem label={t('supplier.adModal.totalPrice')} value={selected.priceLabel} />
          </div>
          <EstimateNote days={selected.days} />
        </div>
      ) : null}
    </div>
  );
};

const EstimateNote = ({ days, className = 'mt-3 text-pink-light/80' }) => {
  const t = useT();
  return (
  <p className={`flex items-start gap-1.5 text-[12px] leading-relaxed sm:text-[13px] ${className}`}>
    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    {t('supplier.adModal.estimateNote', { days })}
  </p>
  );
};

const DurationSummaryItem = ({ label, value }) => (
  <div>
    <p className="text-[12px] font-medium text-pink-light/80 sm:text-[13px]">{label}</p>
    <p className="mt-0.5 text-[14px] font-bold text-pink-light sm:text-[15px] lg:text-[16px]">{value}</p>
  </div>
);

const PaymentStep = ({ total }) => {
  const t = useT();
  return (
  <div className="space-y-4">
    <p className="text-[14px] text-[#64748B] sm:text-[15px]">
      {t('supplier.adModal.paymentIntro')}
    </p>
    <div className="rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] p-4">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-[#64748B]">{t('supplier.adModal.advertisingFee')}</p>
        <p className="text-[24px] font-bold text-deep-blue">{total}</p>
      </div>
    </div>
    <div className="flex items-start gap-2 rounded-lg border border-[#E4E7EC] bg-white px-3 py-3">
      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-green-primary" />
      <p className="text-[13px] leading-relaxed text-[#64748B]">
        {t('supplier.adModal.stripeNote')}
      </p>
    </div>
  </div>
  );
};

const SuccessStep = ({ ad, category, duration, onFinish }) => {
  const t = useT();
  return (
  <>
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-secondary text-green-primary">
          <CheckCircle2 className="h-9 w-9" strokeWidth={2} />
        </div>
        <h3 className="mt-4 text-[20px] font-bold text-deep-blue sm:text-[22px]">{t('supplier.adModal.updatedTitle')}</h3>
        <p className="mt-2 text-[14px] text-[#64748B] sm:text-[15px]">
          {t('supplier.adModal.updatedBody')}
        </p>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-[#E4E7EC] bg-[#F9FAFB]">
        <div className="flex items-start justify-between gap-3 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <p className="text-[15px] font-bold text-deep-blue sm:text-[16px]">{ad.title}</p>
            <p className="mt-0.5 text-[13px] text-[#64748B] sm:text-[14px]">{category}</p>
          </div>
          <StatusBadge status="Pending" label={t('supplier.adModal.pendingReview')} />
        </div>
        <div className="grid grid-cols-3 gap-3 border-t border-[#E4E7EC] px-4 py-4 sm:px-5">
          <SuccessDetailItem
            label={t('supplier.adModal.duration')}
            value={duration ? t('supplier.adModal.durationCount', { count: duration.days }) : undefined}
          />
          <SuccessDetailItem label={t('supplier.adModal.estStartShort')} value={duration?.startDate} />
          <SuccessDetailItem label={t('supplier.adModal.estEndShort')} value={duration?.endDate} />
        </div>
        {duration ? (
          <div className="border-t border-[#E4E7EC] px-4 py-3 sm:px-5">
            <EstimateNote days={duration.days} className="text-[#64748B]" />
          </div>
        ) : null}
      </div>

      <div className="mt-5 space-y-2">
        <StatusRow icon={Check} label={t('supplier.adModal.paymentConfirmed')} done />
        <StatusRow icon={Clock} label={t('supplier.adModal.pendingAdmin')} active />
        <StatusRow label={t('supplier.adModal.approvedLive')} />
      </div>

      <p className="mt-5 text-center text-[12px] leading-relaxed text-[#64748B] sm:text-[13px]">
        {t('supplier.adModal.reviewNotice')}
      </p>
    </div>

    <div className="shrink-0 border-t border-[#E4E7EC] px-4 py-4 sm:px-6">
      <button type="button" onClick={onFinish} className={`${panelPrimaryBtn} w-full py-3`}>
        {t('supplier.adModal.goToAds')}
      </button>
    </div>
  </>
  );
};

const SuccessDetailItem = ({ label, value }) => (
  <div>
    <p className="text-[11px] font-medium uppercase tracking-wide text-[#98A2B3] sm:text-[12px]">
      {label}
    </p>
    <p className="mt-1 text-[14px] font-bold text-deep-blue sm:text-[15px]">{value}</p>
  </div>
);

const StatusRow = ({ icon: Icon, label, done = false, active = false }) => (
  <div
    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${
      done ? 'bg-green-secondary/40' : active ? 'bg-secondary/40' : 'bg-[#F9FAFB]'
    }`}
  >
    <div
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
        done ? 'bg-green-primary text-white' : active ? 'bg-primary text-white' : 'border border-[#E4E7EC] bg-white'
      }`}
    >
      {Icon ? <Icon className="h-4 w-4" /> : null}
    </div>
    <span className="text-[13px] font-medium text-deep-blue sm:text-[14px]">{label}</span>
  </div>
);

export default CreateAdModal;
