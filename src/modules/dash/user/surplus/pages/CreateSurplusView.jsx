import BackLink from '@/components/layout/BackLink';
import Card from '@/components/ui/Card';
import DashboardPage from '@/components/layout/DashboardPage';
import ListingFormLoading from '@/components/loader/spinners/ListingFormLoading';
import SurplusForm from '../components/form/SurplusForm';
import { useSurplusForm } from '../hooks/useSurplusForm';
import { MY_SURPLUS_PATH } from '../constant/constants';

const CreateSurplusView = () => {
  const form = useSurplusForm();
  const { isEdit } = form;

  if (form.loadingListing) {
    return (
      <DashboardPage width="narrow">
        <ListingFormLoading />
      </DashboardPage>
    );
  }

  return (
    <DashboardPage width="narrow">
      <BackLink to={MY_SURPLUS_PATH} className="mb-4">
        Back to my listings
      </BackLink>

      <Card>
        <div className="border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
          <h1 className="text-[22px] font-bold text-deep-blue sm:text-[24px]">
            {isEdit ? 'Edit surplus listing' : 'Post surplus'}
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            Offer or request surplus and soon-to-expire laboratory products.
          </p>
        </div>

        <SurplusForm
          form={form.form}
          update={form.update}
          onSubmit={form.submit}
          busy={form.busy}
          saving={form.saving}
          uploading={form.uploading}
          isEdit={isEdit}
          owner={form.owner}
          photos={form.photos}
          onPickPhotos={form.pickPhotos}
          onRemovePhoto={form.removePhoto}
        />
      </Card>
    </DashboardPage>
  );
};

export default CreateSurplusView;
