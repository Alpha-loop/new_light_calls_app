// Ported from the FaithConnect app, where this exact bug was found.
//
// The friendship endpoints store a request under requesterUserId /
// approverUserId (plus connectionStatus). The app only sent
// FriendRequesterID / FriendApproverID, which bind to different,
// nullable fields. ASP.NET doesn't reject that: the server answers
// 200 and saves nothing usable, so the request never reached the
// other person and GetAllPendingFriendRequest stayed empty.
//
// Both naming forms are sent so whichever the backend reads is filled.
export const toFriendshipBody = (
  requesterId: string | undefined,
  approverId: string | undefined,
  extra: Record<string, unknown> = {}
) => ({
  requesterUserId: requesterId,
  approverUserId: approverId,
  friendRequesterID: requesterId,
  friendApproverID: approverId,
  ...extra,
});

// The pending list may come back bare or wrapped.
export const toList = (body: any): any[] => {
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(body?.object)) return body.object;
  if (Array.isArray(body?.data?.object)) return body.data.object;
  return [];
};

// Who sent a pending request: new field name first, old as fallback.
export const requesterIdOf = (request: any): string | undefined =>
  request?.requesterUserId ??
  request?.friendRequesterID ??
  request?.FriendRequesterID ??
  request?.friendRequester?.id;

// Turns a GetAllFriends response into { id, fullName, photo, address }
// rows. Two shapes are seen on this backend:
//   - member-style rows: { userId, person: { firstName, ... } }
//   - friendship rows with ids only: { requesterUserId, approverUserId }
// For friendship rows the friend is whichever side isn't me, and the
// name/photo come from the church member list (membersById).
export const toFriendRows = (
  body: any,
  myUserId: string | undefined,
  membersById: Map<string, any> = new Map()
) => {
  const seen = new Set<string>();

  return toList(body)
    .map((item: any) => {
      if (item?.person) {
        return {
          id: item.userId,
          fullName:
            `${item.person.firstName || ""} ${item.person.lastName || ""}`.trim(),
          photo: item.person.photo,
          address: item.person.address,
        };
      }

      const requester = item?.requesterUserId ?? item?.friendRequesterID;
      const approver = item?.approverUserId ?? item?.friendApproverID;

      const friendId =
        item?.userId ?? (requester === myUserId ? approver : requester);

      const member = friendId ? membersById.get(friendId) : undefined;

      return {
        id: friendId,
        fullName: member?.fullName?.trim() || "Church member",
        photo: member?.photo,
        address: member?.address,
      };
    })
    .filter((row: any) => {
      if (!row.id || row.id === myUserId || seen.has(row.id)) {
        return false;
      }
      seen.add(row.id);
      return true;
    });
};

// True when the response has rows without person data, i.e. names
// have to be looked up in the member list.
export const friendRowsNeedMembers = (body: any) =>
  toList(body).some((item: any) => !item?.person);

// Gives every pending request a `requester` { id, name, pictureUrl }.
// The pending endpoint can return ids only, so the name comes from
// the request itself when present, otherwise from the member list.
export const withRequester = (
  list: any[],
  membersById: Map<string, any> = new Map()
) =>
  list.map((req: any) => {
    const id = requesterIdOf(req);
    const member = id ? membersById.get(id) : undefined;
    const r = req?.friendRequester || req?.requester || {};
    const p = r.person || req?.person || {};

    const name =
      r.name ||
      r.fullName ||
      `${p.firstName || r.firstName || ""} ${p.lastName || r.lastName || ""}`.trim() ||
      req?.requesterName ||
      req?.fullName ||
      member?.fullName?.trim() ||
      "";

    return {
      ...req,
      friendRequesterID: id,
      friendRequester: {
        id,
        name: name || "Church member",
        pictureUrl:
          r.pictureUrl || r.photo || p.photo || req?.photo || member?.photo,
      },
    };
  });
