import { AppForm, FormField, InputField, useForm } from '@/components/Form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTodoApi,
  deletedTodoApi,
  getTodoDetailApi,
  TodoListApi,
  updateTodoApi,
} from '../api/todo.api';
import type { TodoFormValues, TodoList } from '../types/todolist.types';
import { Button, Input, Modal, Select, Switch, Table } from 'antd';
import { useEffect, useState } from 'react';
import AppMessage from '@/components/Form/AppMessage/AppMessage';

// Hook debounce tránh gọi API liên tục khi đang gõ phím
function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export const TodoListPage = () => {
  const [form] = useForm<TodoFormValues>();
  const queryClient = useQueryClient();

  const [editingItem, setEditingItem] = useState<TodoList | null>(null);
  // 1. Sửa kiểu viewingId từ `string | number | null` thành `number | null` để bỏ `as any`
  const [viewingId, setViewingId] = useState<number | null>(null);

  const [searchText, setSearchText] = useState<string>('');
  const debouncedSearch = useDebounce(searchText, 400);

  const [statusFilter, setStatusFilter] = useState<
    'all' | 'completed' | 'pending'
  >('all');
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(5);

  // 2. Đã xóa useEffect gọi setPage(1) tại đây (chuyển thẳng vào onChange của ô tìm kiếm bên dưới)

  // Gọi API lấy danh sách kèm q, status, page, limit
  const {
    data: responseData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: [
      'todoList',
      { q: debouncedSearch, status: statusFilter, page, limit },
    ],
    queryFn: async () => {
      const res = await TodoListApi({
        q: debouncedSearch,
        status: statusFilter,
        page,
        limit,
      });
      return res.data;
    },
  });

  // Gọi API lấy chi tiết 1 công việc khi bấm "Chi tiết"
  const { data: jobDetail, isLoading: isLoadingDetail } = useQuery<TodoList>({
    queryKey: ['todoDetail', viewingId],
    queryFn: async () => {
      const res = await getTodoDetailApi(viewingId!);
      return res.data;
    },
    enabled: viewingId !== null,
  });

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Job Name',
      dataIndex: 'jobName',
      key: 'jobName',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Status',
      key: 'status',
      render(data: TodoList) {
        return data.status ? 'Đã hoàn thành' : 'Chưa hoàn thành';
      },
    },
    {
      title: 'Active',
      key: 'Active',
      render(_: unknown, record: TodoList) {
        return (
          <div className="flex gap-2 items-center">
            <Button onClick={() => setViewingId(record.id)}>Chi tiết</Button>
            <Button onClick={() => handleEdit(record)}>Sửa</Button>
            <Button danger onClick={() => deletedMutation.mutate(record.id)}>
              Xóa
            </Button>
          </div>
        );
      },
    },
  ];

  const createMutation = useMutation({
    mutationFn: (newData: TodoFormValues) => createTodoApi(newData),
    onSuccess: () => {
      AppMessage.success('Thêm công việc thành công!');
      queryClient.invalidateQueries({ queryKey: ['todoList'] });
      form.resetFields();
      setStatusFilter('all');
      setPage(1);
    },
    onError: () => {
      AppMessage.error('Thêm công việc thất bại!');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<TodoList> }) =>
      updateTodoApi(id, data),
    onSuccess: () => {
      AppMessage.success('Cập nhật công việc thành công!');
      queryClient.invalidateQueries({ queryKey: ['todoList'] });
      queryClient.invalidateQueries({ queryKey: ['todoDetail'] });
      setEditingItem(null);
      form.resetFields();
    },
    onError: () => {
      AppMessage.error('Cập nhật công việc thất bại!');
    },
  });

  const deletedMutation = useMutation({
    mutationFn: (id: number) => deletedTodoApi(id),
    onSuccess: () => {
      AppMessage.success('Xóa công việc thành công!');
      queryClient.invalidateQueries({ queryKey: ['todoList'] });
      if (editingItem) {
        setEditingItem(null);
        form.resetFields();
      }
    },
    onError: () => {
      AppMessage.error('Xóa công việc thất bại!');
    },
  });

  const handleSubmit = (data: TodoFormValues) => {
    const payload: TodoFormValues = {
      jobName: data.jobName.trim(),
      description: data.description?.trim() || '',
      status: Boolean(data.status),
    };
    if (editingItem) {
      updateMutation.mutate({
        id: editingItem.id,
        data: payload,
      });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleEdit = (record: TodoList) => {
    setEditingItem(record);
    form.setFieldsValue({
      jobName: record.jobName,
      description: record.description,
      status: record.status,
    });
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    form.resetFields();
  };

  if (isError) {
    return (
      <div className="p-4">
        <p>Lỗi tải dữ liệu</p>
        <Button onClick={() => refetch()}>Thử lại</Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="font-bold text-xl mb-2">TODO LIST</h1>
      <AppForm
        onFinish={handleSubmit}
        form={form}
        initialValues={{
          jobName: '',
          description: '',
          status: false,
        }}
      >
        <FormField
          name={'jobName'}
          label="Job Name"
          rules={[{ required: true, message: 'Vui lòng nhập tên công việc' }]}
        >
          <InputField placeholder="Enter job name" />
        </FormField>
        <FormField name={'description'} label="Description">
          <InputField placeholder="Enter description" />
        </FormField>
        <FormField name={'status'} label="Status" valuePropName="checked">
          <Switch
            checkedChildren="Hoàn thành"
            unCheckedChildren="Chưa hoàn thành"
          />
        </FormField>
        <FormField>
          <div className="flex gap-2">
            <Button
              type="primary"
              htmlType="submit"
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {editingItem ? 'Cập nhật' : 'Tạo'}
            </Button>
            {editingItem && <Button onClick={handleCancelEdit}>Hủy sửa</Button>}
          </div>
        </FormField>
      </AppForm>

      <div className="flex gap-4 items-center my-4">
        <Input.Search
          className="flex-1"
          placeholder="Tìm kiếm theo tên công việc"
          allowClear
          value={searchText}
          onChange={e => {
            setSearchText(e.target.value);
            setPage(1);
          }}
        />
        <Select
          className="w-60"
          value={statusFilter}
          onChange={value => {
            setStatusFilter(value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'Tất cả' },
            { value: 'completed', label: 'Hoàn thành' },
            { value: 'pending', label: 'Chưa hoàn thành' },
          ]}
        />
      </div>

      <Table
        rowKey={row => row.id}
        dataSource={responseData?.data || []}
        columns={columns}
        loading={isLoading}
        pagination={{
          current: page,
          pageSize: limit,
          total: responseData?.pagination?.total || 0,
          onChange: (newPage, newPageSize) => {
            setPage(newPage);
            setLimit(newPageSize);
          },
        }}
      />

      <Modal
        title="Chi tiết công việc"
        open={viewingId !== null}
        onCancel={() => setViewingId(null)}
        footer={[
          <Button key="close" onClick={() => setViewingId(null)}>
            Đóng
          </Button>,
        ]}
      >
        {isLoadingDetail ? (
          <p>Đang tải chi tiết...</p>
        ) : jobDetail ? (
          <div className="space-y-2 py-2">
            <p>
              <strong>ID:</strong> {jobDetail.id}
            </p>
            <p>
              <strong>Tên công việc:</strong> {jobDetail.jobName}
            </p>
            <p>
              <strong>Mô tả:</strong>{' '}
              {jobDetail.description || 'Không có mô tả'}
            </p>
            <p>
              <strong>Trạng thái:</strong>{' '}
              {jobDetail.status ? 'Đã hoàn thành' : 'Chưa hoàn thành'}
            </p>
          </div>
        ) : (
          <p>Không tìm thấy dữ liệu</p>
        )}
      </Modal>
    </div>
  );
};

export default TodoListPage;
