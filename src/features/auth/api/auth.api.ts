import type { AxiosRequestConfig, AxiosResponse } from 'axios';

import { instanceApi } from '@/api/base-api';
import { type ApiResponse } from '@/types/app.types';

import {
  type LoginResponseType,
  type RefreshTokenPayload,
  type RefreshTokenResponse,
  type RegisterResponseType,
  type TypeAuthProfile,
  type TypeLogin,
  type TypeRegister,
  type UpdateProfile,
  type updateProfileResponse,
  type UploadImageResponse,
  type UserInfoType,
  AuthEndpoints,
} from '@/features/auth';

type CustomAxiosConfig = AxiosRequestConfig & {
  custom?: {
    isFormData?: boolean;
    skipSnakeCase?: boolean;
  };
};

export const postAuthProfileApi = (
  payload: TypeAuthProfile
): Promise<AxiosResponse<ApiResponse<UserInfoType>>> => {
  return instanceApi.post(AuthEndpoints.AUTH_PROFILE, payload);
};

export const Login = (
  payload: TypeLogin
): Promise<AxiosResponse<LoginResponseType>> => {
  const config: CustomAxiosConfig = {
    custom: { skipSnakeCase: true },
  };
  return instanceApi.post(AuthEndpoints.LOGIN, payload, config);
};

export const Refresh = (
  payload: RefreshTokenPayload
): Promise<AxiosResponse<RefreshTokenResponse>> => {
  const config: CustomAxiosConfig = {
    custom: { skipSnakeCase: true },
  };
  return instanceApi.post(AuthEndpoints.REFRESH, payload, config);
};

export const Register = (
  payload: TypeRegister
): Promise<AxiosResponse<RegisterResponseType>> => {
  return instanceApi.post(AuthEndpoints.REGISTER, payload);
};

export const Logout = () => {
  return instanceApi.post(AuthEndpoints.LOGOUT, {}, {
    skipAuthRefresh: true,
  } as AxiosRequestConfig);
};

export const UpdatedProfile = (
  data: UpdateProfile
): Promise<AxiosResponse<updateProfileResponse>> => {
  const config: CustomAxiosConfig = {
    custom: { skipSnakeCase: true },
  };
  return instanceApi.put(AuthEndpoints.AUTH_PROFILE, data, config);
};

export const UploadImage = (
  file: File
): Promise<AxiosResponse<UploadImageResponse>> => {
  const formData = new FormData();
  formData.append('image', file);
  const config: CustomAxiosConfig = {
    custom: {
      isFormData: true,
      skipSnakeCase: true,
    },
  };
  return instanceApi.post('/upload', formData, config);
};

export const UploadImageMultiple = (
  files: File[]
): Promise<AxiosResponse<UploadImageResponse[]>> => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('images', file);
  });
  const config: CustomAxiosConfig = {
    custom: {
      isFormData: true,
      skipSnakeCase: true,
    },
  };
  return instanceApi.post('upload/multiple', formData, config);
};

export const DeleteImage = (
  publicId: string
): Promise<AxiosResponse<{ message: string; result: string }>> => {
  const config: CustomAxiosConfig = {
    data: { publicId },
    custom: {
      skipSnakeCase: true,
    },
  };
  return instanceApi.delete('/upload', config);
};
