import { useState } from 'react';
import { DocumentDownload } from 'iconsax-react';
import { downloadTableExcel, type ExportColumn } from '../../lib/tableExport';
import { showToast } from '../ToastCenter/ToastCenter';

type TableExportButtonProps = { columns: ExportColumn[]; rows: Record<string, unknown>[]; title?: string; total?: number };

export function TableExportButton(props: TableExportButtonProps) {
  const { columns, rows, title = 'INTECH', total } = props;
  const [exporting, setExporting] = useState(false);
  const partial = total != null && total > rows.length;
  const handleExport = async () => {
    if (exporting || !rows.length) return;
    setExporting(true);
    try { await downloadTableExcel(columns, rows, title); }
    catch { showToast({ tone: 'error', title: 'Export impossible', description: 'Veuillez réessayer le téléchargement.' }); }
    finally { setExporting(false); }
  };
  return <button type="button" className="button subtle" disabled={exporting || !rows.length} onClick={handleExport} title={partial ? `${rows.length} lignes chargées sur ${total} seront exportées.` : 'Exporter toutes les lignes du résultat filtré, sur toutes les pages affichées.'} aria-busy={exporting}>
    <DocumentDownload size={15} />{exporting ? 'Export en cours…' : partial ? 'Exporter les lignes chargées' : 'Exporter Excel'}
  </button>;
}
