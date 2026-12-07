import { useState } from "react";
import { Share } from "react-native";

import { useAuthStore } from "@/store/authStore";

import {
likePost as likeAdminPost,
commentOnPost,
sharePost,
} from "@/modules/home/services/home.service";

import { likePost as likeSocialPost } from "@/modules/social/services/social.service";

import { useChurchStore } from "@/store/churchStore";

import { likeKey, useLikeStore } from "@/store/likeStore";

import {
FeedDetail,
} from "../types/feed-details.types";

export default function useFeedDetails(
feed: FeedDetail
) {
const user = useAuthStore(
state => state.user
);

const token = useAuthStore(
state => state.accessToken
);

const churchTenantId = useChurchStore(
state => state.tenantId
);

const [
commentMessage,
setCommentMessage,
] = useState("");

const [
loadingComment,
setLoadingComment,
] = useState(false);

const [
expandedComments,
setExpandedComments,
] = useState(false);

const [
  comments,
  setComments,
] = useState<any[]>(
  feed?.comments || []
);

const [
isLiked,
setIsLiked,
] = useState(
feed?.isLiked ?? false
);

const [
likeCount,
setLikeCount,
] = useState<number>(
feed?.likeCount ?? 0
);

const toggleLike =
async () => {
const previous = { isLiked, likeCount };

const nextLiked = !isLiked;

const nextCount = Math.max(
0,
likeCount + (nextLiked ? 1 : -1)
);

setIsLiked(nextLiked);
setLikeCount(nextCount);

// Tell the lists straight away, so the like is still there when
// the person goes back.
useLikeStore.getState().setLike(
likeKey(feed),
{ isLiked: nextLiked, likeCount: nextCount }
);

try {
if ((feed as any)?._source === "social") {
// Member posts use their own endpoint (it toggles server-side).
const res = await likeSocialPost(
{
mobileUserID: user?.userId as string,
postId: feed.postId,
},
token
);

console.log("LIKE RESPONSE (social):", res);
} else {
// tenantId comes from churchStore: the signed-in user object
// doesn't reliably carry one, which sent this to
// /portal/undefined/feeds/like and silently saved nothing.
const res = await likeAdminPost({
tenantId: churchTenantId as string,
postId: feed.postId,
userId: user?.userId as string,
isLike: nextLiked,
});

console.log("LIKE RESPONSE (admin):", res?.data);
}
} catch (error) {
console.log("LIKE ERROR:", error);

// Didn't save: put it back rather than show a like that isn't real.
setIsLiked(previous.isLiked);
setLikeCount(previous.likeCount);

useLikeStore.getState().setLike(
likeKey(feed),
previous
);
}
};


const handleShare =
async () => {
try {
await Share.share({
title: feed.title,


      message: `${feed.title}


${feed.content}`,
});

    await sharePost(
      user?.tenantID ||
        user?.tenantId,

      feed.postId,

      token
    );
  } catch (error) {
    console.log(
      "SHARE ERROR:",
      error
    );
  }
};


const createComment =
async () => {
try {
if (
!commentMessage.trim()
) {
return;
}


    setLoadingComment(
      true
    );

    if (!token) return;

    console.log('post',feed)

    const payload = {
        tenantId:
          user?.tenantID ||
          user?.tenantId,

        postId:
          feed.postId,

        userId:
          user?.userId,

        commentMessage,
      }

    console.log(payload)

    const res = await commentOnPost(
      payload,
      token
    );

    console.log(res)

    const newComment =
      res?.data?.object;

    // Was newComment.personBasicInfoDTO.firstName directly — this
    // backend can return a comment record with personBasicInfoDTO
    // null (confirmed directly: happened for an unauthenticated
    // request that still got accepted), which crashed the whole
    // screen instead of just showing a slightly generic name for
    // one comment. Falls back to the current user's own known
    // name/photo — this is always about the comment *I* just
    // posted, so that's a correct fallback, not a guess.
    const personInfo =
      newComment?.personBasicInfoDTO;

    const fallbackName = [
      user?.firstName,
      user?.lastName,
    ]
      .filter(Boolean)
      .join(" ") || "You";

    setComments(
      prev => [
        {
          commentId:
            newComment?.commentId,

          commenterName:
            personInfo
              ? `${personInfo.firstName} ${personInfo.lastName}`
              : fallbackName,

          commentDate:
            newComment?.commentDate,

          commentMessage:
            newComment?.commentMessage,

          photo:
            personInfo?.photo ??
            user?.photo,
        },

        ...prev,
      ]
    );

    setCommentMessage(
      ""
    );
  } catch (error) {
    console.log(
      "COMMENT ERROR:",
      error
    );
  } finally {
    setLoadingComment(
      false
    );
  }
};


const toggleComments =
() => {
setExpandedComments(
prev => !prev
);
};

const relatedFeeds = <any[]>([]);

return {
feed,
  likeCount,

isLiked,

toggleLike,

handleShare,

commentMessage,
setCommentMessage,

comments,

loadingComment,

createComment,

expandedComments,

toggleComments,

relatedFeeds,


};
}