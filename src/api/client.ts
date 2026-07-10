import axios from "axios";

export const api = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:8000/api/v1", timeout: 30_000 });

export function setAccessToken(token: string | null) {
  api.defaults.headers.common.Authorization = token ? `Bearer ${token}` : undefined;
}

export function setDeviceId(deviceId: string) {
  api.defaults.headers.common["X-Device-Id"] = deviceId;
}
