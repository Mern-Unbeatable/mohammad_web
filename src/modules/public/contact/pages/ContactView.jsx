import Container from '@/components/ui/Container';
import { useT } from '@/i18n';
import DocumentMeta from '@/modules/public/general/components/DocumentMeta';
import ContactHero from '../components/ContactHero';
import ContactForm from '../components/ContactForm';
import { CONTACT_PATH } from '../constant/constants';

const ContactView = () => {
  const t = useT();
  return (
  <div className="flex-1">
    <DocumentMeta
      title={t('contact.hero.title')}
      description={t('contact.hero.body')}
      canonicalPath={CONTACT_PATH}
    />
    <ContactHero />

    <section className="bg-white py-14 lg:py-20">
      <Container className="max-w-[720px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <ContactForm />
        </div>
      </Container>
    </section>
  </div>
  );
};

export default ContactView;
