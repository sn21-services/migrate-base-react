import { useMutation, useQuery } from '@tanstack/react-query';
import type { ProductItem, TypeProductInfo } from '../types/product.types';
import { ProductPathEnum } from '../constants/product.path';
import { instanceApi } from '@/api/base-api';
import type { ReactNode } from 'react';
import {
  addProductApi,
  deletedProductApi,
  updateProductApi,
} from '../api/product.api';

export const formatProductPayload = (
  data: TypeProductInfo
): TypeProductInfo => {
  return {
    ...data,
    thumbnail: data.thumbnail || '',
    images:
      Array.isArray(data.images) && data.images.length > 0 ? data.images : [],
  };
};

export const DEFAULT_FORM_VALUES: Partial<TypeProductInfo> = {
  title: '',
  description: '',
  category: 'smartphones',
  price: 0,
  discountPercentage: 0,
  rating: 0,
  stock: 1,
  tags: [],
  brand: '',
  sku: '',
  weight: 0,
  dimensions: { width: 0, height: 0, depth: 0 },
  warrantyInformation: '1 year warranty',
  shippingInformation: 'Ships in 1-2 business days',
  availabilityStatus: 'In Stock',
  reviews: [],
  returnPolicy: '30 days return policy',
  minimumOrderQuantity: 1,
  thumbnail: '',
  images: [],
};

export function useCategoryList() {
  const { data: categoryData = [], isLoading } = useQuery({
    queryKey: ['categoryList'],
    queryFn: async () => {
      const res = await instanceApi.get<string[]>(
        `${ProductPathEnum.PRODUCTS}/category-list`
      );
      return res.data;
    },
  });
  return { categoryData, isLoading };
}

export type objectItem = {
  key: keyof ProductItem;
  label: string;
  render?: (product: ProductItem) => ReactNode;
};

export function useAddMutation() {
  return useMutation({
    mutationFn: (newData: TypeProductInfo) => addProductApi(newData),
  });
}

export function useUpdateMutation() {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number | string;
      data: Partial<TypeProductInfo>;
    }) => updateProductApi(id, data),
  });
}

export function useDeletedMutation() {
  return useMutation({
    mutationFn: (id: number | string) => deletedProductApi(id),
  });
}
