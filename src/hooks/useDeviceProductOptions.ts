import { useEffect, useState } from 'react';
import { apiRequest } from '../config/api';

type DeviceProduct = { id: number; name_fr: string };

export function useDeviceProductOptions(base: string, token: string) {
  const [options, setOptions] = useState<{ label: string; value: string }[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    apiRequest<{ data: DeviceProduct[] }>(base, token, '/admin/device-products')
      .then(response => { if (active) setOptions(response.data.map(device => ({ label: device.name_fr, value: String(device.id) }))); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : String(reason)); });
    return () => { active = false; };
  }, [base, token]);
  return { options, error };
}
