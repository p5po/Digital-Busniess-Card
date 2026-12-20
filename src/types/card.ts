export type Language = 'en' | 'ar';

export type CardThemeId =
  | 'classic-dark'
  | 'clean-white'
  | 'corporate-blue'
  | 'emerald-sovereign'
  | 'burgundy-exec'
  | 'warm-sand'
  | 'slate-graphite'
  | 'midnight-indigo'
  | 'forest-olive'
  | 'espresso-copper'
  | 'platinum-mist'
  | 'royal-plum'
  | 'teal-horizon'
  | 'crimson-ink';

export interface CardColorTriad {
  primary: string;
  secondary: string;
  accent: string;
}

export interface CustomColors {
  primary?: string;
  secondary?: string;
  accent?: string;
}

export type AvatarShape = 'circle' | 'rounded';

export interface SocialLinks {
  linkedin: string;
  x: string;
  instagram: string;
  whatsapp: string;
  website: string;
}

export interface BusinessCardData {
  id: string;
  fullName: string;
  jobTitle: string;
  companyName: string;
  phone: string;
  email: string;
  bio: string;
  photoDataUrl: string;
  logoDataUrl: string;
  avatarShape: AvatarShape;
  theme: CardThemeId;
  customColors?: CustomColors;
  pageBackground?: string;
  socials: SocialLinks;
  updatedAt: number;
}

export interface ValidationErrors {
  fullName?: string;
  jobTitle?: string;
  phone?: string;
  email?: string;
}

export interface SavedDraft {
  id: string;
  label: string;
  updatedAt: number;
  data: BusinessCardData;
}
