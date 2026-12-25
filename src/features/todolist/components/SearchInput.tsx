import { Input } from 'antd';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchInput = ({
  value,
  onChange,
  onSearch,
  placeholder,
  className,
}: SearchInputProps) => {
  return (
    <Input.Search
      className={className}
      placeholder={placeholder}
      allowClear
      value={value}
      onChange={e => onChange(e.target.value)}
      onSearch={onSearch}
    />
  );
};
