import { Add as Plus, CloseCircle as Close, Edit2 as Edit, Trash as Trash } from 'iconsax-react';

export type DiagnosticIssue = {
  id: number;
  title_fr: string;
  title_ar: string;
  is_active: boolean;
};

export type DiagnosticDomain = {
  id: number;
  name_fr: string;
  issues: DiagnosticIssue[];
};

type DiagnosticIssuesDrawerProps = {
  domain: DiagnosticDomain;
  onClose: () => void;
  onAdd?: () => void;
  onEdit: (issue: DiagnosticIssue) => void;
  onDelete: (issue: DiagnosticIssue) => void;
};

export function DiagnosticIssuesDrawer(props: DiagnosticIssuesDrawerProps) {
  const { domain, onClose, onAdd, onEdit, onDelete } = props;
  const issues = domain.issues ?? [];

  return <div className="mutation-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="mutation-drawer diagnostic-issues-drawer" role="dialog" aria-modal="true" aria-label={`Pannes techniques · ${domain.name_fr}`}>
      <div className="mutation-head">
        <div><span className="eyebrow">DIAGNOSTIC DU TECHNICIEN</span><h2>{domain.name_fr}</h2></div>
        <button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><Close size={19} /></button>
      </div>
      <p className="diagnostic-issues-description">Ces pannes apparaissent sous cette catégorie dans l’application du technicien. Elles ne changent pas les choix proposés au client.</p>
      <div className="diagnostic-issues-toolbar">
        <strong>{issues.length} panne{issues.length !== 1 ? 's' : ''}</strong>
        <button type="button" className="button primary" onClick={onAdd}><Plus size={15} />Ajouter une panne</button>
      </div>
      {issues.length === 0 ? <p className="diagnostic-issues-empty">Aucune panne technique dans cette catégorie.</p> :
        <ul className="diagnostic-issues-list">{issues.map(issue =>
          <li key={issue.id}>
            <div className="diagnostic-issue-name"><strong>{issue.title_fr}</strong><span>{issue.title_ar}</span></div>
            <span className={`diagnostic-issue-status ${issue.is_active ? 'is-active' : ''}`}>{issue.is_active ? 'Actif' : 'Masqué'}</span>
            <div className="diagnostic-issue-actions">
              <button type="button" className="icon-button" aria-label={`Modifier ${issue.title_fr}`} onClick={() => onEdit(issue)}><Edit size={16} /></button>
              <button type="button" className="icon-button is-danger" aria-label={`Supprimer ${issue.title_fr}`} onClick={() => onDelete(issue)}><Trash size={16} /></button>
            </div>
          </li>
        )}</ul>}
    </section>
  </div>;
}
