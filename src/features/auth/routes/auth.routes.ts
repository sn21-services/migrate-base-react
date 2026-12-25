import { lazy } from 'react';

import type { RouteItemDef } from '@/types/routes.types';
import { AuthPathsEnum } from '@/features/auth';
import { AuthLayout } from '@/layouts';

const LOGIN_SCREEN: RouteItemDef = {
  id: 'LOGIN',
  path: AuthPathsEnum.LOGIN,
  Component: lazy(
    () => import('@/features/auth/screens/LoginScreen/LoginScreen')
  ),
  layout: AuthLayout,
};
const REGISTER_SCREEN: RouteItemDef = {
  id: 'REGISTER',
  path: AuthPathsEnum.REGISTER,
  Component: lazy(
    () => import('@/features/auth/screens/registerScreen/registerScreen')
  ),
  layout: AuthLayout,
};
const AUTH_PROFILE: RouteItemDef = {
  id: 'PROFILE',
  path: AuthPathsEnum.PROFILE,
  Component: lazy(
    () => import('@/features/auth/screens/profileScreen/profileScreen')
  ),
};

export const AUTH_ROUTES = [LOGIN_SCREEN, REGISTER_SCREEN, AUTH_PROFILE];
