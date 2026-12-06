// Regenerate the dashboard picker from the mobile registration catalog.
// Usage: node scripts/sync-mobile-technician-catalog.cjs <mobile-repo-path>
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const mobileRoot = process.argv[2];
if (!mobileRoot) throw new Error('Pass the mobile repository path.');
const ts = require(path.join(mobileRoot, 'node_modules/typescript'));
const source = fs.readFileSync(path.join(mobileRoot, 'data/deviceCatalog.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, {
  exports: exportsObject,
  require: value => value,
});

const domains = [
  { id: 'refrigeration', name: 'Réfrigération', description: 'Réfrigérateur · Congélateur · Vitrine réfrigérée', icon: 'fridge.png' },
  { id: 'washing_machines', name: 'Lavage', description: 'Machine à laver · Sèche-linge · Lave-vaisselle', icon: 'washmachine.png' },
  { id: 'ac_installation', name: 'Climatisation et ventilation', description: 'Climatiseurs · Ventilateurs · Extracteurs', icon: 'ac.png' },
  { id: 'kitchen_appliances', name: 'Cuisson', description: 'Fours · Cuisinières · Micro-ondes', icon: 'kitchendevices.png' },
  { id: 'electromenager', name: 'Électroménager', description: 'Mixeurs · Machines à café · Bouilloires', icon: 'electromenager.png' },
  { id: 'electronics', name: 'Électronique', description: 'Téléviseurs · Cartes électroniques', icon: 'electronics.png' },
];

const outputDir = path.join(__dirname, '../public/technician-catalog');
fs.mkdirSync(outputDir, { recursive: true });
function copyImage(sourcePath, name) {
  if (!sourcePath.startsWith('@/assets/')) throw new Error(`Unexpected image path: ${sourcePath}`);
  const extension = path.extname(sourcePath);
  const outputName = `${name}${extension}`;
  fs.copyFileSync(path.join(mobileRoot, sourcePath.slice(2)), path.join(outputDir, outputName));
  return `/technician-catalog/${outputName}`;
}

const catalog = domains.map(domain => ({
  id: domain.id,
  name: domain.name,
  description: domain.description,
  icon: copyImage(`@/assets/technician/registration/domain/${domain.icon}`, `domain-${domain.id}`),
  groups: exportsObject.deviceGroupsByField[domain.id].map(group => ({
    id: group.id,
    name: group.fr,
    devices: group.devices.map(device => ({
      id: device.id,
      name: device.translations.fr.title,
      description: device.translations.fr.description,
      image: copyImage(device.img, `device-${device.id}`),
    })),
  })),
}));
fs.mkdirSync(path.join(__dirname, '../src/data'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '../src/data/technicianCatalog.json'), `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Synced ${catalog.length} domains and ${catalog.reduce((sum, domain) => sum + domain.groups.reduce((count, group) => count + group.devices.length, 0), 0)} devices.`);
