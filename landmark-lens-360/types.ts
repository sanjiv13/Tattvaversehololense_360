export interface Artifact {
  name: string;
  description: string;
  imagePrompt: string; // Helper for generating the image
  imageUrl?: string; // Populated later
}

export interface Material {
  name: string;
  description: string;
  imagePrompt: string;
  imageUrl?: string;
}

export interface LandmarkData {
  name: string;
  location: string;
  description: string;
  history: string;
  slogan: string;
  artifacts: Artifact[];
  materials: Material[];
  mainImagePrompt: string;
  mainImageUrl?: string;
}

export enum AppStep {
  LANDING = 0,
  VIEW_360 = 1,
  HISTORY = 2,
  MATERIALS = 3,
}
