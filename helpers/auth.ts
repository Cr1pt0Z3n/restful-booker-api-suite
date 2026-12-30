import { apiClient } from "../client/apiClient.js";
import { config } from "../config/index.js";

type AuthResponse = {
  token?: string;
};

export async function getAuthToken(): Promise<string> {
  const response = await apiClient.post<
    AuthResponse,
    { username: string; password: string }
  >("/auth", {
    username: config.username,
    password: config.password,
  });

  if (!response.data.token) {
    throw new Error("Authentication response did not contain a token.");
  }

  return response.data.token;
}
