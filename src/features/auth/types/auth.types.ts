export type TypeAuthProfile = {
  email: string;
  password: string;
  gender: 'Male' | 'Female' | 'Other';
  username: string;
  firstName: string;
  lastName: string;
  image: string;
};

export type UserInfoType = Omit<TypeAuthProfile, 'password'> & {
  accessToken: string;
  refreshToken: string;
};

export type GENDER = 'Male' | 'Female' | 'Other';

export type TypeLogin = {
  username: string;
  password: string;
  expiresInMins: number;
};

export type TypeRegister = {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  gender?: GENDER;
  image?: string;
};

export type LoginResponseType = {
  id: number;
  username: string;
  accessToken: string;
  refreshToken: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: GENDER;
  image: string;
};

export type RegisterResponseType = Omit<
  LoginResponseType,
  'accessToken' | 'refreshToken'
>;

export type RefreshTokenResponse = {
  accessToken: string;
  refreshToken: string;
};

export type RefreshTokenPayload = {
  refreshToken: string;
  expiresInMins?: number;
};

export type UpdateProfile = {
  firstName?: string;
  lastName?: string;
  gender?: GENDER;
  image?: string;
};

export type updateProfileResponse = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: GENDER;
  image: string;
};

export type UploadImageResponse = {
  publicId: string;
  url: string;
};
