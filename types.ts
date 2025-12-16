export type ItemType = 'paper' | 'product' | 'quote';

export interface BaseItem {
  id: string;
  type: ItemType;
  title: string;
  tags: string[];
  date: string;
  summary: string; // The "Smart Summary" content
  originalContent: string; // Short snippet for AI summarization context
  fullDescription?: string; // Rich text for the modal detail view
}

export interface PaperItem extends BaseItem {
  type: 'paper';
  innovation: string;
  githubUrl?: string;
  demoUrl?: string;
  stars: number; // 1-5
  authors: string[];
}

export interface ProductItem extends BaseItem {
  type: 'product';
  slogan: string;
  businessModel: 'Open Source' | 'Paid' | 'Freemium' | 'Waitlist';
  funding?: string;
  tryItUrl: string;
  imageUrl: string;
  productType: 'SaaS' | 'Plugin' | 'Model' | 'App';
}

export interface QuoteItem extends BaseItem {
  type: 'quote';
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  sourceUrl: string;
  quote: string;
}

export type WeeklyItem = PaperItem | ProductItem | QuoteItem;

export interface Issue {
  id: string;
  issueNumber: number;
  title: string;
  date: string;
  description: string;
  items: WeeklyItem[];
}