import { useT } from '@/i18n';
import DocumentMeta from '@/modules/public/general/components/DocumentMeta';
import HeroSection from '../components/sections/HeroSection';
import FeaturesSection from '../components/sections/FeaturesSection';
import EcosystemSection from '../components/sections/EcosystemSection';
import CtaSection from '../components/sections/CtaSection';

const HomeView = () => {
  const t = useT();
  return (
    <div>
      <DocumentMeta
        title={t('home.hero.badge')}
        description={t('home.hero.body')}
        canonicalPath="/"
      />
      <HeroSection />
      <FeaturesSection />
      <EcosystemSection />
      <CtaSection />
    </div>
  );
};

export default HomeView;
