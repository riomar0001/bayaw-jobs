import { apiClient } from "../client";
import {
  ApiResponse,
  ForgotPasswordInput,
  LoginHistoryItem,
  LoginInput,
  LoginStep1Response,
  LoginStep2Response,
  PaginatedResponse,
  RefreshResponse,
  RegisterInput,
  ResetPasswordInput,
  UpdatePasswordInput,
  AccountInfo,
  UpdateAccountInfoInput,
  User,
  unwrapResponse,
} from "../types";
import { decodeTokenUser } from "@/lib/token";

class AuthService {
  async register(data: RegisterInput): Promise<User> {
    const res = await apiClient.post<ApiResponse<{ user: User }>>(
      "/auth/register",
      data,
    );
    return unwrapResponse(res.data).user;
  }

  async verifyEmail(token: string): Promise<void> {
    await apiClient.get<ApiResponse<null>>("/auth/verify-email", {
      params: { token },
    });
  }

  /** Step 1: submit email + password. Returns OTP step or direct token if OTP disabled. */
  async login(data: LoginInput): Promise<LoginStep1Response> {
    const res = await apiClient.post<ApiResponse<LoginStep1Response>>(
      "/auth/login",
      data,
    );
    const result = unwrapResponse(res.data);
    if (!result.otpRequired) {
      apiClient.setToken(result.accessToken);
    }
    return result;
  }

  /**
   * Step 2: submit OTP code.
   * Pass the temp_token received from login() — it's used as the Bearer token for this call.
   * On success, store the returned access_token via apiClient.setToken().
   */
  async verifyAuth(code: string, tempToken: string): Promise<User> {
    const res = await apiClient.post<ApiResponse<LoginStep2Response>>(
      "/auth/verify-auth",
      { code },
      { headers: { Authorization: `Bearer ${tempToken}` } },
    );
    const { accessToken } = unwrapResponse(res.data);
    apiClient.setToken(accessToken);
    const user = decodeTokenUser(accessToken);
    if (!user) throw new Error("Failed to decode access token");
    return user;
  }

  async refresh(): Promise<RefreshResponse> {
    const res =
      await apiClient.post<ApiResponse<RefreshResponse>>("/auth/refresh");
    const data = unwrapResponse(res.data);
    apiClient.setToken(data.accessToken);
    return data;
  }

  async logout(): Promise<void> {
    await apiClient.post<ApiResponse<null>>("/auth/logout");
    apiClient.setToken(null);
  }

  async logoutAll(): Promise<void> {
    await apiClient.post<ApiResponse<null>>("/auth/logout-all");
    apiClient.setToken(null);
  }

  async forgotPassword(data: ForgotPasswordInput): Promise<void> {
    await apiClient.post<ApiResponse<null>>("/auth/forgot-password", data);
  }

  async resetPassword(token: string, data: ResetPasswordInput): Promise<void> {
    await apiClient.post<ApiResponse<null>>(
      `/auth/reset-password/${token}`,
      data,
    );
  }

  async updatePassword(data: UpdatePasswordInput): Promise<void> {
    await apiClient.patch<ApiResponse<null>>("/auth/password", data);
  }

  async getLoginHistory(): Promise<PaginatedResponse<LoginHistoryItem>> {
    const res = await apiClient.get<
      ApiResponse<PaginatedResponse<LoginHistoryItem>>
    >("/auth/login-history");
    return unwrapResponse(res.data);
  }

  /** Platform admin picture; applicants and company members use their own endpoints. */
  async updateProfilePicture(file: File): Promise<{ profile_picture: string; url: string }> {
    const form = new FormData();
    form.append("picture", file);
    const res = await apiClient.upload<ApiResponse<{ profile_picture: string; url: string }>>(
      "/auth/profile-picture",
      form,
    );
    return unwrapResponse(res.data);
  }

  getProfilePictureUrl(userId: string): string {
    return `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api"}/auth/profile-picture/${userId}`;
  }

  async getAccountInfo(): Promise<AccountInfo> {
    const res = await apiClient.get<ApiResponse<AccountInfo>>("/auth/info");
    return unwrapResponse(res.data);
  }

  async updateAccountInfo(data: UpdateAccountInfoInput): Promise<AccountInfo> {
    const res = await apiClient.patch<ApiResponse<AccountInfo>>(
      "/auth/info",
      data,
    );
    return unwrapResponse(res.data);
  }

  async updateOtpSetting(enabled: boolean): Promise<void> {
    await apiClient.patch("/auth/settings/otp", { enabled });
  }
}

export const authService = new AuthService();
