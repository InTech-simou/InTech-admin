import { QRCodeSVG } from 'qrcode.react';
import { Copy, DocumentDownload } from 'iconsax-react';
import { showToast } from '../../../components/ToastCenter/ToastCenter';

type Props = { companyName: string; code: string | null };

export function CompanySavQr(props: Props) {
  const { companyName, code } = props;
  const link = code ? `intech:///reparation/warranty/company-sav-claim?code=${code}` : null;

  const handleCopy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      showToast({ tone: 'success', title: 'Lien copié' });
    } catch {
      showToast({ tone: 'error', title: 'Copie impossible. Sélectionnez le lien ci-dessous.' });
    }
  };

  const handleDownload = () => {
    const svg = document.getElementById(`company-sav-qr-${code}`);
    if (!(svg instanceof SVGSVGElement)) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const file = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const href = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = `sav-${companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    anchor.click();
    URL.revokeObjectURL(href);
  };

  return <div className="company-sav-qr">
    <div className="company-sav-qr-copy">
      <strong>Code QR de l’entreprise</strong>
      <p>Un seul code pour {companyName}. Le scan ajoute cette entreprise au compte client. INTECH vérifie chaque demande avant d’envoyer un technicien. Pour ce test, l’application doit déjà être installée.</p>
      {link && <code>{link}</code>}
      <div className="company-sav-qr-actions">
        <button type="button" onClick={handleCopy} disabled={!link}><Copy size={16} /> Copier le lien</button>
        <button type="button" onClick={handleDownload} disabled={!link}><DocumentDownload size={16} /> Télécharger le QR</button>
      </div>
    </div>
    <div className="company-sav-qr-art" aria-label={`Code QR SAV de ${companyName}`}>
      {link ? <QRCodeSVG id={`company-sav-qr-${code}`} value={link} size={148} level="M" marginSize={2} /> : <span>Code indisponible</span>}
    </div>
  </div>;
}
