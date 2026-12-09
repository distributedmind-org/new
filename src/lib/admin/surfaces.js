/* Every public surface of Distributed Mind, with the one line that says why it matters.
   Shared by the admin page (client) and the checks (server). */
export const SURFACES = [
  { id: 'site', name: 'Website', url: 'https://distributedmind.org', role: 'The front door: what the program is and where it stands.' },
  { id: 'substack', name: 'Substack', url: 'https://distmind.substack.com', role: 'The lab notebook, where subscribers hear about each step.' },
  { id: 'notes', name: 'Substack Notes', url: 'https://substack.com/@distmind', role: 'Short updates that bring readers to each post.' },
  { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/in/eshively/', role: 'Where colleagues and collaborators see the work.' },
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/', role: 'Friends and family following along.' },
  { id: 'osf', name: 'OSF', url: 'https://osf.io/r39gu/', role: 'Where preregistrations get timestamped; reviewers check them. (OSF stopped new projects in Nov 2026, so each plan is a standalone registration on your profile.)' },
  { id: 'orcid', name: 'ORCID', url: 'https://orcid.org/0009-0008-9711-6646', role: 'Your research identity; journals and funders look you up here.' },
  { id: 'zenodo', name: 'Zenodo', url: 'https://zenodo.org/search?q=creators.orcid%3A0009-0008-9711-6646', role: 'Where code and results get permanent DOIs.' },
  { id: 'zotero', name: 'Zotero', url: 'https://www.zotero.org/', role: 'Your reading library and citations.' },
  { id: 'github', name: 'GitHub', url: 'https://github.com/distributedmind-org', role: 'The open code, including this website.' }
];

export const TRACKED_BY_LEDGER = ['notes', 'linkedin', 'facebook'];
