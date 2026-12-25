/* Whom to look for, in order. `who` is his line upward, enough to be the only one. */
export interface Seek { who: string[][]; ask: string; ref: string; near: string }
export const SEEK: Seek[] = [
  { who: [['Isaac', 'Abraham']], ask: 'Find the son who was promised.', ref: 'Genesis 21:3', near: 'Abraham' },
  { who: [['Joseph', 'Jacob', 'Isaac']], ask: 'Find the son whose brothers sold him.', ref: 'Genesis 37:28', near: 'Jacob' },
  { who: [['Moses', 'Amram']], ask: 'Find the child who was drawn out of the water.', ref: 'Exodus 2:10', near: 'Levi' },
  { who: [['Bezaleel', 'Uri']], ask: 'Find the craftsman who made the ark.', ref: 'Exodus 37:1', near: 'Judah' },
  { who: [['Mahlah', 'Zelophehad'], ['Noah', 'Zelophehad'], ['Hoglah', 'Zelophehad'], ['Milcah', 'Zelophehad'], ['Tirzah', 'Zelophehad']], ask: 'Find one of the five sisters who asked for their father’s land.', ref: 'Numbers 27:7', near: 'Manasseh' },
  { who: [['Joshua', 'Non']], ask: 'Find the captain who led them over Jordan.', ref: 'Joshua 1:9', near: 'Ephraim' },
  { who: [['Samson', 'Manoah']], ask: 'Find the strong man whose hair was cut.', ref: 'Judges 16:17', near: 'Dan' },
  { who: [['Samuel', 'Elkanah']], ask: 'Find the child who was called by name in the night.', ref: '1 Samuel 3:10', near: 'Levi' },
  { who: [['Saul', 'Kish']], ask: 'Find the first king, taller than all the people.', ref: '1 Samuel 9:2', near: 'Benjamin' },
  { who: [['David', 'Jesse']], ask: 'Find the shepherd who was anointed king.', ref: '1 Samuel 16:13', near: 'Judah' },
  { who: [['Esther', 'Abihail']], ask: 'Find the queen who said, “If I perish, I perish.”', ref: 'Esther 4:16', near: 'Benjamin' },
  { who: [['Ezra', 'Seraiah']], ask: 'Find the scribe who read the law aloud from morning until midday.', ref: 'Nehemiah 8:3', near: 'Levi' },
  { who: [['Joseph', 'Jacob', 'Matthan']], ask: 'Follow the kings down to a carpenter of Nazareth.', ref: 'Matthew 1:16', near: 'David' },
];
