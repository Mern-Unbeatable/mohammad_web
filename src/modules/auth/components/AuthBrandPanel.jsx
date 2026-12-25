import { BarChart3, FlaskConical, Users } from 'lucide-react';
import logoMark from '@/assets/logo-01.png';
import defaultHeroImage from '@/assets/auth-left-01.jpeg';

const FEATURES = [
  { icon: FlaskConical, label: 'Explore Labs' },
  { icon: Users, label: 'Collaborate' },
  { icon: BarChart3, label: 'Grow Together' },
];

/** Desktop brand column shared by the login and register screens. */
const AuthBrandPanel = ({ image = defaultHeroImage }) => (
  <aside className="relative hidden w-[54%] overflow-hidden bg-deep-blue lg:sticky lg:top-0 lg:block lg:h-screen">
    <img
      src={image}
      alt=""
      aria-hidden="true"
      className="absolute inset-y-0 right-[-22%] h-full w-[68%] object-cover object-[92%_22%]"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-deep-blue from-38% via-deep-blue/82 via-64% to-deep-blue/10" />
    <div className="absolute inset-0 bg-gradient-to-t from-deep-blue/70 via-transparent to-deep-blue/30" />

    <div className="relative z-10 flex h-full flex-col justify-between px-10 py-10 xl:px-14 xl:py-12">
      <div className="flex items-center gap-2">
        <img src={logoMark} alt="" className="h-14 w-14 object-contain" />
        <span className="text-[22px] tracking-[-0.02em] text-white">
        <strong>
           Lab {' '}
          </strong> 
             Unity
        </span>
      </div>

      <div className="max-w-[460px]">
        <h2 className="text-[40px] font-bold leading-[1.12] tracking-[-0.03em] text-white xl:text-[52px]">
          Connect with
          <br />
          labs that move
          <br />
          <span className="bg-gradient-to-r from-pink-500 to-green-400 bg-clip-text text-transparent">
            science forward.
          </span>
        </h2>
        <svg
          className="mt-3 h-3 w-40 text-primary"
          viewBox="0 0 160 12"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 8.5C28 3 62 2 96 6.5C118 9.4 140 8 158 4"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
        <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-white/80">
          Share data, find collaborators, and grow your network — all in one place.
        </p>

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

      <p className="text-xs text-white/55">
        © {new Date().getFullYear()} Lab Unity. All rights reserved.
      </p>
    </div>
  </aside>
);

export default AuthBrandPanel;
