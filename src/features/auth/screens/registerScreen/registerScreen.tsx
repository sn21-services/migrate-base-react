import {
  AppForm,
  FormField,
  InputField,
  InputPasswordField,
  useForm,
} from '@/components/Form';
import type { TypeRegister } from '../../types/auth.types';
import { Button, Select, Upload, type UploadProps } from 'antd';
import { useRegister } from '../../services/auth.services';
import {
  LockFilled,
  MailOutlined,
  PictureOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router';
import { AuthPathsEnum } from '../../constants/auth.paths';
import { useState } from 'react';
import { Image } from 'antd';
import AppMessage from '@/components/Form/AppMessage/AppMessage';
import { UploadImage } from '../../api/auth.api';

const RegisterScreen = () => {
  const [form] = useForm<TypeRegister>();
  const { mutate: registerSubmit, isPending } = useRegister();
  const [previewImage, setPreviewImage] = useState<string | undefined>(
    undefined
  );
  const [isUploading, setIsUploading] = useState(false);

  const handleSubmit = (data: TypeRegister) => {
    const { username, password, email, firstName, gender, image, lastName } =
      data;

    registerSubmit(
      {
        username,
        password,
        email,
        firstName,
        lastName,
        gender,
        image,
      },
      {
        onSuccess: () => {
          form.resetFields(); // Chỉ reset form khi đăng ký thành công
        },
      }
    );
  };

  const handleBeforeUpload: UploadProps['beforeUpload'] = file => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      AppMessage.error('Chỉ chấp nhận ảnh JPG,PNG hoặc Webp');
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > 5) {
      AppMessage.error('Ảnh vượt quá 5MB.');
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const handleCustomUpload: UploadProps['customRequest'] = async option => {
    const { file, onSuccess, onError } = option;
    try {
      setIsUploading(true);
      const res = await UploadImage(file as File);
      form.setFieldValue('image', res.data.url);
      setPreviewImage(res.data.url);
      AppMessage.success('Tải ảnh xong!');
      onSuccess?.(res.data);
    } catch (error) {
      const apiData = (
        error as { reponse?: { data?: { message?: string; error?: string } } }
      )?.reponse?.data;
      const errorMsg = apiData?.error || apiData?.message || 'Tải ảnh thất bại';
      onError?.(error instanceof Error ? error : new Error(errorMsg));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center py-6">
      <div className="border rounded-xl p-6 shadow-sm">
        <h1 className="font-bold text-2xl text-center mb-4">Register</h1>
        <AppForm
          className="w-100"
          onFinish={handleSubmit}
          form={form}
          layout="vertical"
          initialValues={{
            username: '',
            email: '',
            password: '',
            firstName: '',
            lastName: '',
            image: '',
            gender: 'Male',
          }}
        >
          <FormField
            name="username"
            label="Username:"
            rules={[
              { required: true, message: 'Vui lòng nhập username!' },
              { min: 3, message: 'Username phải từ 3 ký tự trở lên!' },
            ]}
          >
            <InputField
              placeholder="Enter Username"
              prefix={<UserOutlined />}
            />
          </FormField>

          <FormField
            name="email"
            label="Email:"
            rules={[
              { required: true, message: 'Vui lòng nhập email!' },
              { type: 'email', message: 'Email không đúng định dạng!' },
            ]}
          >
            <InputField placeholder="Enter email" prefix={<MailOutlined />} />
          </FormField>

          <FormField
            name="password"
            label="Password:"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu!' },
              { min: 6, message: 'Mật khẩu phải từ 6 ký tự trở lên!' },
            ]}
          >
            <InputPasswordField
              prefix={<LockFilled />}
              allowClear
              type="password"
              placeholder="Enter password"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField name="firstName" label="First name:">
              <InputField
                placeholder="Enter first name"
                prefix={<UserOutlined />}
              />
            </FormField>

            <FormField name="lastName" label="Last name:">
              <InputField
                placeholder="Enter last name"
                prefix={<UserOutlined />}
              />
            </FormField>
          </div>

          <FormField name="gender" label="Gender:">
            <Select
              options={[
                { label: 'Male', value: 'Male' },
                { label: 'Female', value: 'Female' },
                { label: 'Other', value: 'Other' },
              ]}
            />
          </FormField>
          <div className="flex items-center gap-4 mb-4">
            <Image
              src={previewImage}
              fallback="/default-avatar.png"
              width={80}
              height={80}
              className="rounded-full object-cover"
            />
            <Upload
              accept="image/jpeg,image/png,image/webp"
              showUploadList={false}
              beforeUpload={handleBeforeUpload}
              customRequest={handleCustomUpload}
              disabled={isUploading || isPending}
            >
              <Button loading={isUploading}>
                {isUploading ? 'Đang tải ảnh...' : 'Chọn ảnh từ máy'}
              </Button>
            </Upload>
          </div>

          <FormField name="image" label="Avatar URL (tùy chọn):">
            <InputField
              placeholder="https://dummyjson.com"
              prefix={<PictureOutlined />}
            />
          </FormField>

          <FormField>
            <div className="flex items-center justify-center mt-2">
              <Button
                type="primary"
                htmlType="submit"
                loading={isPending}
                disabled={isPending}
                className="w-full"
              >
                {isPending ? 'Đang xử lý...' : 'Đăng ký'}
              </Button>
            </div>
          </FormField>
        </AppForm>

        <div className="flex items-center justify-center mt-2 gap-2">
          <p className="text-sm text-gray-500">Đã có tài khoản?</p>
          <Link className="font-bold text-sm" to={AuthPathsEnum.LOGIN}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterScreen;
