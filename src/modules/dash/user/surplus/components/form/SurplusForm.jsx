import { FormLabel, Input, Textarea } from '@/components/form-controls';
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../../constant/constants';
import { surplusSubmitLabel } from '../../utils/surplusForm';

const KIND_OPTIONS = ['Offering', 'Looking For'];
const PRICING_OPTIONS = ['Free', 'Paid'];

const chip =
  'rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors disabled:opacity-50';

const SurplusForm = ({
  form,
  update,
  onSubmit,
  busy,
  saving,
  isEdit,
  owner,
}) => {
  const isOffering = form.kind === 'Offering';
  const isPaid = form.pricingType === 'Paid';

  return (
    <form onSubmit={onSubmit} className="space-y-4 p-5 sm:p-6">
      <div>
        <FormLabel as="p">Listing type</FormLabel>
        <div className="mt-2 flex flex-wrap gap-2">
          {KIND_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              disabled={busy}
              aria-pressed={form.kind === option}
              onClick={() => update('kind')(option)}
              className={`${chip} ${
                form.kind === option
                  ? 'bg-primary text-white'
                  : 'border border-[#E4E7EC] text-[#475467] hover:border-primary'
              }`}
            >
              {option === 'Offering' ? "I'm Offering" : "I'm Looking For"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <FormLabel htmlFor="supplierReference">Supplier reference</FormLabel>
        <Input
          id="supplierReference"
          type="text"
          value={form.supplierReference}
          onChange={update('supplierReference')}
          placeholder="e.g. LAB-ACN-001"
          maxLength={100}
          required
          disabled={busy}
        />
      </div>

      <div>
        <FormLabel htmlFor="title">Product name</FormLabel>
        <Input
          id="title"
          type="text"
          value={form.title}
          onChange={update('title')}
          placeholder="e.g. Acetonitrile HPLC grade"
          maxLength={TITLE_MAX_LENGTH}
          required
          disabled={busy}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <FormLabel htmlFor="quantity">
            {isOffering ? 'Quantity' : 'Desired quantity'}
          </FormLabel>
          <Input
            id="quantity"
            type="number"
            min={1}
            step={1}
            value={form.quantity}
            onChange={update('quantity')}
            required
            disabled={busy}
          />
        </div>
        {isOffering ? (
          <div>
            <FormLabel htmlFor="expiresAt">Expiry date</FormLabel>
            <Input
              id="expiresAt"
              type="date"
              value={form.expiresAt}
              onChange={update('expiresAt')}
              required
              disabled={busy}
            />
          </div>
        ) : (
          <div>
            <FormLabel htmlFor="expiresAt">
              Needed by <span className="font-normal text-[#98A2B3]">(optional)</span>
            </FormLabel>
            <Input
              id="expiresAt"
              type="date"
              value={form.expiresAt}
              onChange={update('expiresAt')}
              disabled={busy}
            />
          </div>
        )}
      </div>

      <div>
        <FormLabel as="p">Pricing</FormLabel>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRICING_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              disabled={busy}
              aria-pressed={form.pricingType === option}
              onClick={() => update('pricingType')(option)}
              className={`${chip} ${
                form.pricingType === option
                  ? 'bg-green-primary text-white'
                  : 'border border-[#E4E7EC] text-[#475467] hover:border-green-primary'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {isPaid ? (
        <div>
          <FormLabel htmlFor="price">
            {isOffering ? 'Price (EUR)' : 'Budget (EUR)'}
          </FormLabel>
          <Input
            id="price"
            type="number"
            min={0.01}
            step="0.01"
            value={form.price}
            onChange={update('price')}
            placeholder="0.00"
            required
            disabled={busy}
          />
        </div>
      ) : null}

      <div>
        <FormLabel htmlFor="description">
          Description <span className="font-normal text-[#98A2B3]">(optional)</span>
        </FormLabel>
        <Textarea
          id="description"
          value={form.description}
          onChange={update('description')}
          rows={4}
          placeholder="Storage conditions, lot details, packaging…"
          className="resize-y"
          maxLength={DESCRIPTION_MAX_LENGTH}
          disabled={busy}
        />
      </div>

      {owner?.name ? (
        <p className="text-[12px] text-[#98A2B3]">
          Posting as {owner.name}
          {owner.company ? ` · ${owner.company}` : ''}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#066BB0] disabled:opacity-60"
      >
        {surplusSubmitLabel({ saving, isEdit })}
      </button>
    </form>
  );
};

export default SurplusForm;
