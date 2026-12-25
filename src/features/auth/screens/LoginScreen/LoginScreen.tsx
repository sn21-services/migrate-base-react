import {
  AppForm,
  FormField,
  InputField,
  InputNumberField,
  InputPasswordField,
  useForm,
} from '@/components/Form';
import type { TypeLogin } from '../../types/auth.types';
import { Button } from 'antd';
import { useLogin } from '../../services/auth.services';
import { LockFilled, UserOutlined } from '@ant-design/icons';
import { Link } from 'react-router';
import { AuthPathsEnum } from '../../constants/auth.paths';

const LoginScreen = () => {
  const [form] = useForm<TypeLogin>();
  const { mutate: loginMutate, isPending } = useLogin();

  const handleSubmit = (data: TypeLogin) => {
    const { username, password, expiresInMins } = data;
    loginMutate({
      username,
      password,
      expiresInMins,
    });
    form.resetFields();
  };
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="border rounded-xl p-4">
        <h1 className="font-bold text-2xl text-center mb-2">Login</h1>
        <AppForm
          className="w-100"
          onFinish={handleSubmit}
          form={form}
          layout="vertical"
          initialValues={{
            username: '',
            password: '',
            expiresInMins: 0,
          }}
        >
          <FormField name="username" label="User name:">
            <InputField
              placeholder="Enter Username"
              prefix={<UserOutlined />}
            />
          </FormField>
          <FormField name="password" label="Password">
            <InputPasswordField
              prefix={<LockFilled />}
              allowClear
              type={'password'}
              placeholder="Enter password"
            />
          </FormField>
          <FormField name="expiresInMins" label="ExpiresInMins">
            <InputNumberField placeholder="Enter expiresInMins..." />
          </FormField>
          <FormField>
            <div className="flex items-center justify-center">
              <Button type="primary" disabled={isPending} htmlType="submit">
                {isPending ? 'Đang xử lý' : 'Đăng nhập'}
              </Button>
            </div>
          </FormField>
        </AppForm>
        <div className="flex items-center justify-center mb-2 gap-2">
          <p className="text-sm text-gray-500">Chưa có tài khoản</p>
          <Link className="font-bold text-sm" to={AuthPathsEnum.REGISTER}>
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
