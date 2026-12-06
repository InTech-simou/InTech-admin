import { useMemo, useState } from 'react';
import { TickCircle } from 'iconsax-react';
import catalog from '../../data/technicianCatalog.json';
import './technician-capabilities-picker.css';

type Props = {
  fields: string[];
  devices: string[];
  onChange: (fields: string[], devices: string[]) => void;
};

export function TechnicianCapabilitiesPicker(props: Props) {
  const { fields, devices, onChange } = props;
  const [groupId, setGroupId] = useState('');
  const groups = useMemo(() => catalog.filter(domain => fields.includes(domain.id)).flatMap(domain => domain.groups), [fields]);
  const group = groups.find(item => item.id === groupId) ?? groups[0];
  const pageDevices = group?.devices ?? [];
  const allOnPage = pageDevices.length > 0 && pageDevices.every(device => devices.includes(device.id));

  const handleDomain = (id: string) => {
    const nextFields = fields.includes(id) ? fields.filter(field => field !== id) : [...fields, id];
    const allowed = new Set(catalog.filter(domain => nextFields.includes(domain.id)).flatMap(domain => domain.groups.flatMap(item => item.devices.map(device => device.id))));
    onChange(nextFields, devices.filter(device => allowed.has(device)));
  };
  const handleDevice = (id: string) => {
    onChange(fields, devices.includes(id) ? devices.filter(device => device !== id) : [...devices, id]);
  };
  const handleSelectPage = () => {
    const pageIds = new Set(pageDevices.map(device => device.id));
    onChange(fields, allOnPage ? devices.filter(id => !pageIds.has(id)) : [...new Set([...devices, ...pageIds])]);
  };

  return <div className="technician-capabilities">
    <fieldset className="technician-capabilities-section">
      <legend>Domaines <i>*</i></legend>
      <p>Choisissez les spécialités du technicien.</p>
      <div className="technician-domain-grid">{catalog.map(domain => {
        const selected = fields.includes(domain.id);
        return <button key={domain.id} type="button" className={`technician-domain-card ${selected ? 'is-selected' : ''}`} aria-pressed={selected} onClick={() => handleDomain(domain.id)}>
          <img src={domain.icon} alt="" /><span><strong>{domain.name}</strong><small>{domain.description}</small></span><TickCircle size={18} variant={selected ? 'Bold' : 'Linear'} />
        </button>;
      })}</div>
    </fieldset>
    <fieldset className="technician-capabilities-section">
      <legend>Appareils</legend>
      <p>{fields.length ? 'Choisissez les appareils dans chaque famille.' : 'Choisissez d’abord un domaine.'}</p>
      {group && <>
        <div className="technician-device-tabs" role="tablist" aria-label="Familles d’appareils">{groups.map(item => <button key={item.id} type="button" role="tab" aria-selected={item.id === group.id} className={item.id === group.id ? 'is-active' : ''} onClick={() => setGroupId(item.id)}>{item.name}</button>)}</div>
        <div className="technician-device-toolbar"><span>{group.name} · {pageDevices.filter(device => devices.includes(device.id)).length}/{pageDevices.length}</span><button type="button" onClick={handleSelectPage}>{allOnPage ? 'Tout désélectionner' : 'Tout sélectionner'} dans cette famille</button></div>
        <div className="technician-device-grid">{pageDevices.map(device => {
          const selected = devices.includes(device.id);
          return <button key={device.id} type="button" className={`technician-device-card ${selected ? 'is-selected' : ''}`} aria-pressed={selected} onClick={() => handleDevice(device.id)}><img src={device.image} alt="" /><span><strong>{device.name}</strong><small>{device.description}</small></span><TickCircle size={18} variant={selected ? 'Bold' : 'Linear'} /></button>;
        })}</div>
      </>}
    </fieldset>
  </div>;
}
