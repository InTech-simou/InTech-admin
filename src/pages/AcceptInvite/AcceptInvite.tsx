import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock as LockKeyhole, ShieldTick as ShieldCheck } from 'iconsax-react';
import { API_BASE_URL, apiRequest } from '../../config/api';
import appIcon from '../../assets/intech-app-icon.png';
import './accept-invite.css';

export function AcceptInvite() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || busy) return;
    if (password !== confirmation) { setError('Les mots de passe ne correspondent pas.'); return; }
    setBusy(true); setError('');
    try {
      await apiRequest(API_BASE_URL, null, '/admin/accept-invite', {
        method: 'POST', body: JSON.stringify({ token, password }),
      });
      window.history.replaceState(null, '', '/accept-invite');
      setPassword(''); setConfirmation(''); setComplete(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Activation impossible.'); }
    finally { setBusy(false); }
  };

  return <main className="auth-page invite-page"><section className="login-content">
    <div className="api-login-card">
      <div className="login-form-mark"><span className="brand-mark brand-image-mark"><img src={appIcon} alt="" /></span><span>INTECH</span></div>
      <span className="eyebrow">ACCÈS ENTREPRISE</span>
      <h2>{complete ? 'Compte activé' : 'Activez votre compte'}</h2>
      <p>{complete ? 'Votre mot de passe est prêt. Vous pouvez maintenant vous connecter.' : 'Choisissez un mot de passe pour accéder au tableau de bord de votre entreprise.'}</p>
      {complete ? <Link className="button primary full-button" to="/login">Se connecter</Link> : token ? <form className="invite-form" onSubmit={handleSubmit}>
        <label>Nouveau mot de passe<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} /></label>
        <label>Confirmer le mot de passe<input required minLength={8} type="password" autoComplete="new-password" value={confirmation} onChange={event => setConfirmation(event.target.value)} /></label>
        {error && <div className="api-error" role="alert">{error}</div>}
        <button className="button primary full-button" disabled={busy}><LockKeyhole size={16} />{busy ? 'Activation…' : 'Activer mon compte'}</button>
      </form> : <><div className="api-error" role="alert">Le lien d’invitation est incomplet. Ouvrez le lien reçu par email.</div><Link to="/login">Retour à la connexion</Link></>}
      <div className="login-form-foot"><ShieldCheck size={14} /><span>Votre lien d’invitation est personnel et utilisable une seule fois.</span></div>
    </div>
  </section></main>;
}
