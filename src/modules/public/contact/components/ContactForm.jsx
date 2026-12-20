import {
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { FormLabel, Input, Textarea } from '@/components/form-controls';
import { useT } from '@/i18n';
import SelectField from '@/modules/auth/register/components/SelectField';
import { useContactForm } from '../hooks/useContactForm';
import { INQUIRY_OPTIONS, MESSAGE_MAX_LENGTH } from '../constant/constants';

const OptionalTag = () => {
  const t = useT();
  return <span className="font-normal text-[#98A2B3]"> ({t('contact.form.optional')})</span>;
};

const FieldIcon = ({ icon: Icon }) => (
  <Icon className="mr-1.5 inline h-3.5 w-3.5 text-slate-400" strokeWidth={2.25} aria-hidden="true" />
);

const SentState = ({ onSendAnother }) => {
  const t = useT();
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
        <CheckCircle2 className="h-6 w-6 text-green-600" strokeWidth={2.2} />
      </span>
      <h2 className="mt-4 text-[20px] font-bold text-deep-blue">{t('contact.sent.title')}</h2>
      <p className="mt-2 max-w-[360px] text-[15px] leading-[1.6] text-[#64748B]">
        {t('contact.sent.body')}
      </p>
      <button
        type="button"
        onClick={onSendAnother}
        className="mt-6 text-[14px] font-semibold text-primary hover:underline"
      >
        {t('contact.sent.sendAnother')}
      </button>
    </div>
  );
};

const ContactForm = () => {
  const t = useT();
  const { values, sending, sent, onChange, onSubmit, onSendAnother } = useContactForm();

  if (sent) return <SentState onSendAnother={onSendAnother} />;

  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/10">
          <MessageSquare className="h-[18px] w-[18px]" strokeWidth={2.25} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-[16px] font-semibold text-deep-blue">{t('contact.form.title')}</h2>
          <p className="text-[13px] text-slate-500">{t('contact.form.subtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <FormLabel variant="auth" htmlFor="contact-fullName">
            <FieldIcon icon={User} />
            {t('contact.form.fullName')}
          </FormLabel>
          <Input
            variant="auth"
            id="contact-fullName"
            value={values.fullName}
            onChange={onChange('fullName')}
            placeholder={t('contact.form.fullNamePlaceholder')}
            maxLength={120}
            autoComplete="name"
            disabled={sending}
            required
          />
        </div>
        <div>
          <FormLabel variant="auth" htmlFor="contact-email">
            <FieldIcon icon={Mail} />
            {t('contact.form.email')}
          </FormLabel>
          <Input
            variant="auth"
            id="contact-email"
            type="email"
            value={values.email}
            onChange={onChange('email')}
            placeholder={t('contact.form.emailPlaceholder')}
            maxLength={254}
            autoComplete="email"
            disabled={sending}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <FormLabel variant="auth" htmlFor="contact-phone">
            <FieldIcon icon={Phone} />
            {t('contact.form.phone')}
            <OptionalTag />
          </FormLabel>
          <Input
            variant="auth"
            id="contact-phone"
            type="tel"
            value={values.phone}
            onChange={onChange('phone')}
            placeholder="+32 123 45 67 89"
            maxLength={40}
            autoComplete="tel"
            disabled={sending}
          />
        </div>
        <div>
          <FormLabel variant="auth" htmlFor="contact-company">
            <FieldIcon icon={Building2} />
            {t('contact.form.company')}
            <OptionalTag />
          </FormLabel>
          <Input
            variant="auth"
            id="contact-company"
            value={values.company}
            onChange={onChange('company')}
            placeholder={t('contact.form.companyPlaceholder')}
            maxLength={160}
            autoComplete="organization"
            disabled={sending}
          />
        </div>
      </div>

      <SelectField
        id="contact-inquiryType"
        label={t('contact.form.inquiryType')}
        value={values.inquiryType}
        onChange={onChange('inquiryType')}
        disabled={sending}
      >
        {INQUIRY_OPTIONS.map(({ value, labelKey }) => (
          <option key={value} value={value}>
            {t(labelKey)}
          </option>
        ))}
      </SelectField>

      <div>
        <FormLabel variant="auth" htmlFor="contact-message">
          <FieldIcon icon={MessageSquare} />
          {t('contact.form.message')}
        </FormLabel>
        <Textarea
          variant="auth"
          id="contact-message"
          rows={6}
          value={values.message}
          onChange={onChange('message')}
          placeholder={t('contact.form.messagePlaceholder')}
          maxLength={MESSAGE_MAX_LENGTH}
          className="resize-none"
          disabled={sending}
          required
        />
      </div>

      <button
        type="submit"
        disabled={sending}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {sending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {t('contact.form.sending')}
          </>
        ) : (
          <>
            <Send className="h-4 w-4" strokeWidth={2.25} />
            {t('contact.form.submit')}
          </>
        )}
      </button>
    </form>
  );
};

export default ContactForm;
