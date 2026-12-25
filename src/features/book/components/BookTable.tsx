import { Table, Button, Space, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { BookItem } from '../types/book.type';
import { useAuthStore } from '@/features/auth/stores/auth.store';

type BookTableProps = {
  data: BookItem[];
  loading?: boolean;
  onEdit?: (book: BookItem) => void;
  onDelete?: (id: number) => void;
  isDeleting?: boolean;
};

export default function BookTable({
  data,
  loading = false,
  onEdit,
  onDelete,
  isDeleting = false,
}: BookTableProps) {
  const accessToken = useAuthStore(state => state.accessToken);
  const isLoggedIn = Boolean(accessToken);

  const columns: ColumnsType<BookItem> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: 'Tên sách',
      dataIndex: 'title',
      key: 'title',
      render: (text: string) => <span className="font-medium">{text}</span>,
    },
    {
      title: 'Tác giả',
      dataIndex: 'author',
      key: 'author',
    },
    {
      title: 'Giá tiền',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `${price.toLocaleString('vi-VN')} đ`,
    },
    // Chỉ hiển thị cột Thao tác khi người dùng đã đăng nhập
    ...(isLoggedIn
      ? [
          {
            title: 'Thao tác',
            key: 'action',
            width: 150,
            render: (_: unknown, record: BookItem) => (
              <Space>
                <Button
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => onEdit?.(record)}
                >
                  Sửa
                </Button>
                <Popconfirm
                  title="Xóa sách"
                  description={`Bạn có chắc muốn xóa "${record.title}"?`}
                  onConfirm={() => onDelete?.(record.id)}
                  okText="Xóa"
                  cancelText="Hủy"
                  okButtonProps={{ danger: true, loading: isDeleting }}
                >
                  <Button size="small" danger icon={<DeleteOutlined />}>
                    Xóa
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]
      : []),
  ];

  return (
    <Table<BookItem>
      rowKey="id"
      columns={columns}
      dataSource={data}
      loading={loading}
      pagination={false}
      bordered
    />
  );
}
