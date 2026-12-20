import Card from '@/components/ui/Card';
import { FormField, Input, Select, Textarea } from '@/components/form-controls';
import ProfileMediaHeader from './ProfileMediaHeader';
import { knownLabel, useT } from '@/i18n';

/** Edit-profile form. Controlled: `values` + `onChange(key, value)`; also used by the supplier profile page. */
const ProfileSetupForm = ({
  values,
  onChange,
  onSubmit,
  onUploadAvatar,
  onUploadCover,
  uploading = false,
  countries = [],
  submitLabel,
  title,
  subtitle,
  submitDisabled = false,
}) => {
  const t = useT();
  title ??= t('dash.profile.setupTitle');
  subtitle ??= t('dash.profile.setupSubtitle');
  submitLabel ??= t('dash.profile.saveStart');
  const bind = (key) => ({
    id: key,
    value: values[key] ?? '',
    onChange: (e) => onChange(key, e.target.value),
  });

  return (
    <Card>
      <ProfileMediaHeader
        values={values}
        title={title}
        subtitle={subtitle}
        onUploadAvatar={onUploadAvatar}
        onUploadCover={onUploadCover}
        uploading={uploading}
      />

      <form onSubmit={onSubmit} className="space-y-5 px-5 py-6 sm:px-8 sm:py-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label={t('dash.profile.firstName')} htmlFor="firstName">
            <Input type="text" {...bind('firstName')} required />
          </FormField>
          <FormField label={t('dash.profile.lastName')} htmlFor="lastName">
            <Input type="text" {...bind('lastName')} required />
          </FormField>
        </div>

        <FormField label={t('dash.profile.jobTitle')} htmlFor="title">
          <Input type="text" {...bind('title')} required />
        </FormField>

        <FormField label={t('dash.profile.company')} htmlFor="company">
          <Input type="text" {...bind('company')} required />
        </FormField>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label={t('dash.profile.country')} htmlFor="country">
            <Select {...bind('country')} required>
              {values.country ? null : (
                <option value="" disabled>
                  {t('dash.profile.selectCountry')}
                </option>
              )}
              {countries.map((country) => (
                <option key={country} value={country}>
                  {knownLabel(t, 'dash.profile.countries', country)}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label={t('dash.profile.city')} htmlFor="city">
            <Input
              type="text"
              {...bind('city')}
              maxLength={80}
              placeholder={t('dash.profile.cityPlaceholder')}
              autoComplete="address-level2"
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label={t('dash.common.email')} htmlFor="email">
            <Input
              id="email"
              type="email"
              value={values.email ?? ''}
              readOnly
              className="cursor-not-allowed bg-[#F9FAFB] text-[#64748B]"
              title={t('dash.profile.emailLocked')}
            />
          </FormField>
          <FormField label={t('dash.profile.phone')} htmlFor="phone">
            <Input type="tel" {...bind('phone')} required />
          </FormField>
        </div>

        <FormField label={t('dash.profile.professional')} htmlFor="about">
          <Textarea rows={5} {...bind('about')} className="resize-y" required />
        </FormField>

        <button
          type="submit"
          disabled={submitDisabled || uploading}
          className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#066BB0] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitLabel}
        </button>
      </form>
    </Card>
  );
};

export default ProfileSetupForm;
