import { Link } from 'react-router';
import { BarChart3, FlaskConical, Mail, Users } from 'lucide-react';
import logoMark from '@/assets/logo-01.png';
import defaultHeroImage from '@/assets/left-031.png';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { useT } from '@/i18n';
import { CONTACT_PATH } from '@/modules/public/contact';

const FEATURES = [
  { icon: FlaskConical, label: 'Explore Labs' },
  { icon: Users, label: 'Collaborate' },
  { icon: BarChart3, label: 'Grow Together' },
];

/** Desktop brand column shared by the login and register screens. */
const AuthBrandPanel = ({
  image = defaultHeroImage,
  imageWidth = 1710,
  imageHeight = 855,
}) => {
  const t = useT();

  return (
  <aside className="relative hidden w-[50%] overflow-hidden bg-deep-blue lg:sticky lg:top-0 lg:block lg:h-screen">
    {/* Background Image */}
    <OptimizedImage
      src={image}
      alt=""
      aria-hidden="true"
      width={imageWidth}
      height={imageHeight}
      priority
      className="absolute inset-0 h-full w-full object-cover object-right"
    />

    {/* Smooth Dark Overlays for Readability */}
    <div className="absolute inset-0 bg-gradient-to-r from-deep-blue via-deep-blue/70 to-deep-blue/20" />
    {/* <div className="absolute inset-0 bg-gradient-to-b from-deep-blue/90 via-transparent to-deep-blue/40" /> */}

    <div className="relative z-10 flex h-full flex-col justify-between px-10 py-10 xl:px-14 xl:py-12">
      {/* Brand Logo */}
      <div className="flex items-center gap-2.5">
        <OptimizedImage
          src={logoMark}
          alt="Lab Unity"
          width={1024}
          height={1024}
          priority
          className="h-11 w-11 object-contain"
        />
        <span className="text-[22px] tracking-[-0.02em] text-white">
          <strong className="font-bold">Lab</strong>{' '}
          <span className="font-normal text-white/90">Unity</span>
        </span>
      </div>

      {/* Main Hero Copy */}
      <div className="max-w-[460px]">
        <h2 className="text-[40px] font-bold leading-[1.12] tracking-[-0.03em] text-white xl:text-[50px]">
          Connect with
          <br />
          labs that move
          <br />
          <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-teal-300 bg-clip-text text-transparent">
            science forward.
          </span>
        </h2>

        <p className="mt-5 max-w-[380px] text-[15px] leading-relaxed text-white/75 xl:text-[16px]">
          Share data, find collaborators, and grow your network — all in one place.
        </p>

        {/* Clean, Single-Row Minimal Feature Strip (No heavy box/grid) */}
        <div className="mt-8 inline-flex overflow-hidden rounded-full border border-white/15 bg-white/10 backdrop-blur-sm">
          {FEATURES.map((feature, index) => {
            const FeatureIcon = feature.icon;
            return (
              <div
                key={feature.label}
                className={`flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-white/90 ${
                  index > 0 ? 'border-l border-white/15' : ''
                }`}
              >
                <FeatureIcon className="h-4 w-4 text-[#7ec4f0]" strokeWidth={2.1} aria-hidden="true" />
                {feature.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div>
        <p className=" flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-white/55 sm:text-[14px]">
          <Mail className="h-4 w-4 text-white/45" strokeWidth={2.2} aria-hidden="true" />
          {t('auth.login.questions')}
          <Link to={CONTACT_PATH} className="font-medium text-[#7ec4f0] hover:underline">
            {t('auth.shared.contactUs')}
          </Link>
        </p>
        <p className="text-xs text-white/45 mt-2">
          © {new Date().getFullYear()} Lab Unity. All rights reserved.
        </p>
      </div>
    </div>
  </aside>
  );
};

export default AuthBrandPanel;