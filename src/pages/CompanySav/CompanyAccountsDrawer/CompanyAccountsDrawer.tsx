import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CloseCircle as X, Profile2User, Add, ArrowLeft2 } from 'iconsax-react';
import { apiRequest } from '../../../config/api';
import type { Company } from '../types';

type CompanyAccount = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  admin_role: string;
  sav_company_id: number | null;
  activated_at: string | null;
  is_blocked: boolean;
};

type CompanyAccountsDrawerProps = {
  base: string;
  token: string | null;
  company?: Company;
  onClose: () => void;
};

const errorText = (reason: unknown) => reason instanceof Error ? reason.message : 'Opération impossible.';

export function CompanyAccountsDrawer(props: CompanyAccountsDrawerProps) {
  const { base, token, company, onClose } = props;
  const [accounts, setAccounts] = useState<CompanyAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [invitationUrl, setInvitationUrl] = useState('');

  const loadAccounts = useCallback(async () => {
    if (!company) return;
    setLoading(true);
    try {
      const response = await apiRequest<{ admins: CompanyAccount[] }>(base, token, '/admin/admins');
      setAccounts(response.admins.filter(account => account.admin_role === 'sav_company' && Number(account.sav_company_id) === company.id));
      setError('');
    } catch (reason) { setError(errorText(reason)); }
    finally { setLoading(false); }
  }, [base, token, company]);

  useEffect(() => { void loadAccounts(); }, [loadAccounts]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!company || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await apiRequest<{ message: string; invitation_url?: string | null }>(base, token, '/admin/admins', {
        method: 'POST',
        body: JSON.stringify({ first_name: firstName.trim(), last_name: lastName.trim(), email: email.trim(), role: 'sav_company', sav_company_id: company.id }),
      });
      setNotice(response.message);
      setInvitationUrl(response.invitation_url || '');
      setFirstName(''); setLastName(''); setEmail(''); setCreating(false);
      await loadAccounts();
    } catch (reason) { setError(errorText(reason)); }
    finally { setBusy(false); }
  };

  const handleResend = async (account: CompanyAccount) => {
    setBusyId(account.id); setError(''); setNotice(''); setInvitationUrl('');
    try {
      const response = await apiRequest<{ message: string; invitation_url?: string | null }>(base, token, `/admin/admins/${account.id}/resend-invite`, { method: 'POST' });
      setNotice(response.message);
      setInvitationUrl(response.invitation_url || '');
    } catch (reason) { setError(errorText(reason)); }
    finally { setBusyId(null); }
  };

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(invitationUrl); setNotice('Lien copié. Transmettez-le uniquement à la personne invitée.'); }
    catch { setError('Copie impossible. Sélectionnez le lien et copiez-le manuellement.'); }
  };

  const handleToggle = async (account: CompanyAccount) => {
    setBusyId(account.id); setError(''); setNotice('');
    try {
      await apiRequest(base, token, `/admin/admins/${account.id}/${account.is_blocked ? 'unblock' : 'block'}`, { method: 'POST' });
      await loadAccounts();
      setNotice(account.is_blocked ? 'Compte réactivé.' : 'Compte bloqué.');
    } catch (reason) { setError(errorText(reason)); }
    finally { setBusyId(null); }
  };

  return <div className="mutation-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="mutation-drawer company-technician-drawer" role="dialog" aria-modal="true" aria-label={`Comptes de ${company?.name || 'l’entreprise'}`}>
      <div className="mutation-head"><div><span className="eyebrow">ACCÈS ENTREPRISE</span><h2>Comptes · {company?.name}</h2></div><button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><X size={19} /></button></div>
      <div className="company-technician-drawer-body">
        <p className="company-technician-help">Ces personnes pourront voir uniquement les demandes SAV de cette entreprise. Chaque nouveau compte reçoit une invitation pour choisir son mot de passe.</p>
        {notice && <div className="company-accounts-notice" role="status">{notice}</div>}
        {invitationUrl && <div className="company-invitation-link"><label htmlFor="company-invitation-url">Lien personnel d’activation · valable 7 jours</label><input id="company-invitation-url" readOnly value={invitationUrl} onFocus={event => event.currentTarget.select()} /><button type="button" className="button primary" onClick={() => void handleCopy()}>Copier le lien</button><small>Il ne sera plus affiché après fermeture de ce panneau.</small></div>}
        {error && <div className="api-error" role="alert">{error}</div>}
        {creating ? <form className="company-accounts-form" onSubmit={handleSubmit}>
          <div className="company-sav-section-title"><h4>Nouveau compte</h4><button type="button" className="company-sav-section-action" onClick={() => { setCreating(false); setError(''); }}><ArrowLeft2 size={14} /> Retour</button></div>
          <label className="mutation-field"><span>Prénom *</span><input required maxLength={20} value={firstName} onChange={event => setFirstName(event.target.value)} /></label>
          <label className="mutation-field"><span>Nom *</span><input required maxLength={20} value={lastName} onChange={event => setLastName(event.target.value)} /></label>
          <label className="mutation-field"><span>Email *</span><input required type="email" value={email} onChange={event => setEmail(event.target.value)} /></label>
          <button className="button primary" disabled={busy}>{busy ? 'Envoi…' : 'Créer et envoyer l’invitation'}</button>
        </form> : <>
          <div className="company-sav-section-title"><h4>Accès au tableau de bord</h4><button type="button" className="company-sav-section-action" onClick={() => { setError(''); setNotice(''); setCreating(true); }}><Add size={15} /> Ajouter un compte</button></div>
          {loading ? <p className="company-sav-empty">Chargement des comptes…</p> : accounts.length === 0 ? <p className="company-sav-empty">Aucun compte pour cette entreprise.</p> : <div className="company-technician-list">{accounts.map(account => <div className="company-technician-row" key={account.id}><Profile2User size={20} /><span><strong>{account.first_name} {account.last_name}</strong><small>{account.email}</small><small>{account.is_blocked ? 'Bloqué' : account.activated_at ? 'Actif' : 'Invitation en attente'}</small></span>{!account.activated_at && <button type="button" className="button subtle" disabled={busyId !== null} onClick={() => void handleResend(account)}>Nouveau lien</button>}<button type="button" className="button subtle" disabled={busyId !== null} onClick={() => void handleToggle(account)}>{account.is_blocked ? 'Réactiver' : 'Bloquer'}</button></div>)}</div>}
        </>}
      </div>
      <div className="mutation-actions"><button type="button" className="button subtle" onClick={onClose}>Fermer</button></div>
    </section>
  </div>;
}
