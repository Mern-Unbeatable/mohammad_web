import { createElement } from "react";

export const FieldIcon = ({ icon }) =>
  createElement(icon, {
    className: "mr-1.5 inline h-3.5 w-3.5 text-[#98A2B3]",
    strokeWidth: 2.25,
    "aria-hidden": true,
  });

const RegisterFormSection = ({ title, children }) => (
  <section className="space-y-4 border-t border-[#EAECF0] pt-5 first:border-t-0 first:pt-0 sm:space-y-5 sm:pt-6">
    <h2 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#98A2B3]">
      {title}
    </h2>
    {children}
  </section>
);

export default RegisterFormSection;
