import { AppForm, FormField, InputField, useForm } from '@/components/Form';
import AppMessage from '@/components/Form/AppMessage/AppMessage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Modal, Select, Switch, Table } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  createTodoApi,
  deletedTodoApi,
  getTodoDetailApi,
  TodoListApi,
  updateTodoApi,
} from '../api/todo.api';
import { SearchInput } from '../components/SearchInput';
import type {
  params,
  StatusFilter,
  TodoFormValues,
  TodoList,
} from '../types/todolist.types';
import { useDebounce } from '../services/todo.service';

const VALID_STATUSES: StatusFilter[] = ['all', 'completed', 'pending'];

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'pending', label: 'Chưa hoàn thành' },
];

export const TodoListPage = () => {
  const [form] = useForm<TodoFormValues>();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [editingItem, setEditingItem] = useState<TodoList | null>(null);
  const [viewingId, setViewingId] = useState<number | null>(null);

  // Đọc tham số từ URL
  const q = searchParams.get('q') || '';
  const rawStatus = searchParams.get('status') as StatusFilter;
  const status: StatusFilter = VALID_STATUSES.includes(rawStatus)
    ? rawStatus
    : 'all';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const limit = Math.max(5, Number(searchParams.get('limit')) || 5);

  // Cập nhật tham số lên URL
  const updateQueryParams = useCallback(
    (updates: params) => {
      setSearchParams(
        prev => {
          const nextParams = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, value]) => {
            const isDefault =
              value === undefined ||
              value === '' ||
              (key === 'status' && value === 'all') ||
              (key === 'page' && value === 1);

            if (isDefault) {
              nextParams.delete(key);
            } else {
              nextParams.set(key, String(value));
            }
          });
          return nextParams;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const [searchValue, setSearchValue] = useState<string>(q);
  const [prevQ, setPrevQ] = useState(q);

  if (q !== prevQ) {
    setPrevQ(q);
    setSearchValue(q);
  }

  const debouncedSearch = useDebounce(searchValue, 400);
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== q) {
      updateQueryParams({ q: trimmed, page: 1 });
    }
  }, [debouncedSearch, q, updateQueryParams]);

  // Gọi API lấy danh sách công việc
  const queryParam: params = { q, status, page, limit };

  const {
    data: responseData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['todoList', queryParam],
    queryFn: async () => {
      const res = await TodoListApi(queryParam);
      return res.data;
    },
  });

  // Gọi API lấy chi tiết công việc
  const { data: jobDetail, isLoading: isLoadingDetail } = useQuery<TodoList>({
    queryKey: ['todoDetail', viewingId],
    queryFn: async () => {
      const res = await getTodoDetailApi(viewingId!);
      return res.data;
    },
    enabled: viewingId !== null,
  });

  // Các thao tác Thêm / Sửa / Xóa
  const createMutation = useMutation({
    mutationFn: (newData: TodoFormValues) => createTodoApi(newData),
    onSuccess: () => {
      AppMessage.success('Thêm công việc thành công!');
      queryClient.invalidateQueries({ queryKey: ['todoList'] });
      form.resetFields();
      updateQueryParams({ q: '', status: 'all', page: 1 });
    },
    onError: () => AppMessage.error('Thêm công việc thất bại!'),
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
    onError: () => AppMessage.error('Cập nhật công việc thất bại!'),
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
    onError: () => AppMessage.error('Xóa công việc thất bại!'),
  });

  const handleSubmit = (data: TodoFormValues) => {
    const payload: TodoFormValues = {
      jobName: data.jobName.trim(),
      description: data.description?.trim() || '',
      status: Boolean(data.status),
    };

    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: payload });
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

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Job Name', dataIndex: 'jobName', key: 'jobName' },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    {
      title: 'Status',
      key: 'status',
      render: (data: TodoList) =>
        data.status ? 'Đã hoàn thành' : 'Chưa hoàn thành',
    },
    {
      title: 'Active',
      key: 'Active',
      render: (_: unknown, record: TodoList) => (
        <div className="flex gap-2 items-center">
          <Button onClick={() => setViewingId(record.id)}>Chi tiết</Button>
          <Button onClick={() => handleEdit(record)}>Sửa</Button>
          <Button danger onClick={() => deletedMutation.mutate(record.id)}>
            Xóa
          </Button>
        </div>
      ),
    },
  ];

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
        initialValues={{ jobName: '', description: '', status: false }}
      >
        <FormField
          name="jobName"
          label="Job Name"
          rules={[{ required: true, message: 'Vui lòng nhập tên công việc' }]}
        >
          <InputField placeholder="Enter job name" />
        </FormField>
        <FormField name="description" label="Description">
          <InputField placeholder="Enter description" />
        </FormField>
        <FormField name="status" label="Status" valuePropName="checked">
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
        <SearchInput
          className="flex-1"
          placeholder="Tìm kiếm theo tên công việc"
          onChange={setSearchValue}
          onSearch={val => updateQueryParams({ q: val.trim(), page: 1 })}
          value={searchValue}
        />
        <Select
          className="w-60"
          value={status}
          onChange={value => updateQueryParams({ status: value, page: 1 })}
          options={STATUS_OPTIONS}
        />
      </div>

      <Table
        rowKey="id"
        dataSource={responseData?.data || []}
        columns={columns}
        loading={isLoading}
        pagination={{
          current: page,
          pageSize: limit,
          total: responseData?.pagination?.total || 0,
          onChange: (newPage, newPageSize) => {
            const targetPage = newPageSize !== limit ? 1 : newPage;
            updateQueryParams({ page: targetPage, limit: newPageSize });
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
