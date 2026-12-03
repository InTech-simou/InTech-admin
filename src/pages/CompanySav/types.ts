export type Company = { id: number; name: string; public_code: string | null; device_products_count?: number; service_requests_count?: number; logo_url?: string | null };
export type CompanyDeviceChoice = { id: number; name_fr: string; name_ar: string; brand: string; model_number: string | null; description_fr: string | null; description_ar: string | null; image_url: string | null; device_key: string; is_active: boolean };
export type Convention = { id: number; starts_at: string; ends_at: string | null; terminated_at: string | null; is_in_force: boolean };
