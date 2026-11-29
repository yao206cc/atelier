import { artCredit, demoArt } from './demo-art';
import { artworkParams } from './styles';
import type { ArtworkParams, ArtworkStyleId, GalleryArtwork } from '../../domain/models';

function demo(
  id: string,
  title: string,
  subject: GalleryArtwork['subject'],
  styleId: ArtworkStyleId,
  artKey: string,
  story: string,
  overrides: Partial<ArtworkParams> = {},
): GalleryArtwork {
  const asset = demoArt(artKey);
  return {
    id,
    title,
    subject,
    styleId,
    story,
    params: artworkParams(styleId, 1000 + id.length, overrides),
    image: asset.file,
    sourceLabel: 'Demo artwork',
    credit: artCredit(asset),
  };
}

export const GALLERY_ARTWORKS: readonly GalleryArtwork[] = [
  demo(
    'gal_waited',
    'The Dog Who Waited',
    'pet',
    'classic-painting',
    'pet',
    'A studio portrait of the dog who met him at the gate every evening for eleven years. We kept the worn collar exactly as it was.',
    { warmth: 0.62, composition: 0.44 },
  ),
  demo(
    'gal_table',
    'Four at the Table',
    'family',
    'vintage-editorial',
    'family',
    'A family photograph from a Sunday lunch that no one thought to write down. The table, the light, the way they lean towards each other.',
    { warmth: 0.66, composition: 0.48 },
  ),
  demo(
    'gal_engagement',
    'The Long Engagement',
    'love',
    'vintage-editorial',
    'love',
    'Two people who waited six years for a house, a dog and a date that stuck. Painted from the photograph taken the week they moved in.',
    { warmth: 0.7, composition: 0.4 },
  ),
  demo(
    'gal_venice',
    'Venice, Off-Season',
    'travel',
    'vintage-editorial',
    'travel',
    'November, no queues, the water high enough to walk on planks. It became a poster for a kitchen wall.',
    { warmth: 0.58, composition: 0.5 },
  ),
  demo(
    'gal_room',
    'The Man in the Red Robe',
    'memories',
    'classic-painting',
    'interior',
    'A photograph of an uncle in his favourite dressing gown, repainted the year after he died. The colour came from his daughter’s description, not the photograph.',
    { warmth: 0.6, composition: 0.4 },
  ),
  demo(
    'gal_weather',
    'Weather Coming In',
    'travel',
    'classic-painting',
    'sea',
    'A week on the coast where it rained sideways. The sky is the part everyone remembers.',
    { warmth: 0.5, composition: 0.56 },
  ),
  demo(
    'gal_sunday_horse',
    'A Horse Named Sunday',
    'memories',
    'classic-painting',
    'horse',
    'Commissioned for a stable door, from a photograph taken the last summer before the farm was sold.',
    { warmth: 0.6, composition: 0.38 },
  ),
  demo(
    'gal_grandfather',
    'My Grandfather, 1962',
    'family',
    'classic-painting',
    'portrait-man',
    'A single black-and-white photograph, rebuilt in oil colour for a hallway that had nothing on the walls.',
    { warmth: 0.54, composition: 0.42 },
  ),
];

export const GALLERY_FILTERS = [
  { id: 'all', label: 'All Artworks' },
  { id: 'pet', label: 'Pet & Animal' },
  { id: 'family', label: 'Family & People' },
  { id: 'love', label: 'Love & Relationships' },
  { id: 'travel', label: 'Travel & Places' },
  { id: 'memories', label: 'Memories & Celebrations' },
] as const;

export function getGalleryArtwork(id: string | undefined): GalleryArtwork | undefined {
  return GALLERY_ARTWORKS.find((item) => item.id === id);
}
