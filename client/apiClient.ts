import axios, {
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { config } from "../config/index.js";

const axiosInstance = axios.create({
  baseURL: config.baseUrl,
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
