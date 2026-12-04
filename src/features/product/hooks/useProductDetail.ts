import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { ProductItem } from '../types/product.types';
import { getProductDetailApi } from '../api/product.api';

export default function useProductDetail() {
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const { data: productDetail, isLoading: isLoadingDetail } =
    useQuery<ProductItem>({
      queryKey: ['product-detail', selectedProductId],
      queryFn: async () => (await getProductDetailApi(selectedProductId!)).data,
      enabled: selectedProductId !== null,
    });
  return {
    productDetail,
    isLoadingDetail,
    selectedProductId,
    setSelectedProductId,
  };
}
