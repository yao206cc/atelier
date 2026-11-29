import type { ArtworkStyleId, ArtworkVersion } from './models';

export interface StudioMaterial {
  id: string;
  name: string;
  url: string;
  sizeKb: number;
}

/** The draft a visitor is building in the studio (server-side session). */
export interface StudioProject {
  id: string;
  title: string;
  startPoint?: 'photo' | 'story' | 'idea';
  story: string;
  styleId?: ArtworkStyleId;
  materials: StudioMaterial[];
  versions: ArtworkVersion[];
  selectedVersionId?: string;
  createdAt: string;
}

export type StartPoint = NonNullable<StudioProject['startPoint']>;
