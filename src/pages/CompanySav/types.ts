export type Company = { id: number; name: string; device_products_count?: number; service_requests_count?: number; logo_url?: string | null };
export type CompanyDeviceChoice = { id: number; name_fr: string; name_ar: string; device_key: string; is_active: boolean };
export type Convention = { id: number; starts_at: string; ends_at: string | null; terminated_at: string | null; is_in_force: boolean };
