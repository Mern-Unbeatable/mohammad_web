import Card from '@/components/ui/Card';
import { FormField, Input, Select, Textarea } from '@/components/form-controls';
import ProfileMediaHeader from './ProfileMediaHeader';

/** Edit-profile form. Controlled: `values` + `onChange(key, value)`; also used by the supplier profile page. */
const ProfileSetupForm = ({
  values,
  onChange,
  onSubmit,
  onUploadAvatar,
  onUploadCover,
  uploading = false,
  countries = [],
  submitLabel = 'Save and Start Networking',
  title = 'Set up your professional profile',
  subtitle = 'This is what laboratories, suppliers and recruiters will see.',
  submitDisabled = false,
}) => {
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
          <FormField label="First Name" htmlFor="firstName">
            <Input type="text" {...bind('firstName')} required />
          </FormField>
          <FormField label="Last Name" htmlFor="lastName">
            <Input type="text" {...bind('lastName')} required />
          </FormField>
        </div>

        <FormField label="Job Title / Position" htmlFor="title">
          <Input type="text" {...bind('title')} required />
        </FormField>

        <FormField label="Company / Laboratory Name" htmlFor="company">
          <Input type="text" {...bind('company')} required />
        </FormField>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Country" htmlFor="country">
            <Select {...bind('country')} required>
              {values.country ? null : (
                <option value="" disabled>
                  Select a country
                </option>
              )}
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="City" htmlFor="city">
            <Input
              type="text"
              {...bind('city')}
              maxLength={80}
              placeholder="e.g. Brussels"
              autoComplete="address-level2"
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Email" htmlFor="email">
            <Input
              id="email"
              type="email"
              value={values.email ?? ''}
              readOnly
              className="cursor-not-allowed bg-[#F9FAFB] text-[#64748B]"
              title="Email cannot be changed here"
            />
          </FormField>
          <FormField label="Phone number" htmlFor="phone">
            <Input type="tel" {...bind('phone')} required />
          </FormField>
        </div>

        <FormField label="Professional information" htmlFor="about">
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
