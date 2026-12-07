import { Button } from 'antd';
import { useState } from 'react';
import type {
  ProductFormValues,
  ProductItem,
  TypeProductInfo,
} from '../../types/product.types';
import ProductFormModal from '../../components/ProductFormModal';
import ProductDetailModal from '../../components/ProductDetailModal';
import { useQueryClient } from '@tanstack/react-query';
import {
  useAddMutation,
  useDeletedMutation,
  useUpdateMutation,
} from '../../services/product.services';
import useProductsList from '../../hooks/useProductsList';
import useProductSearchParams from '../../hooks/useProductSearchParams';
import useProductSearchInput from '../../hooks/useProductSearchInput';
import useProductDetail from '../../hooks/useProductDetail';
import ProductTable from '../../components/ProductTable';
import ProductToolbar from '../../components/ProductToolbar';
import AppMessage from '@/components/Form/AppMessage/AppMessage';

export default function Products() {
  const queryClient = useQueryClient();
  const [openFormModal, setOpenFormModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ProductFormValues | null>(
    null
  );

  const { success, error } = AppMessage;

  const {
    searchText,
    currentPage,
    pageSize,
    queryParams,
    resetUrlParams,
    sortOption,
    updateUrlParams,
  } = useProductSearchParams();

  const { inputValue, setInputValue } = useProductSearchInput({
    searchText,
    onSearchChange: updateUrlParams,
  });

  const { products, total, isError, isLoading, refetch } =
    useProductsList(queryParams);

  const {
    productDetail,
    isLoadingDetail,
    selectedProductId,
    setSelectedProductId,
  } = useProductDetail();
  const { mutate: addProduct, isPending: addLoading } = useAddMutation();
  const { mutate: updateProduct, isPending: updateLoading } =
    useUpdateMutation();
  const { mutate: deletedProduct } = useDeletedMutation();

  const handleCloseForm = () => {
    setOpenFormModal(false);
    setEditingItem(null);
  };
  const mapRecordToFormValue = (record: ProductItem): ProductFormValues => ({
    ...record,
    thumbnail: record.thumbnail
      ? [
          {
            uid: crypto.randomUUID(),
            name: 'thumbnail.png',
            status: 'done',
            url: record.thumbnail,
          },
        ]
      : [],
    images: (record.images || []).map((url, index) => ({
      uid: crypto.randomUUID(),
      name: `image-${index + 1}.png`,
      status: 'done',
      url,
    })),
  });

  const handleOpenCreate = () => {
    setEditingItem(null);
    setOpenFormModal(true);
  };

  const handleOpenEdit = (record: ProductItem) => {
    setEditingItem(mapRecordToFormValue(record));
    setOpenFormModal(true);
  };

  const handleDeleted = (id: number) => {
    deletedProduct(id, {
      onSuccess: () => {
        success('Xóa sản phẩm thành công!');
        queryClient.invalidateQueries({ queryKey: ['products'] });
      },
      onError: () => {
        error('Xóa sản phẩm thất bại!');
      },
    });
  };

  const handleFormSubmit = (payload: TypeProductInfo) => {
    if (editingItem && editingItem.id !== undefined) {
      updateProduct(
        { id: editingItem.id, data: payload },
        {
          onSuccess: () => {
            success('Cập nhật sản phẩm thành công!');
            queryClient.invalidateQueries({ queryKey: ['products'] });
            handleCloseForm();
          },
          onError: () => {
            error('Cập nhật sản phẩm thất bại!');
          },
        }
      );
    } else {
      addProduct(payload, {
        onSuccess: () => {
          success('Thêm sản phẩm thành công!');
          queryClient.invalidateQueries({ queryKey: ['products'] });
          handleCloseForm();
        },
        onError: () => {
          error('Thêm sản phẩm thất bại!');
        },
      });
    }
  };

  if (isError) {
    return (
      <div className="p-4">
        <p className="text-red-500 mb-2">Lỗi tải danh sách sản phẩm!</p>
        <Button onClick={() => refetch()}>Thử lại</Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="font-bold text-2xl mb-2">Products</h2>

      <ProductToolbar
        inputValue={inputValue}
        searchText={searchText}
        onCreate={handleOpenCreate}
        onReset={resetUrlParams}
        onInputChange={setInputValue}
        onSearch={val => updateUrlParams({ q: val.trim(), page: '1' })}
        onSortChange={val => updateUrlParams({ sort: val, page: '1' })}
        sortOption={sortOption}
      />

      <ProductTable
        products={products}
        total={total}
        currentPage={currentPage}
        isLoading={isLoading}
        onPageChange={(page, size) =>
          updateUrlParams({ page: String(page), limit: String(size) })
        }
        onViewDetail={setSelectedProductId}
        pageSize={pageSize}
        onDelete={handleDeleted}
        onEdit={handleOpenEdit}
      />

      <ProductDetailModal
        key={selectedProductId ?? 'closed'}
        open={selectedProductId !== null}
        product={productDetail}
        isLoading={isLoadingDetail}
        onClose={() => setSelectedProductId(null)}
      />

      <ProductFormModal
        key={
          openFormModal
            ? editingItem
              ? `form-edit-${editingItem.id}`
              : 'form-create'
            : 'form-closed'
        }
        open={openFormModal}
        editingItem={editingItem}
        isSubmitting={editingItem ? updateLoading : addLoading}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}
