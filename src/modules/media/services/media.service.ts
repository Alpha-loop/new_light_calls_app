import { api } from "@/services/apiClient";

export const getAudios = async (
  tenantId: string
) => {
  const response =
    await api.get(
      "/PortalMedia/audio",
      {
        params: {
          tenantId,
        },
      }
    );

  return response.data;
};

export interface SermonListParams {
  tenantId: string;
  page?: number;
  pageSize?: number;
  search?: string;
  isPublished?: boolean;
}

// GET /api/portal/Media/GetSermons?tenantId=&page=&pageSize=&search=&isPublished=
// -> { page, pageSize, total, object: [{ id, title, speakerId,
//      sermonDate, seriesId, isPublished, mediaCount }] }
export const getSermons = async (
  params: SermonListParams
) => {
  const response = await api.get("/portal/Media/GetSermons", {
    params: {
      tenantId: params.tenantId,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 20,
      ...(params.search ? { search: params.search } : {}),
      ...(params.isPublished != null
        ? { isPublished: params.isPublished }
        : {}),
    },
  });

  return response.data;
};


// GET /api/portal/Media/GetSingleSermonById?id=&tenantId=
export const getSermonById = async (
  id: string,
  tenantId: string
) => {
  const response = await api.get(
    "/portal/Media/GetSingleSermonById",
    { params: { id, tenantId } }
  );

  return response.data;
};