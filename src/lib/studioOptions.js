export const studioOptions = [
  { id: 'cyclorama', name: 'Cyclorama', aliases: ['cyclorama', 'white-cyclorama'] },
  { id: 'green-studio', name: 'Green Studio', aliases: ['green-studio', 'green-screen', 'chroma', 'green-chroma-room', 'chroma-key'] },
  { id: 'upstairs', name: 'Upstairs Room', aliases: ['upstairs', 'upstairs-room', 'upstairs-space'] },
  { id: 'backdrop-paper', name: 'Backdrop Paper', aliases: ['backdrop-paper', 'paper-backdrop', 'paper-backdrops', 'coloured-backdrops', 'colored-backdrops'] },
  { id: 'full-studio', name: 'Full Studio', aliases: ['full-studio', 'full-studio-hire'] },
];
const normalize = value => (value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function findStudio(option, spaces) {
  return spaces.find(space => option.aliases.includes(normalize(space.slug)) || option.aliases.includes(normalize(space.name)));
}
