import { useState } from "react";

import { requestPasswordReset } from "../services/auth.service";

/**
 * Step 1 of a password reset: email + the new password. The backend
 * emails an OTP, then the shared VerifyOtp screen (flow "reset")
 * confirms it and sends the same email + password with the code.
 */
export default function useForgotPassword(navigation: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendCode = async () => {
    const trimmed = email.trim();

    if (!trimmed) {
      setError("Please enter your email address");
      return;
    }

    if (password.length < 6) {
      setError("Your new password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await requestPasswordReset({
        email: trimmed,
        password,
      });

      // This backend can answer 200 with status:false.
      if (res?.status === false) {
        setError(res?.message || "Unable to send verification code");
        return;
      }

      navigation.navigate("VerifyOtp", {
        flow: "reset",
        email: trimmed,
        password,
      });
    } catch (err: any) {
      console.log(
        "PASSWORD RESET REQUEST FAILED:",
        err?.response?.status,
        err?.response?.data
      );
      setError(
        err?.response?.data?.message ||
          "Unable to process request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    error,
    setError,
    sendCode,
  };
}
