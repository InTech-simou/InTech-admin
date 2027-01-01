import { useState, type FormEvent } from 'react';
import { Add, CloseCircle as X, Edit2 } from 'iconsax-react';
import { apiRequest } from '../../../config/api';
import './diagnostic-issues.css';

type Issue = { id: number; title_fr: string; title_ar: string; is_active: boolean };
type Domain = { id: number; name_fr: string; issues: Issue[] };
type Props = { base: string; token: string | null; domain: Domain; onClose: () => void; onChanged: () => void };

export function DiagnosticIssuesDrawer(props: Props) {
  const { base, token, domain, onClose, onChanged } = props;
  const [editing, setEditing] = useState<Issue | 'new' | null>(null);
  const [french, setFrench] = useState('');
  const [arabic, setArabic] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function startEdit(issue: Issue | 'new') {
    setEditing(issue);
    setFrench(issue === 'new' ? '' : issue.title_fr);
    setArabic(issue === 'new' ? '' : issue.title_ar);
    setError('');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || busy) return;
    setBusy(true); setError('');
    try {
      const isNew = editing === 'new';
      await apiRequest(base, token, isNew ? `/admin/diagnostic-domains/${domain.id}/issues` : `/admin/diagnostic-domains/issues/${editing.id}`, {
        method: isNew ? 'POST' : 'PUT', body: JSON.stringify({ title_fr: french.trim(), title_ar: arabic.trim() }),
      });
      setEditing(null);
      onChanged();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Enregistrement impossible.'); }
    finally { setBusy(false); }
  }

  async function toggle(issue: Issue) {
    if (busy) return;
    setBusy(true); setError('');
    try {
      await apiRequest(base, token, `/admin/diagnostic-domains/issues/${issue.id}`, {
        method: 'PUT', body: JSON.stringify({ is_active: !issue.is_active }),
      });
      onChanged();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Modification impossible.'); }
    finally { setBusy(false); }
  }

  return <div className="mutation-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="mutation-drawer diagnostic-issues-drawer" role="dialog" aria-modal="true" aria-label={`Pannes de ${domain.name_fr}`}>
      <div className="mutation-head"><div><span className="eyebrow">DIAGNOSTIC TECHNICIEN</span><h2>Pannes · {domain.name_fr}</h2></div><button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><X size={19} /></button></div>
      <div className="diagnostic-issues-body">
        <p className="diagnostic-issues-help">Ces pannes apparaissent sous « {domain.name_fr} » dans le diagnostic du technicien. Une panne inactive reste enregistrée, mais n’apparaît plus dans l’application.</p>
        {error && <div className="api-error" role="alert">{error}</div>}
        {editing ? <form className="diagnostic-issues-form" onSubmit={save}>
          <h3>{editing === 'new' ? 'Ajouter une panne' : 'Modifier la panne'}</h3>
          <label className="mutation-field"><span>Nom en français *</span><input required maxLength={255} value={french} onChange={event => setFrench(event.target.value)} /></label>
          <label className="mutation-field"><span>Nom en arabe *</span><input required maxLength={255} value={arabic} onChange={event => setArabic(event.target.value)} /></label>
          <div className="mutation-actions"><button type="button" className="button subtle" onClick={() => setEditing(null)}>Annuler</button><button className="button primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button></div>
        </form> : <>
          <div className="diagnostic-issues-toolbar"><strong>{domain.issues.length} panne{domain.issues.length === 1 ? '' : 's'}</strong><button type="button" className="button primary" onClick={() => startEdit('new')}><Add size={16} /> Ajouter</button></div>
          {domain.issues.length === 0 ? <p className="diagnostic-issues-empty">Aucune panne enregistrée pour ce domaine.</p> : <div className="diagnostic-issues-list">{domain.issues.map(issue => <div className="diagnostic-issue" key={issue.id}>
            <div><strong>{issue.title_fr}</strong><small dir="auto">{issue.title_ar}</small><span className={issue.is_active ? 'diagnostic-issue-active' : 'diagnostic-issue-inactive'}>{issue.is_active ? 'Visible dans l’application' : 'Masquée'}</span></div>
            <button type="button" className="icon-button" aria-label={`Modifier ${issue.title_fr}`} onClick={() => startEdit(issue)}><Edit2 size={17} /></button>
            <button type="button" className="button subtle" disabled={busy} onClick={() => void toggle(issue)}>{issue.is_active ? 'Masquer' : 'Afficher'}</button>
          </div>)}</div>}
        </>}
      </div>
    </section>
  </div>;
}
