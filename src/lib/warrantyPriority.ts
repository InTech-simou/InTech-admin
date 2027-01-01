type Request = { is_urgent?: boolean; ac_request?: { status?: string }; sav_company_request?: { repair_status?: string }; reparation_type?: string; domicile_request?: { status?: string }; workshop_request?: { status?: string } };
export function warrantyPriorityLabel(request: Request): string {
  const job = request.domicile_request || request.workshop_request;
  const state = job?.status || request.ac_request?.status || request.sav_company_request?.repair_status;
  if (['Completed', 'COMPLETED', 'Cancelled', 'Final Price Rejected', 'Offer Rejected'].includes(state || '')) return 'Normale';
  return request.reparation_type === 'warranty' && !!job ? 'Urgente · Garantie' : request.is_urgent ? 'Urgente' : 'Normale';
}
