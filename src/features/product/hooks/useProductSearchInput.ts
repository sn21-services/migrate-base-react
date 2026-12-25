import { useEffect, useState } from 'react';
import useDebounce from './useDebounce';

interface useProductSearchInputProps {
  searchText: string;
  onSearchChange: (params: Record<string, string | null>) => void;
}

export default function useProductSearchInput({
  searchText,
  onSearchChange,
}: useProductSearchInputProps) {
  const [inputValue, setInputValue] = useState<string>(searchText);
  const debouncedInput = useDebounce(inputValue, 300);

  useEffect(() => {
    const trimmed = debouncedInput.trim();
    if (trimmed === searchText) return;
    onSearchChange({ q: trimmed, page: '1' });
  }, [debouncedInput, searchText, onSearchChange]);
  return {
    inputValue,
    setInputValue,
  };
}
