export interface PortholeCloud {
  y: string;
  sc: number;
  d: string;
  dl: string;
  front?: boolean;
}

export interface Advisor {
  seatTag: string;
  name: string;
  role: string;
  image: string;
  alt: string;
  cabinBullets: string[];
  detailBullets: string[];
  ldvRole: string;
  portholeClouds: PortholeCloud[];
}
