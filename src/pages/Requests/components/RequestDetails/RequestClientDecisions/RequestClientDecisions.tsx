type DecisionRecord = {
  id: number;
  stage: string;
  decision: string;
  quoted_total: string | number;
  recorded_at: string;
  recorded_by?: { first_name?: string; last_name?: string } | null;
};
type Props = { decisions: DecisionRecord[] };

export function RequestClientDecisions(props: Props) {
  const { decisions } = props;
  return <div className="request-client-decisions">
    <p className="request-detail-hint">Le client n’a pas l’application. Ces décisions ont été déclarées par le technicien présent, et non envoyées depuis le compte du client.</p>
    {decisions.map(decision => <div key={decision.id} className="request-detail-value" style={{ marginTop: 16 }}>
      <span>{decision.stage === 'diagnostic' ? 'Estimation du diagnostic' : 'Prix final'} · {decision.decision === 'accepted' ? 'Accepté' : 'Refusé'}</span>
      <b>{Number(decision.quoted_total).toLocaleString('fr-DZ')} DA</b>
      <small>Déclaré par {[decision.recorded_by?.first_name, decision.recorded_by?.last_name].filter(Boolean).join(' ') || 'Technicien indisponible'} · {new Date(decision.recorded_at).toLocaleString('fr-DZ', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Algiers' })}</small>
    </div>)}
  </div>;
}
