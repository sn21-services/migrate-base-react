import { useMutation } from '@tanstack/react-query';

import { useAuthStore } from '@/features/auth/stores/auth.store';
import {
  type GENDER,
  Login,
  Register,
  type RegisterResponseType,
  type TypeAuthProfile,
  type TypeLogin,
  type TypeRegister,
  type UserInfoType,
  postAuthProfileApi,
} from '@/features/auth';
import { useNavigate } from 'react-router';
import type { AxiosError } from 'axios';
import AppMessage from '@/components/Form/AppMessage/AppMessage';

export const useAuthProfile = () => {
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationKey: ['postAuthProfileApi'],
    mutationFn: async (payload: TypeAuthProfile) => {
      const res = await postAuthProfileApi(payload);
      return res.data.data;
    },
    onSuccess: data => {
      setAuth(data);
    },
  });
};

const GENDER_MAP: Record<string, GENDER> = {
  male: 'Male',
  female: 'Female',
};

export const useLogin = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  return useMutation({
    mutationKey: ['postLoginApi'],
    mutationFn: async (payload: TypeLogin): Promise<UserInfoType> => {
      const res = await Login(payload);
      const rawData = res.data;

      return {
        ...rawData,
        gender: GENDER_MAP[rawData.gender.toLowerCase()] ?? 'Other',
      };
    },
    onSuccess: (data: UserInfoType) => {
      setAuth(data);
      AppMessage.success('Đăng nhập thành công!');
      navigate('/');
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      const errorMsg =
        err?.response?.data?.message ??
        'Tên đăng nhập hoặc mật khẩu không đúng!';
      AppMessage.error(errorMsg);
    },
  });
};

export const useRegister = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationKey: ['postRegisterApi'],
    mutationFn: async (
      payload: TypeRegister
    ): Promise<RegisterResponseType> => {
      const res = await Register(payload);
      const rawData = res.data;
      return {
        ...rawData,
        gender: GENDER_MAP[rawData.gender.toLowerCase()] ?? 'Other',
      };
    },
    onSuccess: () => {
      AppMessage.success('Đăng ký thành công!');
      navigate('/login');
    },
    onError: (err: AxiosError<{ message: string }>) => {
      const errorMsg =
        err.response?.data.message ?? 'Đăng ký thất bại, vui lòng thử lại';
      AppMessage.error(errorMsg);
    },
  });
};
//Sửa
