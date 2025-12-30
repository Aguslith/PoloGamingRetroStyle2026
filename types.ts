
export enum AppSection {
  INICIO = 'Inicio',
  NOVEDADES = 'Novedades',
  NOTICIAS_GAMING = 'Noticias Gaming',
  EVENTOS = 'Eventos'
}

export interface NewsItem {
  id: string;
  title: string;
  tag: string;
  date: string;
  content: string;
  imageUrl?: string;
  sourceUrl?: string;
}

export interface EventItem {
  id: string;
  name: string;
  status: 'VIVO' | 'PRONTO' | 'OFF';
  location: string;
  date: string;
}

export interface SectionData {
  id: AppSection;
  title: string;
  description: string;
  icon: string;
  color: string;
  image: string;
}
