export type TableColumnAlign = 'left' | 'right' | 'center'

export interface BreadcrumbItem {
  label: string;
  icon?: string;
}

export interface SelectOption<TValue = string> {
  label: string;
  value: TValue;
}

export interface TableColumn<TRow = unknown> {
  name: string;
  label: string;
  field: keyof TRow | string | ((row: TRow) => unknown);
  align?: TableColumnAlign;
  sortable?: boolean;
}
