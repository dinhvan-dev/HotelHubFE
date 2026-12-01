export interface SelectOption<T = string> {
  value: T;
  label: string;
}

/**
 * Chuyển đổi một Record<Key, Label> thành mảng SelectOption[]
 * Dùng trực tiếp cho các thẻ <select>, RadioGroup, Combobox trong Form
 */
export function toOptions<T extends string>(labelsRecord: Record<T, string>): SelectOption<T>[] {
  return (Object.keys(labelsRecord) as T[]).map((key) => ({
    value: key,
    label: labelsRecord[key],
  }));
}
