import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { LoginInput, RegisterInput } from "@/schemas/auth";
import {
  clearAuthToken,
  prepareAuthHeaders,
  setAuthToken,
} from "@/lib/authToken";

interface User {
  _id: string;
  username: string;
  email: string;
  plan: "free" | "pro";
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token?: string;
  };
}

interface CheckoutResponse {
  success: boolean;
  data: {
    checkoutUrl: string;
  };
}

interface MessageResponse {
  success: boolean;
  message: string;
}

interface ResetPasswordData {
  email: string;
  otp: string;
  newPassword: string;
}

interface VerifyPaymentPayload {
  gateway: "stripe" | "paystack";
  sessionId?: string;
  reference?: string;
}

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || "/api/v1",
    credentials: "include",
    prepareHeaders: prepareAuthHeaders,
  }),
  tagTypes: ["User", "Settings"],
  endpoints: (builder) => ({
    register: builder.mutation<AuthResponse, RegisterInput>({
      query: (data) => ({
        url: "/auth/signup",
        method: "POST",
        body: data,
      }),
    }),

    verifyEmail: builder.mutation<AuthResponse, { token: string }>({
      query: ({ token }) => ({
        url: "/auth/verify-email",
        method: "POST",
        body: { token },
      }),
      transformResponse: (response: AuthResponse) => {
        if (response?.data?.token) {
          setAuthToken(response.data.token);
        }
        return response;
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data?.user) {
            dispatch(
              authApi.util.upsertQueryData("checkAuth", undefined, data)
            );
          }
        } catch {
          // Handled by component
        }
      },
      invalidatesTags: ["Settings"],
    }),

    login: builder.mutation<AuthResponse, LoginInput>({
      query: (data) => ({
        url: "/auth/login",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: AuthResponse) => {
        if (response?.data?.token) {
          setAuthToken(response.data.token);
        }
        return response;
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data?.user) {
            dispatch(
              authApi.util.upsertQueryData("checkAuth", undefined, data)
            );
          }
        } catch {
          // Handled by component
        }
      },
      invalidatesTags: ["Settings"],
    }),

    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        clearAuthToken();
        try {
          await queryFulfilled;
        } catch {
          // Handled by component
        } finally {
          clearAuthToken();
          dispatch(authApi.util.resetApiState());
        }
      },
      invalidatesTags: ["User"],
    }),

    checkAuth: builder.query<AuthResponse, void>({
      query: () => "/auth/me",
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err: unknown) {
          const status =
            err &&
            typeof err === "object" &&
            "error" in err &&
            err.error &&
            typeof err.error === "object" &&
            "status" in err.error
              ? err.error.status
              : undefined;
          if (status === 401) {
            clearAuthToken();
          }
        }
      },
      providesTags: ["User"],
    }),

    upgradeUser: builder.mutation<AuthResponse, void>({
      query: () => ({
        url: "/users/upgrade",
        method: "PUT",
      }),
      invalidatesTags: ["User"],
    }),

    createStripeCheckout: builder.mutation<CheckoutResponse, void>({
      query: () => ({
        url: "/payments/stripe/checkout",
        method: "POST",
      }),
    }),

    initializePaystack: builder.mutation<CheckoutResponse, void>({
      query: () => ({
        url: "/payments/paystack/initialize",
        method: "POST",
      }),
    }),

    verifyPayment: builder.mutation<AuthResponse, VerifyPaymentPayload>({
      query: (body) => ({
        url: "/payments/verify",
        method: "POST",
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data?.user) {
            dispatch(
              authApi.util.upsertQueryData("checkAuth", undefined, data)
            );
          }
        } catch {
          // Handled by caller
        }
      },
      invalidatesTags: ["User", "Settings"],
    }),

    forgotPassword: builder.mutation<MessageResponse, string>({
      query: (email) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body: { email },
      }),
    }),

    resetPassword: builder.mutation<MessageResponse, ResetPasswordData>({
      query: (data) => ({
        url: "/auth/reset-password",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useVerifyEmailMutation,
  useLoginMutation,
  useLogoutMutation,
  useCheckAuthQuery,
  useLazyCheckAuthQuery,
  useUpgradeUserMutation,
  useCreateStripeCheckoutMutation,
  useInitializePaystackMutation,
  useVerifyPaymentMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi;
