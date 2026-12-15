import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  TextInput,
} from "react-native";

import {
  confirmPasswordReset,
  resendPasswordResetOtp,
  verifyOtp,
} from "../services/auth.service";

import { showToast } from "@/services/toast/toast.service";

import {
  useAuthStore,
} from "@/store/authStore";

/**
 * One OTP screen for two flows:
 *  signup - confirms the new account and signs the user in
 *  reset  - confirms a password reset, then returns to Login
 * `credentials` (email + password) is what ResendOtp needs in both.
 */
export type OtpFlow = "signup" | "reset";

export default function useVerifyOtp(
  signupData: any,
  navigation: any,
  flow: OtpFlow = "signup",
  credentials?: { email?: string; password?: string }
) {
  const inputs =
    useRef<TextInput[]>(
      []
    );

  const [
    otpArray,
    setOtpArray,
  ] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    timer,
    setTimer,
  ] = useState(30);

  const otp =
    otpArray.join("");

  const setAuth =
    useAuthStore(
        state => state.setAuth
    );

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer === 0)
      return;

    const interval =
      setInterval(() => {
        setTimer(
          prev =>
            prev - 1
        );
      }, 1000);

    return () =>
      clearInterval(
        interval
      );
  }, [timer]);

  const handleChange =
    (
      text: string,
      index: number
    ) => {
      setError("");

      const updated =
        [...otpArray];

      updated[index] =
        text;

      setOtpArray(
        updated
      );

      if (
        text &&
        index < 5
      ) {
        inputs.current[
          index + 1
        ]?.focus();
      }
    };

  const handleResend =
    async () => {
      if (timer > 0 || loading)
        return;

      try {
        setLoading(true);
        setError("");

        const res =
          await resendPasswordResetOtp({
            email:
              credentials?.email ?? "",
            password:
              credentials?.password ?? "",
          });

        if (res?.status === false) {
          setError(
            res?.message ||
              "Unable to resend code"
          );
          return;
        }

        setOtpArray([
          "", "", "", "", "", "",
        ]);
        inputs.current[0]?.focus();
        setTimer(30);

        showToast({
          type: "success",
          title: "Code sent",
          message:
            "A new code has been sent to your email.",
        });
      } catch (err: any) {
        console.log(
          "RESEND OTP FAILED:",
          err?.response?.status,
          err?.response?.data
        );

        setError(
          err?.response?.data
            ?.message ||
            "Unable to resend code. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

  const handleVerify =
    async () => {
      try {
        if (
          otp.length < 6
        ) {
          setError(
            "Enter complete OTP"
          );

          return;
        }

        setLoading(
          true
        );

        if (flow === "reset") {
          const res =
            await confirmPasswordReset({
              email:
                credentials?.email ?? "",
              password:
                credentials?.password ?? "",
              otp,
            });

          if (res?.status === false) {
            setError(
              res?.message ||
                "Invalid or expired code"
            );
            return;
          }

          showToast({
            type: "success",
            title: "Password updated",
            message:
              "You can now log in with your new password.",
          });

          navigation.navigate("Login");
          return;
        }

          const payload = {
            ...signupData,
            activationCode: otp,
            };

            console.log(
            "VERIFY REQUEST:",
            JSON.stringify(
                payload,
                null,
                2
            )
            );

            const response =
            await verifyOtp(
                payload
            );

            console.log(
            "VERIFY RESPONSE:",
            JSON.stringify(
                response,
                null,
                2
            )
            );

        console.log(
        "VERIFY RESPONSE:",
        response
        );

        const userData =
        response.object;

        setAuth({
        accessToken:
            userData.token,

        user:
            userData,
        });

        console.log(
        "AUTH USER SAVED:",
        userData
        );

        navigation.replace(
        "Main"
        );
      } catch (error: any) {
        console.log(
            "VERIFY STATUS:",
            error?.response?.status
        );

        console.log(
            "VERIFY ERROR:",
            JSON.stringify(
            error?.response?.data,
            null,
            2
            )
        );

        setError(
            error?.response?.data
            ?.message ||
            "Invalid OTP"
        );
        } finally {
        setLoading(
          false
        );
      }
    };

  return {
    inputs,

    otpArray,

    handleChange,

    handleVerify,

    handleResend,

    loading,

    setError,

    error,

    timer,
  };
}