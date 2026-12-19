type Request = { reparation_type?: string; domicile_request?: { status?: string }; workshop_request?: { status?: string } };
export function warrantyPriorityLabel(request: Request): string {
  const job = request.domicile_request || request.workshop_request;
  return request.reparation_type === 'warranty' && !!job && !['Completed','Cancelled','Final Price Rejected'].includes(job.status || '') ? 'Urgente · Garantie' : 'Normale';
}
