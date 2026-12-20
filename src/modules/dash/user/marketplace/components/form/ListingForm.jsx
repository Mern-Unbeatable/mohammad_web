import { conditions, years } from '@/modules/dash/user/data/marketplace';
import { DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH } from '../../constant/constants';
import { LISTING_CATEGORY_OPTIONS, listingSubmitLabel } from '../../utils/listingForm';
import PhotoPicker from './PhotoPicker';
import SelectField from './SelectField';
import { FormLabel, Input, Textarea } from '@/components/form-controls';
import { knownLabel, useT } from '@/i18n';

const SUBMIT_KEYS = {
  'Uploading photos…': 'dash.marketplace.uploadingPhotos',
  'Publishing…': 'dash.marketplace.publishing',
  'Saving…': 'dash.marketplace.saving',
  'Save changes': 'dash.marketplace.saveChanges',
  'Publish listing': 'dash.marketplace.publish',
};

const ListingForm = ({
  form,
  update,
  onSubmit,
  busy,
  saving,
  uploading,
  isEdit,
  seller,
  photos,
  onPickPhotos,
  onRemovePhoto,
}) => {
  const t = useT();
  const submitLabel = listingSubmitLabel({ uploading, saving, isEdit });

  return (
  <form onSubmit={onSubmit} className="space-y-4 p-5 sm:p-6">
    <div>
      <FormLabel htmlFor="title">
        {t('dash.marketplace.productName')}
      </FormLabel>
      <Input
        id="title"
        type="text"
        value={form.title}
        onChange={update('title')}
        placeholder={t('dash.marketplace.productPlaceholder')}
        maxLength={TITLE_MAX_LENGTH}
        required
        disabled={busy}
      />
    </div>

    <div>
      <FormLabel htmlFor="description">
        {t('dash.marketplace.description')}
      </FormLabel>
      <Textarea
        id="description"
        value={form.description}
        onChange={update('description')}
        rows={4}
        placeholder={t('dash.marketplace.descriptionPlaceholder')}
        className="resize-y"
        maxLength={DESCRIPTION_MAX_LENGTH}
        required
        disabled={busy}
      />
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <SelectField
        id="category"
        label={t('dash.marketplace.category')}
        value={form.category}
        onChange={update('category')}
        options={LISTING_CATEGORY_OPTIONS}
        disabled={busy}
        formatOption={(item) => knownLabel(t, 'dash.marketplace.categories', item)}
      />
      <SelectField
        id="condition"
        label={t('dash.marketplace.condition')}
        value={form.condition}
        onChange={update('condition')}
        options={conditions}
        disabled={busy}
        formatOption={(item) => knownLabel(t, 'dash.marketplace.conditions', item)}
      />
      <SelectField
        id="year"
        label={t('dash.common.year')}
        value={form.year}
        onChange={update('year')}
        options={years}
        disabled={busy}
        extraOption={
          !years.includes(String(form.year)) && form.year ? (
            <option value={form.year}>{form.year}</option>
          ) : null
        }
      />
      <div>
        <FormLabel htmlFor="price">
          {t('dash.marketplace.price')}
        </FormLabel>
        <Input
          id="price"
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={update('price')}
          placeholder="1850"
          required
          disabled={busy}
        />
      </div>
    </div>

    <PhotoPicker photos={photos} onPick={onPickPhotos} onRemove={onRemovePhoto} disabled={busy} />

    <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-3 text-[13px] text-[#64748B]">
      <span className="font-semibold text-deep-blue">{t('dash.marketplace.sellerInfo')}</span>{' '}
      {seller.name} · {seller.company} · {seller.location || '—'}
    </div>

    <div className="flex justify-end pt-2">
      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-primary px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#066BB0] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {SUBMIT_KEYS[submitLabel] ? t(SUBMIT_KEYS[submitLabel]) : submitLabel}
      </button>
    </div>
  </form>
  );
};

export default ListingForm;
