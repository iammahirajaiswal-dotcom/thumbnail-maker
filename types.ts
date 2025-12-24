
export interface ThumbnailConfig {
  title: string;
  headshot: string | null;
  background: string | null;
  style: string;
}

export interface GenerationState {
  isGenerating: boolean;
  resultUrl: string | null;
  error: string | null;
  history: string[];
}

export enum AppStep {
  SETUP = 'setup',
  PREVIEW = 'preview'
}
