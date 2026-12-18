// modules/events/services/events.service.ts

import { api } from "@/services/apiClient";

export const getEvents = async (
  tenantId: string,
  page = 1,
  pageSize = 20
) => {
  const response = await api.get(
    "/portal/PortalEvents/AllEvents",
    {
      params: {
        tenantId,
        page,
        pageSize,
      },
    }
  );

  console.log('This is event raw', response)

  return response.data;
};

// POST /api/portal/portalEvents/CheckIn
// Body: { personId, eventId } or { personId, checkinAttendanceId }
// — one or the other, depending on whether the member is checking
// in to the event itself or to one of its sessions. (The base URL
// already includes /api.) Answers { status, message, object }; a
// 200 with status:false is a failure, so callers must check it.
export type EventCheckinPayload = {
  personId: string;
  eventId?: string;
  checkinAttendanceId?: string;
};

export const checkInToEvent = async (
  payload: EventCheckinPayload,
  token: string
) => {
  const res = await api.post(
    "/portal/portalEvents/CheckIn",
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  console.log("CHECKIN RESPONSE:", JSON.stringify(res.data));

  return res.data;
};

export type EventRegistrationPayload = {
  personID: string;
  checkInAttendanceID: string;
};

// POST /api/portal/PortalEvents/register-attendance?tenantId=...
// The backend answers { status, message, object } — a 200 with
// status:false is a failure, so callers must check it.
export const registerForEvent = async (
  tenantId: string,
  payload: EventRegistrationPayload,
  token?: string | null
) => {
  const response = await api.post(
    "/portal/PortalEvents/register-attendance",
    payload,
    {
      params: { tenantId },
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : undefined,
    }
  );

  return response.data;
};