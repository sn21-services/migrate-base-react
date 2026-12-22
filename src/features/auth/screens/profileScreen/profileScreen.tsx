import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button, Image, Input, Select, Upload } from 'antd';
import type { UploadProps } from 'antd';
import AppMessage from '@/components/Form/AppMessage/AppMessage';
import {
  useAuthStore,
  UpdatedProfile,
  UploadImage,
  type UpdateProfile,
  type GENDER,
} from '../..';
import { FormField, useForm, AppForm } from '@/components/Form';

const GENDER_OPTIONS: { value: GENDER; label: string }[] = [
  { value: 'Male', label: 'Nam (Male)' },
  { value: 'Female', label: 'Nữ (Female)' },
  { value: 'Other', label: 'Khác (Other)' },
];

export default function ProfileScreen() {
  const { user, accessToken, refreshToken, setTokens } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | undefined>(
    user?.image
  );
  const [form] = useForm<UpdateProfile>();

  // Bước 2: Lưu thông tin hồ sơ (kèm URL ảnh mới trong values.image) vào DB
  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: (values: UpdateProfile) => UpdatedProfile(values),
    onSuccess: res => {
      if (accessToken && refreshToken && user) {
        setTokens({
          accessToken,
          refreshToken,
          user: { ...user, ...res.data },
        });
      }
      AppMessage.success('Cập nhật thông tin thành công!');
      setIsEditing(false);
    },
    onError: err => {
      const apiData = (
        err as { response?: { data?: { message?: string; error?: string } } }
      )?.response?.data;
      AppMessage.error(
        apiData?.message ||
          apiData?.error ||
          'Cập nhật thất bại, vui lòng thử lại!'
      );
    },
  });

  const handleEdit = () => {
    if (user) {
      form.setFieldsValue({ ...user });
      setPreviewImage(user.image);
    }
    setIsEditing(true);
  };

  // Kiểm tra loại file và dung lượng tối đa 5 MB trước khi gửi lên server
  const handleBeforeUpload: UploadProps['beforeUpload'] = file => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      AppMessage.error('Chỉ chấp nhận ảnh JPG, PNG hoặc WebP!');
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > 5) {
      AppMessage.error('Ảnh vượt quá giới hạn 5 MB!');
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  // Bước 1: Gửi file lên POST /upload, nhận { url } rồi gán thẳng vào ô "image"
  const handleCustomUpload: UploadProps['customRequest'] = async options => {
    const { file, onSuccess, onError } = options;
    try {
      setIsUploading(true);
      const res = await UploadImage(file as File);
      form.setFieldValue('image', res.data.url);
      setPreviewImage(res.data.url);
      AppMessage.success('Tải ảnh xong! Bấm "Lưu thay đổi" để lưu vào hồ sơ.');
      onSuccess?.(res.data);
    } catch (err) {
      const apiData = (
        err as { response?: { data?: { message?: string; error?: string } } }
      )?.response?.data;
      const errorMsg =
        apiData?.error || apiData?.message || 'Tải ảnh thất bại!';
      AppMessage.error(errorMsg);
      onError?.(err instanceof Error ? err : new Error(errorMsg));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-5 w-full max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-bold text-4xl italic">Profile</h1>
      </div>

      {!isEditing ? (
        <div>
          <div className="flex items-center w-full gap-6">
            <div className="mt-1 flex-1 space-y-2">
              <h2 className="text-xl">
                <strong>
                  {user?.firstName} {user?.lastName}
                </strong>
              </h2>
              <h3 className="text-sm italic">{user?.username}</h3>
              <h4 className="text-slate-500">{user?.email}</h4>
              <p className="text-slate-500">Gender: {user?.gender}</p>
            </div>
            <div>
              <Image
                src={user?.image}
                fallback="/default-avatar.png"
                width={150}
                height={150}
                className="rounded-full object-cover"
              />
            </div>
          </div>
          <Button type="primary" className="w-full" onClick={handleEdit}>
            Chỉnh sửa hồ sơ
          </Button>
        </div>
      ) : (
        <AppForm
          form={form}
          layout="vertical"
          onFinish={updateProfile}
          className="max-w-lg"
        >
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Họ (First Name)"
              name="firstName"
              rules={[{ required: true, message: 'Vui lòng nhập họ!' }]}
            >
              <Input />
            </FormField>

            <FormField
              label="Tên (Last Name)"
              name="lastName"
              rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}
            >
              <Input />
            </FormField>
          </div>

          <FormField
            label="Giới tính"
            name="gender"
            rules={[{ required: true, message: 'Vui lòng chọn giới tính!' }]}
          >
            <Select options={GENDER_OPTIONS} />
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

          <FormField label="Link ảnh đại diện (Avatar URL)" name="image">
            <Input
              placeholder="http://localhost:8080/uploads/..."
              onChange={e => setPreviewImage(e.target.value)}
            />
          </FormField>

          <div className="flex gap-3">
            <Button
              type="primary"
              htmlType="submit"
              loading={isPending}
              disabled={isUploading}
            >
              Lưu thay đổi
            </Button>
            <Button
              onClick={() => setIsEditing(false)}
              disabled={isPending || isUploading}
            >
              Hủy
            </Button>
          </div>
        </AppForm>
      )}
    </div>
  );
}
