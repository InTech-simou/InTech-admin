// Mirrors the groups in the mobile deviceCatalog. Unknown backend devices remain selectable.
const groups: { label: string; keys: string[] }[] = [
  { label: 'Réfrigération', keys: ['one-door', 'two-doors', 'side-by-side', 'no-frost', 'inverter', 'chest-freezer', 'upright-freezer', 'vertical-display', 'horizontal-display', 'glass-front-display'] },
  { label: 'Lavage', keys: ['front-load', 'top-load', 'semi-auto', 'condenser-dryer', 'heat-pump-dryer', 'built-in-dishwasher', 'portable-dishwasher'] },
  { label: 'Climatisation et ventilation', keys: ['split-ac', 'window-ac', 'central-ac', 'cassette-ac', 'portable-ac', 'floor-standing-ac', 'standing-fan', 'ceiling-fan', 'desk-fan', 'kitchen-hood', 'bathroom-extractor'] },
  { label: 'Électronique', keys: ['led-tv', 'oled-tv', 'smart-tv', 'washing-machine-board', 'ac-board', 'fridge-board', 'tv-board'] },
  { label: 'Cuisson', keys: ['electric-oven', 'gas-oven', 'built-in-oven', 'gas-cooker', 'electric-cooker', 'mixed-cooker', 'standard-microwave', 'grill-microwave', 'inverter-microwave', '2-burner-hob', '4-burner-hob', '5-burner-hob', 'electric-grill', 'gas-grill'] },
  { label: 'Petit électroménager', keys: ['stand-blender', 'hand-blender', 'espresso-machine', 'capsule-machine', 'filter-machine', 'standard-kettle', 'smart-kettle', 'multi-processor', 'stand-mixer', 'dry-iron', 'steam-iron'] },
];

const groupByKey = new Map(groups.flatMap(group => group.keys.map(key => [key, group.label] as const)));

export function deviceGroupFor(key: string): string {
  return groupByKey.get(key) ?? 'Autres appareils';
}

export const deviceGroupOrder = [...groups.map(group => group.label), 'Autres appareils'];
