import { getCollection } from 'astro:content';

const dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const kortMaand = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const maanden = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

export type Vergadering = {
  id: string;
  datum: Date;
  dag: string;          // "donderdag"
  datumTekst: string;   // "donderdag 14 januari 2027"
  kort: { groot: string; klein: string };
  tijd?: string;
  locatie: string;
  opmerking?: string;
  geannuleerd: boolean;
  geweest: boolean;
};

export async function getVergaderingen() {
  const vandaag = new Date();
  vandaag.setHours(0, 0, 0, 0);
  const alle: Vergadering[] = (await getCollection('vergaderingen'))
    .map((v) => {
      const [j, m, d] = v.id.split('-').map(Number);
      const datum = new Date(j, m - 1, d);
      if (Number.isNaN(datum.getTime())) throw new Error(`Ongeldige vergaderdatum "${v.id}" (gebruik JJJJ-MM-DD)`);
      return {
        id: v.id,
        datum,
        dag: dagen[datum.getDay()],
        datumTekst: `${dagen[datum.getDay()]} ${d} ${maanden[m - 1]} ${j}`,
        kort: { groot: String(d), klein: kortMaand[m - 1] },
        ...v.data,
        geweest: datum.getTime() < vandaag.getTime(),
      };
    })
    .sort((a, b) => a.datum.getTime() - b.datum.getTime());
  const komend = alle.filter((v) => !v.geweest);
  return { alle, komend, aanmeldbaar: komend.filter((v) => !v.geannuleerd) };
}
