export const site = {
  name: 'Politicle',
  tagline: 'The daily politics quiz scored by rarity',
  description: 'Five politics prompts a day, each with several valid answers. Rarer answers score more.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://politicle.io',
  /** Joint controllers under the GDPR, shown on the privacy page. */
  team: ['Timuçin Mirza Serez', 'Emir İknur', 'Bora Evinç'],
  privacyEmail: 'privacy@politicle.io',
};
