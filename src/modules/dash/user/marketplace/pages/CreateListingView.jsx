import BackLink from '@/components/layout/BackLink';
import Card from '@/components/ui/Card';
import DashboardPage from '@/components/layout/DashboardPage';
import ListingForm from '../components/form/ListingForm';
import ListingFormLoading from '@/components/loader/spinners/ListingFormLoading';
import { useListingForm } from '../hooks/useListingForm';
import { MY_LISTINGS_PATH } from '../constant/constants';
import { useT } from '@/i18n';

const CreateListingView = () => {
  const t = useT();
  const listingForm = useListingForm();
  const { isEdit } = listingForm;

  if (listingForm.loadingListing) {
    return (
      <DashboardPage width="narrow">
        <ListingFormLoading />
      </DashboardPage>
    );
  }

  return (
    <DashboardPage width="narrow">
      <BackLink to={MY_LISTINGS_PATH} className="mb-4">
        {t('dash.marketplace.backMine')}
      </BackLink>

      <Card>
        <div className="border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
          <h1 className="text-[22px] font-bold text-deep-blue sm:text-[24px]">
            {isEdit ? t('dash.marketplace.editListing') : t('dash.marketplace.createTitle')}
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            {t('dash.marketplace.formHint')}
          </p>
        </div>

        <ListingForm
          form={listingForm.form}
          update={listingForm.update}
          onSubmit={listingForm.submit}
          busy={listingForm.busy}
          saving={listingForm.saving}
          uploading={listingForm.uploading}
          isEdit={isEdit}
          seller={listingForm.seller}
          photos={listingForm.photos}
          onPickPhotos={listingForm.pickPhotos}
          onRemovePhoto={listingForm.removePhoto}
        />
      </Card>
    </DashboardPage>
  );
};

export default CreateListingView;
