import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { Button, Input, Modal } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

import {
  AppForm,
  FormField,
  InputField,
  InputNumberField,
  useForm,
} from '@/components/Form';
import AppMessage from '@/components/Form/AppMessage/AppMessage';
import { useAuthStore } from '@/features/auth';
import { GetBooks } from '../api/book.api';
import {
  useCreateBook,
  useDeletedBook,
  useUpdateBook,
} from '../services/book.services';
import type {
  BookItem,
  CreateBookPayload,
  GetBookParams,
} from '../types/book.type';
import BookTable from '../components/BookTable';

export default function Book() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const accessToken = useAuthStore(state => state.accessToken);
  const isLoggedIn = Boolean(accessToken);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BookItem | null>(null);
  const [form] = useForm<CreateBookPayload>();

  const q = searchParams.get('q') || '';
  const limit = Math.max(1, Number(searchParams.get('limit')) || 10);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchValue, setSearchValue] = useState(q);
  const [prevQ, setPrevQ] = useState(q);
  if (q !== prevQ) {
    setPrevQ(q);
    setSearchValue(q);
  }

  useEffect(() => {
    const trim = searchValue.trim();
    if (trim === q) return;

    const timer = setTimeout(() => {
      setSearchParams(prev => {
        const nextParams = new URLSearchParams(prev);
        if (trim) nextParams.set('q', trim);
        else nextParams.delete('q');
        nextParams.set('page', '1');
        return nextParams;
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchValue, q, setSearchParams]);

  const params: GetBookParams = {
    q: q.trim() || undefined,
    limit,
    page,
  };

  const { data: bookList = [], isPending } = useQuery({
    queryKey: ['books', params],
    queryFn: async () => (await GetBooks(params)).data,
  });

  const { mutate: createBook, isPending: createLoading } = useCreateBook();
  const { mutate: updateBook, isPending: updateLoading } = useUpdateBook();
  const { mutate: deletedBook, isPending: deletedLoading } = useDeletedBook();

  const handleSearch = (keyword: string) => {
    setSearchParams(prev => {
      if (keyword.trim()) prev.set('q', keyword.trim());
      else prev.delete('q');
      prev.set('page', '1');
      return prev;
    });
  };

  const handleChangePage = (nextPage: number) => {
    setSearchParams(prev => {
      prev.set('page', String(nextPage));
      return prev;
    });
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (book: BookItem) => {
    setEditingItem(book);
    form.setFieldsValue(book);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    form.resetFields();
  };

  const handleSubmit = (values: CreateBookPayload) => {
    const payload = {
      ...values,
      price: Number(values.price),
    };
    if (editingItem) {
      updateBook(
        { id: editingItem.id, data: payload },
        {
          onSuccess: () => {
            AppMessage.success('Cập nhật sách thành công!');
            queryClient.invalidateQueries({ queryKey: ['books'] });
            handleCloseModal();
          },
          onError: () => {
            AppMessage.error('Cập nhật sách thất bại!');
          },
        }
      );
    } else {
      createBook(payload, {
        onSuccess: () => {
          AppMessage.success('Tạo sách thành công!');
          queryClient.invalidateQueries({ queryKey: ['books'] });
          handleCloseModal();
        },
        onError: () => {
          AppMessage.error('Tạo sách thất bại!');
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    deletedBook(id, {
      onSuccess: () => {
        AppMessage.success('Xóa sách thành công!');
        queryClient.invalidateQueries({ queryKey: ['books'] });
      },
      onError: () => {
        AppMessage.error('Xóa sách thất bại!');
      },
    });
  };

  return (
    <div className="p-4 max-w-5xl ">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-bold text-2xl">Management Book</h1>

        {isLoggedIn && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenCreate}
          >
            Thêm sách mới
          </Button>
        )}
      </div>

      {/* Thanh tìm kiếm */}
      <div className="mb-4 max-w-md">
        <Input.Search
          placeholder="Tìm kiếm theo tên sách..."
          defaultValue={q}
          value={searchValue}
          onChange={e => setSearchValue(e.target.value)}
          allowClear
          enterButton="Tìm kiếm"
          onSearch={handleSearch}
        />
      </div>

      {/* Bảng danh sách sách */}
      <BookTable
        data={bookList}
        loading={isPending}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        isDeleting={deletedLoading}
      />

      {/* Phân trang */}
      <div className="flex justify-end items-center gap-3 mt-4">
        <Button disabled={page <= 1} onClick={() => handleChangePage(page - 1)}>
          Trang trước
        </Button>
        <span className="text-sm font-medium">Trang {page}</span>
        <Button
          disabled={bookList.length < limit}
          onClick={() => handleChangePage(page + 1)}
        >
          Trang sau
        </Button>
      </div>

      {/* Modal Thêm / Sửa sách */}
      <Modal
        title={editingItem ? 'Cập nhật thông tin sách' : 'Thêm sách mới'}
        open={isModalOpen}
        onCancel={handleCloseModal}
        onOk={() => form.submit()}
        confirmLoading={createLoading || updateLoading}
        okText={editingItem ? 'Lưu thay đổi' : 'Thêm mới'}
        cancelText="Hủy"
      >
        <AppForm form={form} layout="vertical" onFinish={handleSubmit}>
          <FormField
            name="title"
            label="Tên sách"
            rules={[{ required: true, message: 'Vui lòng nhập tên sách!' }]}
          >
            <InputField placeholder="Nhập tên sách" />
          </FormField>

          <FormField
            name="author"
            label="Tác giả"
            rules={[{ required: true, message: 'Vui lòng nhập tên tác giả!' }]}
          >
            <InputField placeholder="Nhập tên tác giả" />
          </FormField>

          <FormField
            name="price"
            label="Giá tiền (VNĐ)"
            rules={[{ required: true, message: 'Vui lòng nhập giá tiền!' }]}
          >
            <InputNumberField
              className="w-full"
              min={0}
              step={1000}
              placeholder="Nhập giá sách"
            />
          </FormField>
        </AppForm>
      </Modal>
    </div>
  );
}
