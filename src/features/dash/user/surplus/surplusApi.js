import {
  axiosInstance,
  crudService,
  API_ENDPOINTS,
  unwrapApiData,
  getApiErrorMessage,
} from "@/config";

/**
 * User surplus HTTP helpers — no Redux. Used by surplusThunks.
 */

const parseListResponse = (response, params = {}) => {
  const outer = response;
  const inner = unwrapApiData(response);

  let listingsData = [];
  let metaData = {
    page: params.page || 1,
    pageSize: params.pageSize || 8,
    total: 0,
    totalPages: 1,
  };

  if (Array.isArray(inner)) {
    listingsData = inner;
    metaData = outer?.meta || metaData;
  } else if (Array.isArray(inner?.data)) {
    listingsData = inner.data;
    metaData = inner.meta || outer?.meta || metaData;
  } else if (Array.isArray(outer?.data)) {
    listingsData = outer.data;
    metaData = outer.meta || metaData;
  }

  if (!metaData.total && listingsData.length) {
    metaData = {
      ...metaData,
      total: listingsData.length,
      totalPages: Math.max(
        1,
        Math.ceil(listingsData.length / (metaData.pageSize || 8)),
      ),
    };
  }

  return { data: listingsData, meta: metaData };
};

export async function getListingsList(params = {}) {
  const query = {
    page: 1,
    pageSize: 8,
    ...params,
  };
  if (!query.search) delete query.search;
  if (!query.kind) delete query.kind;
  if (!query.pricingType) delete query.pricingType;
  if (query.expiringSoon === undefined || query.expiringSoon === null) {
    delete query.expiringSoon;
  }
  if (query.mine === undefined || query.mine === null) delete query.mine;
  if (!query.status) delete query.status;

  const response = await crudService.get(
    API_ENDPOINTS.USER.SURPLUS.LIST,
    query,
  );
  return parseListResponse(response, query);
}

export async function getListingById(listingId) {
  const response = await crudService.get(
    API_ENDPOINTS.USER.SURPLUS.DETAILS(listingId),
  );
  return unwrapApiData(response) || response;
}

export async function createListing(payload) {
  const response = await crudService.post(
    API_ENDPOINTS.USER.SURPLUS.CREATE,
    payload,
  );
  return unwrapApiData(response) || response;
}

/**
 * Upload a single file via /uploads.
 * Field name must be `file` (matches multer upload.single("file")).
 */
export async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await crudService.upload(
    API_ENDPOINTS.USER.UPLOADS.SINGLE,
    formData,
    null,
    { timeout: 60000 },
  );
  const data = unwrapApiData(response) || response;
  if (!data?.url) {
    throw new Error("Upload did not return a file URL");
  }
  return data;
}

export async function updateListing(listingId, payload) {
  const response = await crudService.patch(
    API_ENDPOINTS.USER.SURPLUS.UPDATE(listingId),
    payload,
  );
  return unwrapApiData(response) || response;
}

export async function deleteListing(listingId) {
  const response = await crudService.del(
    API_ENDPOINTS.USER.SURPLUS.DELETE(listingId),
  );
  return { listingId, data: unwrapApiData(response) ?? response };
}

/** Hard-delete a soft-deleted (REMOVED) listing. */
export async function purgeListing(listingId) {
  const response = await crudService.del(
    API_ENDPOINTS.USER.SURPLUS.PURGE(listingId),
  );
  return { listingId, data: unwrapApiData(response) ?? response };
}

export async function toggleSaveListing(listingId) {
  const response = await crudService.post(
    API_ENDPOINTS.USER.SURPLUS.SAVE(listingId),
  );
  const data = unwrapApiData(response) || response;
  return {
    listingId,
    isSaved: data?.isSaved ?? data?.saved ?? true,
    data,
  };
}

export async function enquireListing(listingId, message) {
  const response = await crudService.post(
    API_ENDPOINTS.USER.SURPLUS.ENQUIRE(listingId),
    { message },
  );
  return unwrapApiData(response) || response;
}

export async function importListings(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await crudService.upload(
    API_ENDPOINTS.USER.SURPLUS.IMPORT,
    formData,
    null,
    { timeout: 120000 },
  );
  return unwrapApiData(response) || response;
}

export async function downloadImportTemplate() {
  const response = await axiosInstance.get(
    API_ENDPOINTS.USER.SURPLUS.IMPORT_TEMPLATE,
    { responseType: "blob" },
  );
  const blob = response instanceof Blob ? response : response?.data;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "surplus-import-template.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export { getApiErrorMessage };
