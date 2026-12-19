import { useEffect, useRef, useState, type FormEvent, type ChangeEvent, type MouseEvent } from 'react';
import { CloseCircle, Filter } from 'iconsax-react';
import type { ApiRow } from '../../types';
import { filterRows, type FilterField, type FilterValues } from './filterRows';
import './table-filters.css';

type Props = { rows: ApiRow[]; fields: FilterField[]; values: FilterValues; onApply: (values: FilterValues) => void; total?: number; serverSide?: boolean };
export function TableFilters(props: Props) {
  const { rows, fields, values, onApply, total, serverSide = false } = props;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(values);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const activeCount = Object.values(values).filter(Boolean).length;
  const handleOpen = () => { setDraft(values); setOpen(true); };
  const handleClose = () => { setOpen(false); triggerRef.current?.focus(); };
  const handleBackdrop = (event: MouseEvent<HTMLDivElement>) => { if (event.target === event.currentTarget) handleClose(); };
  const handleFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { const { name, value } = event.target; setDraft(current => ({ ...current, [name]: value })); };
  const handleReset = () => setDraft({});
  const handleSubmit = (event: FormEvent) => { event.preventDefault(); onApply(draft); handleClose(); };
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); triggerRef.current?.focus(); }
      if (event.key !== 'Tab') return;
      const controls = dialogRef.current?.querySelectorAll<HTMLElement>('button, input, select, [tabindex="0"]');
      const first = controls?.[0]; const last = controls?.[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); };
  }, [open]);
  return <>
    <button ref={triggerRef} type="button" className="button subtle" onClick={handleOpen}><Filter size={15} />Filtres{activeCount ? ` (${activeCount})` : ''}</button>
    {open && <div className="mutation-overlay" onMouseDown={handleBackdrop}>
      <section className="mutation-drawer table-filter-drawer" role="dialog" aria-modal="true" aria-label="Filtrer le tableau" tabIndex={-1} ref={dialogRef}>
        <header className="mutation-head"><div><span className="eyebrow">AFFINER LES RÉSULTATS</span><h2>Filtres</h2></div><button type="button" className="icon-button" onClick={handleClose} aria-label="Fermer les filtres"><CloseCircle size={20} /></button></header>
        <form onSubmit={handleSubmit}>
          <div className="mutation-fields">
            <p className="table-filter-help">Les filtres seront appliqués après validation.{total != null && total > rows.length ? ` Ils portent sur les ${rows.length} lignes chargées (${total} au total).` : ''}</p>
            {fields.map(field => {
              const options = field.options ?? [...new Set(rows.flatMap(row => { const value = field.value(row); return Array.isArray(value) ? value.map(String) : value == null ? [] : [String(value)]; }).filter(value => value && value !== '—'))].sort((a,b) => a.localeCompare(b, 'fr')).map(value => ({ value, label: value }));
              return <label className="table-filter-field" key={field.key}><span>{field.label}</span>{field.type && field.type !== 'select' ? <input type={field.type === 'minimum' ? 'number' : 'date'} min={field.type === 'minimum' ? 0 : undefined} value={draft[field.key] || ''} name={field.key} onChange={handleFieldChange} /> : <select value={draft[field.key] || ''} name={field.key} onChange={handleFieldChange}><option value="">Tous</option>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>}</label>;
            })}
            <p className="table-filter-help" role="status">{serverSide ? 'La recherche portera sur tout l’historique après validation.' : `${filterRows(rows, fields, draft).length} résultat(s) avec ces filtres`}</p>
          </div>
          <footer className="mutation-actions"><button type="button" className="button subtle" onClick={handleReset}>Réinitialiser</button><button type="submit" className="button primary">Appliquer les filtres</button></footer>
        </form>
      </section>
    </div>}
  </>;
}
