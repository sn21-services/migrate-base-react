import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type {
  ProductListResponse,
  ProductQueryParams,
} from '../types/product.types';
import { getProductsApi } from '../api/product.api';

export default function useProductsList(queryParams: ProductQueryParams) {
  const { data, isLoading, isError, refetch } = useQuery<ProductListResponse>({
    queryKey: ['products', queryParams],
    queryFn: async () => (await getProductsApi(queryParams)).data,
    placeholderData: keepPreviousData,
  });
  return {
    products: data?.products || [],
    total: data?.total,
    isLoading,
    isError,
    refetch,
  };
}
