import { useState } from 'react';
import { SearchNormal1 as Search } from 'iconsax-react';
import { deviceGroupOrder } from '../../config/deviceGroups';

type Option = { label: string; value: string; group?: string };
type DeviceMultiSelectProps = {
  label: string;
  help?: string;
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
};

export function DeviceMultiSelect(props: DeviceMultiSelectProps) {
  const { label, help, options, value, onChange } = props;
  const [query, setQuery] = useState('');
  const selected = new Set(value);
  const filtered = options.filter(option => option.label.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr')));
  const groups = [...new Set(filtered.map(option => option.group ?? 'Autres appareils'))]
    .sort((a, b) => deviceGroupOrder.indexOf(a) - deviceGroupOrder.indexOf(b));

  function toggle(option: Option) {
    onChange(selected.has(option.value) ? value.filter(id => id !== option.value) : [...value, option.value]);
  }

  return (
    <fieldset className="mutation-field mutation-device-picker">
      <legend>{label} <span className="mutation-device-count">{value.length} sélectionné{value.length > 1 ? 's' : ''}</span></legend>
      <label className="mutation-device-search">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">Rechercher un appareil</span>
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Rechercher un appareil…" />
      </label>
      <div className="mutation-device-list">
        {groups.map(group => (
          <section className="mutation-device-group" key={group} aria-label={group}>
            <h3>{group}</h3>
            <div className="mutation-device-options">
              {filtered.filter(option => (option.group ?? 'Autres appareils') === group).map(option => (
                <label key={option.value} className={selected.has(option.value) ? 'is-selected' : ''}>
                  <input type="checkbox" checked={selected.has(option.value)} onChange={() => toggle(option)} />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </section>
        ))}
        {options.length === 0 && <p className="mutation-device-empty">Aucun appareil disponible.</p>}
        {options.length > 0 && filtered.length === 0 && <p className="mutation-device-empty">Aucun appareil trouvé.</p>}
      </div>
      {help && <small>{help}</small>}
    </fieldset>
  );
}
