import { useState } from "react";

import { Alert } from "react-native";

import {
  toggleProfileVisibility,
  updateProfile,
} from "../services/profile.service";

import { useChurchStore } from "@/store/churchStore";

import { useAuthStore } from "@/store/authStore";

/**
 * Saves a single profile setting (Bio, "Show in Directory") straight
 * from the Profile screen. The backend takes the whole profile on PUT,
 * so the person's existing values are sent back with the one change.
 */
export default function useProfileQuickEdit(
  profile: any,
  onSaved: () => void
) {
  const user = useAuthStore(s => s.user);
  const token = useAuthStore(s => s.accessToken);

  const tenantId = useChurchStore(s => s.tenantId);

  const [saving, setSaving] = useState(false);

  const save = async (
    changes: { about?: string; isProfileVisible?: boolean }
  ): Promise<boolean> => {
    if (!profile || !user?.personId || !token) return false;

    try {
      setSaving(true);

      // The visibility switch has its own endpoint.
      if (changes.isProfileVisible != null) {
        if (!tenantId) throw new Error("Church not loaded yet.");

        await toggleProfileVisibility(
          user.personId,
          changes.isProfileVisible,
          tenantId,
          token
        );

        onSaved();
        return true;
      }

      const fd = new FormData();

      const text = (k: string, v: any) =>
        fd.append(k, v == null ? "" : String(v));

      text("firstName", profile.firstName);
      text("lastName", profile.lastName);
      text("mobilePhone", profile.mobilePhone);
      text("email", profile.email);
      text("homeAddress", profile.homeAddress);
      text("occupation", profile.occupation);
      text("about", changes.about ?? profile.about);

      [
        "genderID",
        "maritalStatusID",
        "dayOfBirth",
        "monthOfBirth",
        "yearOfBirth",
        "dayOfWedding",
        "monthOfWedding",
        "yearOfWedding",
      ].forEach(k => {
        if (profile[k] != null) text(k, profile[k]);
      });

      console.log(
        "QUICK EDIT PAYLOAD:",
        JSON.stringify((fd as any)._parts ?? [])
      );

      await updateProfile(user.personId, fd, token);

      onSaved();
      return true;
    } catch (error: any) {
      console.log("QUICK EDIT FAILED:", error?.message);

      Alert.alert(
        "Couldn't save",
        error?.message || "Please try again."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { save, saving };
}
