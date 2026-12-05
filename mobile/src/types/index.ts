export type Role = 'ELEVE' | 'MONITEUR' | 'ADMIN';
export type Statut = 'EN_ATTENTE' | 'CONFIRMEE' | 'TERMINEE' | 'ANNULEE';

export interface User {
  id: number; email: string; role: Role; nom: string; prenom: string;
  telephone: string | null; photo_url: string | null; created_at?: string;
}
export interface Vehicule {
  id: number; immatriculation: string; marque: string; modele: string;
  etat: 'BON' | 'A_VERIFIER' | 'EN_PANNE'; disponible: boolean; nb_incidents?: number;
}
// Profil élève ou moniteur (les champs propres à chaque rôle sont optionnels)
export interface Person {
  id: number; user_id: number; nom: string; prenom: string; email?: string; telephone?: string | null;
  photo_url: string | null; actif: boolean; created_at: string;
  moniteur_id?: number | null; moniteur_nom?: string | null; seances_prevues?: number;
  seances_effectuees?: number; progression?: number; date_naissance?: string | null;
  numero_permis?: string | null; specialite?: string | null; nb_eleves?: number; nb_seances?: number; vehicules?: Vehicule[];
}
export interface Reservation {
  id: number; eleve_id: number; moniteur_id: number; vehicule_id: number | null;
  date_debut: string; date_fin: string; statut: Statut; eleve_nom: string; moniteur_nom: string;
  vehicule_nom: string | null; immatriculation: string | null;
  note_globale: number | null; eval_commentaire: string | null; evalue: boolean;
}
export interface Notif { id: number; type: string; titre: string; message: string | null; lue: boolean; created_at: string }
export interface CompetenceLivret { competence_id: number; code: string; nom: string; niveau: number; commentaire: string | null; evalue_le: string | null }
export interface Incident {
  id: number; vehicule_id: number; vehicule_nom: string; immatriculation: string; moniteur_nom: string;
  type: string; description: string; date_incident: string; photo_url: string | null; statut: 'OUVERT' | 'EN_COURS' | 'RESOLU';
}
export interface Paiement { id: number; eleve_id: number; eleve_nom: string; montant: number; statut: 'EN_ATTENTE' | 'PAYE' | 'REFUSE'; methode: string | null; created_at: string }
export interface Dispo { jour_semaine: number; heure_debut: string; heure_fin: string }
export interface Point { label: string; value: number }
