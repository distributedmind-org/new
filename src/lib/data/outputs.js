/* Every citable thing the program produces. Add an entry when something is released:
   set status to 'Published', fill in date and doi, and the citation updates itself. */
export const outputs = [
  {
    id: 'hydra-1-prereg', type: 'Preregistration', group: 'Preregistrations',
    title: 'Hydra Part 1: contacts or chemistry, preregistration', venue: 'OSF',
    status: 'Planned', date: '', doi: '', year: ''
  },
  {
    id: 'hydra-1-code', type: 'Code', group: 'Code',
    title: 'Open statistical model of the Hydra nerve net, release v1', venue: 'GitHub, archived on Zenodo',
    status: 'Planned', date: '', doi: '', year: '', kind: 'Software'
  },
  {
    id: 'hydra-1-data', type: 'Dataset', group: 'Datasets',
    title: 'Hydra Part 1 generated nets and model outputs', venue: 'Zenodo',
    status: 'Planned', date: '', doi: '', year: '', kind: 'Data set'
  },
  {
    id: 'hydra-1-preprint', type: 'Preprint', group: 'Preprints',
    title: 'Hydra Part 1: contacts or chemistry', venue: 'bioRxiv or OSF Preprints',
    status: 'Planned', date: '', doi: '', year: '', kind: 'Preprint'
  }
];

export function citation(o) {
  const year = o.year || 'forthcoming';
  const kind = o.kind ? ` [${o.kind}]` : '';
  const doi = o.doi ? `https://doi.org/${o.doi}` : 'DOI assigned on release';
  return `Shively Stjärna, E. (${year}). ${o.title}${kind}. ${o.venue}. ${doi}`;
}
