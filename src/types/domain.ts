export type CategoryDetail = { id: string; category_id: string; name: string };
export type Category = { id: string; name: string; emoji: string; kind: "expense" | "income"; is_active: boolean; is_system_default: boolean; details: CategoryDetail[] };
export type ParseItem = { amount: string; category: string; detail: string | null; merchant: string | null; note: string | null; confidence: number };
export type ParseResult = { currency: string; items: ParseItem[] };
