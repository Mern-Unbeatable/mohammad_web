import { Loader2 } from 'lucide-react';

/** Shown while plan access is being confirmed for a member whose subscription looks inactive. */
const AccessCheckState = ({ message = 'Checking your plan access…' }) => (
  <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-center">
    <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
    <p className="text-[14px] text-[#64748B]">{message}</p>
  </div>
);

export default AccessCheckState;
