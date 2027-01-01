import type { ApiRecord } from '../types';

export function savRequestStatus(child: ApiRecord): string {
  if (child.repair_status === 'COMPLETED') return 'Réparation terminée';
  if (child.repair_status === 'REPAIR_RECORDED' || child.repair) return 'Travaux enregistrés';
  if (child.repair_status === 'DIAGNOSED' || child.diagnostic) return 'Diagnostic enregistré';
  if (child.repair_status === 'DEVICE_IDENTIFIED' || child.device_identified_at) return 'Appareil identifié';
  if (child.arrived_at) return 'Technicien arrivé';
  if (child.journey_started_at) return 'Technicien en route';
  if (child.assignment_status === 'accepted') return 'Technicien assigné';
  if (child.assignment_status === 'pending') return 'Réponse attendue';
  if (child.verification_status === 'NEEDS_CLIENT_CALL') return 'À appeler';
  if (child.verification_status === 'VERIFIED') return 'Vérifiée';
  return String(child.status || '—');
}
