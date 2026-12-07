import { useSearchParams } from 'react-router';
import type { ProductQueryParams } from '../types/product.types';
import { useCallback } from 'react';

export default function useProductSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchText = searchParams.get('q') || '';
  const sortOption = searchParams.get('sort') || 'default';
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const [sortBy, order] =
    sortOption !== 'default'
      ? (sortOption.split('-') as [
          ProductQueryParams['sortBy'],
          ProductQueryParams['order'],
        ])
      : [undefined, undefined];
  const queryParams: ProductQueryParams = {
    q: searchParams.get('q') || '',
    limit: pageSize,
    sortBy,
    order,
    skip: (currentPage - 1) * pageSize,
  };

  const updateUrlParams = useCallback(
    (newParams: Record<string, string | null>) => {
      setSearchParams(prevParams => {
        const nextParams = new URLSearchParams(prevParams);
        Object.entries(newParams).forEach(([key, value]) => {
          if (
            !value ||
            value === 'default' ||
            (key === 'page' && value === '1') ||
            (key === 'limit' && value === '10')
          ) {
            nextParams.delete(key);
          } else {
            nextParams.set(key, value);
          }
        });
        return nextParams;
      });
    },
    [setSearchParams]
  );
  const resetUrlParams = useCallback(() => {
    setSearchParams({});
  }, [setSearchParams]);

  return {
    queryParams,
    searchText,
    sortOption,
    currentPage,
    pageSize,
    updateUrlParams,
    resetUrlParams,
  };
}
