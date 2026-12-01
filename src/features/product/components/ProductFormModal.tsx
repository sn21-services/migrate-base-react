import type {
  ProductFormValues,
  TypeProductInfo,
} from '../types/product.types';
import {
  AppForm,
  FormField,
  InputField,
  InputNumberField,
  UploadField,
  useForm,
} from '@/components/Form';
import { Button, Input, Modal, Select, type UploadFile } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import {
  DEFAULT_FORM_VALUES,
  formatProductPayload,
  useCategoryList,
} from '../services/product.services';
import { productYupSchema } from '../schemas/product.schemas';
import type { UploadChangeParam } from 'antd/es/upload';

interface ProductFormModalProps {
  open: boolean;
  editingItem: ProductFormValues | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: TypeProductInfo) => void;
}

const normFile = (e: UploadChangeParam<UploadFile> | UploadFile[]) =>
  Array.isArray(e) ? e : e?.fileList || [];

export default function ProductFormModal({
  open,
  editingItem,
  isSubmitting,
  onSubmit,
  onClose,
}: ProductFormModalProps) {
  const [form] = useForm<ProductFormValues>();

  const { categoryData, isLoading: isLoadingCategory } = useCategoryList();

  const handleCloseModal = () => {
    form.resetFields();
    onClose();
  };

  const handleFinish = (data: ProductFormValues) => {
    const formattedData: TypeProductInfo = {
      ...data,
      thumbnail: data.thumbnail?.[0]?.url || data.thumbnail?.[0]?.name,
      images: (data.images || []).map(
        (file: UploadFile) => file?.url || file.name
      ),
    };
    onSubmit(formatProductPayload(formattedData));
  };
  return (
    <Modal
      open={open}
      title={editingItem ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
      width={800}
      onCancel={handleCloseModal}
      footer={null}
    >
      <AppForm
        form={form}
        onFinish={handleFinish}
        initialValues={
          editingItem || { ...DEFAULT_FORM_VALUES, thumbnail: [], images: [] }
        }
        schema={productYupSchema}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <FormField label="Tên sản phẩm" name="title">
            <InputField placeholder="Nhập tên sản phẩm" />
          </FormField>

          <FormField label="Danh mục" name="category">
            <Select
              placeholder="Chọn danh mục"
              loading={isLoadingCategory}
              options={categoryData.map(category => ({
                value: category,
                label: String(category).toUpperCase(),
              }))}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <FormField label="Thương hiệu (Brand)" name="brand">
            <InputField placeholder="Ví dụ: Apple, Samsung..." />
          </FormField>

          <FormField label="Mã SKU" name="sku">
            <InputField placeholder="Ví dụ: IP16-PM-256" />
          </FormField>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4">
          <FormField label="Giá ($)" name="price">
            <InputNumberField
              min={0}
              step={0.01}
              className="w-full"
              placeholder="0"
            />
          </FormField>

          <FormField label="Giảm giá (%)" name="discountPercentage">
            <InputNumberField
              min={0}
              max={100}
              className="w-full"
              placeholder="0"
            />
          </FormField>

          <FormField label="Tồn kho" name="stock">
            <InputNumberField min={0} className="w-full" placeholder="1" />
          </FormField>

          <FormField label="Đặt tối thiểu" name="minimumOrderQuantity">
            <InputNumberField min={1} className="w-full" placeholder="1" />
          </FormField>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4">
          <FormField label="Trọng lượng (g)" name="weight">
            <InputNumberField min={0} className="w-full" placeholder="0" />
          </FormField>

          <FormField label="Rộng (Width)" name={['dimensions', 'width']}>
            <InputNumberField min={0} className="w-full" placeholder="0" />
          </FormField>

          <FormField label="Cao (Height)" name={['dimensions', 'height']}>
            <InputNumberField min={0} className="w-full" placeholder="0" />
          </FormField>

          <FormField label="Sâu (Depth)" name={['dimensions', 'depth']}>
            <InputNumberField min={0} className="w-full" placeholder="0" />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <div className="md:col-span-2">
            <FormField
              label="Danh sách link ảnh (Images - Nhấn Enter sau mỗi link)"
              name="images"
              valuePropName="fileList"
              getValueFromEvent={normFile}
            >
              <UploadField
                accept="image/*"
                beforeUpload={() => false}
                multiple
                listType="picture"
              >
                <Button icon={<UploadOutlined />}>Upload image</Button>
              </UploadField>
            </FormField>
          </div>

          <FormField label="Đánh giá (Rating)" name="rating">
            <InputNumberField
              min={0}
              max={5}
              step={0.1}
              className="w-full"
              placeholder="0 - 5"
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <FormField label="Tags (Nhấn Enter để thêm)" name="tags">
            <Select
              mode="tags"
              style={{ width: '100%' }}
              placeholder="Nhập tag rồi nhấn Enter"
              tokenSeparators={[',']}
            />
          </FormField>

          <FormField
            label="Ảnh đại diện (Thumbnail)"
            name="thumbnail"
            getValueFromEvent={normFile}
            valuePropName="fileList"
          >
            <UploadField
              accept="image/*"
              beforeUpload={() => false}
              listType="picture"
              maxCount={1}
            >
              <Button type="default" icon={<UploadOutlined />}>
                Upload avatar
              </Button>
            </UploadField>
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <FormField label="Bảo hành" name="warrantyInformation">
            <InputField placeholder="Ví dụ: 1 year warranty" />
          </FormField>

          <FormField label="Vận chuyển" name="shippingInformation">
            <InputField placeholder="Ví dụ: Ships in 1-2 business days" />
          </FormField>

          <FormField label="Chính sách đổi trả" name="returnPolicy">
            <InputField placeholder="Ví dụ: 30 days return policy" />
          </FormField>
        </div>

        <FormField label="Mô tả sản phẩm" name="description">
          <Input.TextArea
            rows={3}
            placeholder="Nhập mô tả chi tiết sản phẩm..."
          />
        </FormField>

        <div className="flex justify-end gap-2 mt-4">
          <Button onClick={handleCloseModal}>Hủy</Button>
          <Button type="primary" htmlType="submit" loading={isSubmitting}>
            {editingItem ? 'Cập nhật' : 'Tạo'}
          </Button>
        </div>
      </AppForm>
    </Modal>
  );
}
