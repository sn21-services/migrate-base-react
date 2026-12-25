import { Button, Input, Select } from 'antd';

interface ProductToolbarProps {
  inputValue: string;
  searchText: string;
  sortOption: string;
  onInputChange: (value: string) => void;
  onSearch: (value: string) => void;
  onSortChange: (value: string) => void;
  onReset: () => void;
  onCreate: () => void;
}
const SORT_OPTIONS = [
  { value: 'default', label: 'Sắp xếp: Mặc định' },
  { value: 'title-asc', label: 'Tên: A -> Z' },
  { value: 'title-desc', label: 'Tên: Z -> A' },
  { value: 'price-asc', label: 'Giá: Thấp → Cao' },
  { value: 'price-desc', label: 'Giá: Cao → Thấp' },
  { value: 'rating-desc', label: 'Đánh giá: Cao nhất' },
];
export default function ProductToolbar({
  inputValue,
  searchText,
  sortOption,
  onInputChange,
  onSearch,
  onSortChange,
  onReset,
  onCreate,
}: ProductToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-4">
      <Input.Search
        placeholder="Nhập tên sản phẩm"
        enterButton="Tìm kiếm"
        allowClear
        value={inputValue}
        onSearch={onSearch}
        onChange={e => onInputChange(e.target.value)}
        style={{ flex: 1 }}
      />

      <Select
        value={sortOption}
        onChange={onSortChange}
        getPopupContainer={trigger => trigger.parentElement}
        style={{ width: 200 }}
        options={SORT_OPTIONS.map(sort => ({
          label: sort.label,
          value: sort.value,
        }))}
      />

      {(searchText || sortOption !== 'default') && (
        <Button onClick={onReset}>Đặt lại</Button>
      )}

      <Button type="primary" onClick={onCreate}>
        Thêm sản phẩm
      </Button>
    </div>
  );
}
