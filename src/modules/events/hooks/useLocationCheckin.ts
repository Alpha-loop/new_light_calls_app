// modules/events/hooks/useLocationCheckin.ts
//
// Checks a member in by location: confirms the phone is at the
// event's venue, then calls the same CheckIn endpoint as the QR scan.

import { useCallback, useRef, useState } from "react";

import * as Location from "expo-location";

import useEventCheckin from "./useEventCheckin";

import {
  distanceMeters,
  formatDistance,
  getEventCheckinRadius,
  getEventCoordinates,
  pickCheckinSessionId,
} from "../utils/eventLocation";

export type LocationCheckinStatus =
  | "idle"
  | "locating"
  | "checking"
  | "success"
  | "error";

const withTimeout = <T,>(p: Promise<T>, ms: number): Promise<T> =>
  new Promise((resolve, reject) => {
    const t = setTimeout(
      () => reject(new Error("TIMEOUT")),
      ms
    );

    p.then(
      v => {
        clearTimeout(t);
        resolve(v);
      },
      e => {
        clearTimeout(t);
        reject(e);
      }
    );
  });

export default function useLocationCheckin(event: any) {
  const { submitCheckin } = useEventCheckin();

  const [status, setStatus] =
    useState<LocationCheckinStatus>("idle");

  const [message, setMessage] = useState("");

  // True when permission was refused for good, so the screen can
  // offer a shortcut to Settings.
  const [needsSettings, setNeedsSettings] = useState(false);

  const busy = useRef(false);

  const fail = (text: string, settings = false) => {
    setMessage(text);
    setNeedsSettings(settings);
    setStatus("error");
  };

  const reset = useCallback(() => {
    busy.current = false;
    setStatus("idle");
    setMessage("");
    setNeedsSettings(false);
  }, []);

  const start = useCallback(async () => {
    if (busy.current) return;

    busy.current = true;

    setNeedsSettings(false);
    setMessage("");
    setStatus("locating");

    try {
      const venue = getEventCoordinates(event);

      if (!venue) {
        console.log(
          "EVENT HAS NO COORDINATES — fields:",
          Object.keys(event ?? {})
        );

        fail(
          "This venue's map location hasn't been set up yet, so location check-in isn't available for this event. Please scan the event code instead."
        );
        return;
      }

      const perm =
        await Location.requestForegroundPermissionsAsync();

      if (perm.status !== "granted") {
        fail(
          "Location access is needed to check you in. You can allow it in Settings.",
          !perm.canAskAgain
        );
        return;
      }

      if (!(await Location.hasServicesEnabledAsync())) {
        fail(
          "Location services are turned off on your phone. Turn them on and try again."
        );
        return;
      }

      let position: Location.LocationObject;

      try {
        position = await withTimeout(
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          }),
          20000
        );
      } catch {
        fail(
          "We couldn't get your location. Move to an open area and try again."
        );
        return;
      }

      const here = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      const distance = distanceMeters(here, venue);

      const radius = getEventCheckinRadius(event);

      // GPS can be off by its reported accuracy (capped, so a poor
      // fix can't stretch a small radius too far), so don't turn
      // someone away for being inside that margin.
      const margin = Math.min(position.coords.accuracy ?? 0, 50);

      console.log(
        "LOCATION CHECKIN:",
        JSON.stringify({ venue, here, distance, margin, radius })
      );

      if (distance - margin > radius) {
        fail(
          `You're about ${formatDistance(
            distance
          )} from the venue. Get closer to the venue to check in.`
        );
        return;
      }

      setStatus("checking");

      const outcome = await submitCheckin(String(event?.id ?? ""), {
        checkinAttendanceId: pickCheckinSessionId(event),
      });

      if (!outcome.success) {
        fail(outcome.error);
        return;
      }

      setMessage(
        outcome.data?.message || "You're checked in. Welcome!"
      );
      setStatus("success");
    } catch (e: any) {
      fail(
        e?.message && e.message !== "TIMEOUT"
          ? e.message
          : "Something went wrong. Please try again."
      );
    } finally {
      busy.current = false;
    }
  }, [event, submitCheckin]);

  return { status, message, needsSettings, start, reset };
}