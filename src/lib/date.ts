export const localMonth = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
export const localDay = (d: Date) => `${localMonth(d)}-${String(d.getDate()).padStart(2, "0")}`;
