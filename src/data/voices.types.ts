export interface Testimonial {
  quote: string;
  avatar: string;
  author: string;
  meta: string;
}

export interface StudentProduct {
  id: 'maze' | 'car' | 'robot' | 'minecraft' | 'app' | 'platform';
  artVariant: 'violet' | 'lime' | 'navy';
  title: string;
  meta: string;
}
