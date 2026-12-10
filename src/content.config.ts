import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const berichten = defineCollection({
  // Bestanden die met _ beginnen worden overgeslagen (handig voor concepten)
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/berichten' }),
  schema: ({ image }) =>
    z.object({
      titel: z.string(),
      categorie: z.enum(['agenda', 'subsidies']),
      gepubliceerd: z.coerce.date(),
      samenvatting: z.string(),
      /** Echte datum (JJJJ-MM-DD), gebruikt voor de volgorde. Leeg laten als de datum nog niet bekend is. */
      datum: z.coerce.date().optional(),
      /** Zoals de datum op de site getoond wordt, bijv. "maandag 27 april 2026" */
      datumTekst: z.string().optional(),
      tijd: z.string().optional(),
      locatie: z.string().optional(),
      afbeelding: image().optional(),
      /** Welk deel van de foto op de kaart te zien is (handig bij staande posters) */
      uitsnede: z.enum(['boven', 'midden', 'onder']).default('midden'),
      galerij: z.array(image()).optional(),
      /** Verleend subsidiebedrag in euro's (alleen het getal, bijv. 656) */
      subsidie: z.number().nonnegative().optional(),
      /** Zet op true als er subsidie is verleend maar het bedrag (nog) niet bekend is */
      subsidieVerleend: z.boolean().optional(),
      /** Organisator, getoond als blok 'Georganiseerd door' onderaan het bericht */
      organisatie: z.object({
        naam: z.string(),
        logo: image().optional(),
        email: z.string().email().optional(),
        website: z.string().url().optional(),
      }).optional(),
      downloads: z.array(z.object({ tekst: z.string(), bestand: z.string() })).optional(),
      verborgen: z.boolean().default(false),
    }),
});

const vergaderingen = defineCollection({
  loader: file('./src/content/vergaderingen.yaml'),
  schema: z.object({
    tijd: z.string().optional(),
    locatie: z.string(),
    opmerking: z.string().optional(),
    geannuleerd: z.boolean().default(false),
  }),
});

export const collections = { berichten, vergaderingen };
