import type { ColumnsType } from 'antd/es/table';
import type { ProductItem } from '../types/product.types';
import { Button, Image, Popconfirm, Rate, Table } from 'antd';

interface ProductTableProps {
  products: ProductItem[];
  total: number | undefined;
  isLoading: boolean;
  currentPage: number;
  pageSize: number;
  onViewDetail: (id: number) => void;
  onPageChange: (page: number, size: number) => void;
  onEdit: (record: ProductItem) => void;
  onDelete: (id: number) => void;
}
export default function ProductTable({
  products,
  total,
  isLoading,
  currentPage,
  pageSize,
  onViewDetail,
  onPageChange,
  onDelete,
  onEdit,
}: ProductTableProps) {
  const columns: ColumnsType<ProductItem> = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    {
      title: 'Ảnh',
      dataIndex: 'thumbnail',
      key: 'thumbnail',
      render: (url: string, record) => (
        <Image
          src={url}
          alt={record.title}
          width={48}
          height={48}
          className="rounded object-cover"
        />
      ),
    },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record) => (
        <div>
          <div className="font-medium">{text}</div>
          {record.brand && (
            <div className="text-xs text-gray-400">{record.brand}</div>
          )}
        </div>
      ),
    },
    { title: 'Danh mục', dataIndex: 'category', key: 'category' },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `$${price}`,
    },
    {
      title: 'Đánh giá',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number) => <Rate disabled allowHalf value={rating} />,
    },
    { title: 'Tồn kho', dataIndex: 'stock', key: 'stock' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <div className="flex flex-wrap gap-2">
          <Button type="primary" onClick={() => onViewDetail(record.id)}>
            Chi tiết
          </Button>
          <Button onClick={() => onEdit(record)}>Sửa</Button>
          <Popconfirm
            title="Xóa"
            description="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => onDelete(record.id)}
          >
            <Button danger>Xóa</Button>
          </Popconfirm>
        </div>
      ),
    },
  ];
  return (
    <Table
      rowKey="id"
      loading={isLoading}
      dataSource={products}
      columns={columns}
      pagination={{
        current: currentPage,
        pageSize,
        total,
        showSizeChanger: true,
        onChange: onPageChange,
      }}
    />
  );
}
