import axios, {
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { config } from "../config/index.js";

const axiosInstance = axios.create({
  baseURL: config.baseUrl,
  // Dedicated diagnostic runs verified that Axios defaults receive 418
  // ("I'm a Teapot"), while curl-like headers receive 200. This behaviour
  // is stable across runs but is not documented by the Restful Booker API.
  headers: {
    "User-Agent": "curl/8.5.0",
    Accept: "*/*",
  },
});

export const apiClient = {
  get<T = unknown>(
    url: string,
    requestConfig?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return axiosInstance.get<T>(url, requestConfig);
  },

  post<T = unknown, D = unknown>(
    url: string,
    data?: D,
    requestConfig?: AxiosRequestConfig<D>,
  ): Promise<AxiosResponse<T>> {
    return axiosInstance.post<T>(url, data, requestConfig);
  },

  put<T = unknown, D = unknown>(
    url: string,
    data?: D,
    requestConfig?: AxiosRequestConfig<D>,
  ): Promise<AxiosResponse<T>> {
    return axiosInstance.put<T>(url, data, requestConfig);
  },

  patch<T = unknown, D = unknown>(
    url: string,
    data?: D,
    requestConfig?: AxiosRequestConfig<D>,
  ): Promise<AxiosResponse<T>> {
    return axiosInstance.patch<T>(url, data, requestConfig);
  },

  delete<T = unknown, D = unknown>(
    url: string,
    requestConfig?: AxiosRequestConfig<D>,
  ): Promise<AxiosResponse<T>> {
    return axiosInstance.delete<T>(url, requestConfig);
  },
} as const;
