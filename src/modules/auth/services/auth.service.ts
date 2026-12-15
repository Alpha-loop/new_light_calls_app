import { api } from "../../../services/apiClient";

import {
  LoginRequest,
  LoginResponse,
} from "../types/auth.types";

// export const login =
//   async (
//     data: LoginRequest
//   ): Promise<LoginResponse> => {
//     const response =
//       await api.post<LoginResponse>(
//         "/api/portal/MobileAuth/login",
//         data
//       );

//     return response.data;
//   };

export const login = async (data: {
  username: string;
  password: string;
}) => {
  console.log(
    "LOGIN REQUEST:",
    JSON.stringify(data, null, 2)
  );

  const response = await api.post(
    "/portal/MobileAuth/login",
    data
  );

  console.log(
    "LOGIN RESPONSE:",
    JSON.stringify(response.data, null, 2)
  );

  return response.data;
};

export const initialSignup =
  async (data: any) => {
    const response =
      await api.post(
        "/portal/MobileOnboarding/initial-signup",
        data
      );

    console.log(
      "SIGNUP RESPONSE:",
      JSON.stringify(
        response.data,
        null,
        2
      )
    );

    return response.data;
  };

export const verifyOtp =
  async (data: any) => {
    const response =
      await api.post(
        "/portal/MobileOnboarding/confirm-otp",
        data
      );

    return response.data;
  };
/**
 * Password reset is two calls:
 *  1. PasswordReset         { email, password }       -> backend emails an OTP
 *  2. PaswordReset/Confirm  { email, password, otp }  -> sets the new password
 * ("Pasword" is spelled that way on the backend.)
 */
export const requestPasswordReset = async (data: {
  email: string;
  password: string;
}) => {
  const response = await api.post(
    "/portal/MobileAuth/PasswordReset",
    data
  );

  return response.data;
};

export const resendPasswordResetOtp = async (data: {
  email: string;
  password: string;
}) => {
  const response = await api.post(
    "/portal/MobileAuth/ResendOtp",
    { ...data, otp: null }
  );

  return response.data;
};

export const confirmPasswordReset = async (data: {
  email: string;
  password: string;
  otp: string;
}) => {
  const response = await api.post(
    "/portal/MobileAuth/PaswordReset/Confirm",
    data
  );

  return response.data;
};
