export interface SportingProfile {
  id: string;
  title: string;
  description: string;
}

export const SPORTING_PROFILES: SportingProfile[] = [
  {
    id: 'Beginner Trail Runner',
    title: 'Je débute',
    description: 'Du confort et des repères pour commencer.',
  },
  {
    id: 'Gravel Commuter',
    title: 'Je bouge au quotidien',
    description: 'Du matériel polyvalent, prêt à tout.',
  },
  {
    id: 'Performance Runner',
    title: 'Je cherche la performance',
    description: 'Des détails techniques pour aller plus loin.',
  },
  {
    id: 'Family Camper',
    title: 'Je pars en famille',
    description: 'De l’essentiel simple et fiable.',
  },
];
