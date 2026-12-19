import type { TechnicianCommission } from '../types';

type Props = { entries: TechnicianCommission['recent_commissions'] };
const money = (amount: number) => `${amount.toLocaleString('fr-DZ', { maximumFractionDigits: 2 })} DA`;

export function CommissionHistory(props: Props) {
  const { entries } = props;
  return <section className="commission-history"><h3>Dernières commissions enregistrées</h3>
    {!entries.length ? <p className="commission-help">Les prochaines réparations terminées apparaîtront ici. Les anciennes réparations ne sont pas recalculées.</p> : <div className="commission-history-scroll"><table><thead><tr><th>Réparation</th><th>Taux</th><th>Main-d’œuvre</th><th>Part INTECH</th><th>Net technicien</th></tr></thead><tbody>{entries.map(entry => <tr key={entry.id}><th scope="row">{entry.reference || `${entry.repair_kind} #${entry.repair_id}`}</th><td>{entry.percentage}%</td><td>{entry.labour === null ? 'Non renseignée' : money(entry.labour)}</td><td>{entry.status === 'pending_breakdown' ? 'En attente' : money(entry.commission)}</td><td>{money(entry.net)}</td></tr>)}</tbody></table></div>}
  </section>;
}
