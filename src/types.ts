import type { Icon } from 'iconsax-react';

export type PageName =
  | 'Vue d’ensemble' | 'Demandes' | 'Techniciens' | 'Clients' | 'Assignation'
  | 'Prestations' | 'Domaines de diagnostic' | 'Appareils' | 'Forfaits'
  | 'Demandes forfaits' | 'Prix par wilaya' | 'Catégories' | 'Marques'
  | 'Produits' | 'Commandes' | 'Pièces de rechange' | 'Magasins partenaires'
  | 'Historique des opérations' | 'Codes promo' | 'Réglages' | 'Administrateurs' | 'Mon profil'
  | 'SAV entreprises' | 'Demandes SAV' | 'Accueil entreprise' | 'Appareils SAV' | 'Techniciens SAV' | 'Pièces SAV';

export interface NavigationGroup {
  label: string;
  items: [PageName, typeof Icon][];
}

export interface AdminUser {
  id?: number | string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
  admin_role?: string;
  admin_permissions?: string[];
  sav_company?: { id: number; name: string; logo_url?: string | null } | null;
}

export interface ApiSession {
  base: string;
  token: string;
  user: AdminUser;
}

export type ApiRecord = Record<string, any>;

export interface ApiRow extends Record<string, string | number | boolean | undefined> {
  Priorité?: string;
  _id?: string | number;
  _raw?: string;
  Référence?: string | number;
  Appareil?: string | number;
  Type?: string | number;
  Statut?: string | number;
  Technicien?: string | number;
  Créée?: string | number;
}

export interface RequestSummary {
  id: string | number;
  device?: string | number;
  model?: string | number;
  kind?: string | number;
  issue?: string | number;
  status?: string | number;
  tech?: string | number;
  date?: string | number;
  city?: string;
  apiId?: string | number;
}

export interface NotificationItem {
  id: string | number;
  type?: string;
  title?: string;
  body?: string;
  created_at?: string;
  is_read: boolean;
}
