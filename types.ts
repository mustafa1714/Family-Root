
// Enums
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  MEMBER = 'MEMBER',
  PENDING = 'PENDING'
}

export enum Theme {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
  SYSTEM = 'SYSTEM'
}

export enum CardDesign {
  SQUARE = 'SQUARE',
  HEART = 'HEART'
}

export enum EventType {
  MEMORY = 'MEMORY', // Past
  EVENT = 'EVENT'   // Future
}

export enum KhatmaStatus {
  NEW = 'NEW',
  STARTED = 'STARTED',
  COMPLETED = 'COMPLETED',
  INCOMPLETE = 'INCOMPLETE'
}

export enum Visibility {
  FAMILY = 'FAMILY',
  PRIVATE = 'PRIVATE'
}

export enum EducationLevel {
  PRIMARY = 'PRIMARY',
  MIDDLE = 'MIDDLE',
  HIGH_SCHOOL = 'HIGH_SCHOOL',
  UNIVERSITY = 'UNIVERSITY',
  GRADUATED = 'GRADUATED'
}

// Interfaces
export interface User {
  id: string;
  // Account Info
  username: string; // Auto-generated unique
  email: string;
  isActivated: boolean; // True after Email Verification
  isVerified: boolean;  // True after Email Verification
  role: UserRole;
  
  // Security
  mustChangePassword?: boolean; // Forces user to change password on next login
  
  // Personal Info
  firstName: string;
  middleName: string;
  lastName: string; // The "Third" name or Family name
  motherName?: string;
  isDeceased?: boolean; // New field for status
  
  fullName: string; // Computed
  
  // Media
  avatarUrl?: string;
  coverUrl?: string;
  
  // Contact
  phone: string; // With country code
  
  // Location
  birthCountry?: string;
  residenceCountry?: string;
  
  // Dates
  dob?: string;
  graduationDate?: string;
  marriageDate?: string;
  
  // Professional / Education
  jobTitle?: string; // If working
  educationLevel?: EducationLevel;
  educationDetail?: string; // e.g., "3rd Grade" or "Engineering Dept"
  
  // Relations
  parentId?: string;
  spouseId?: string;
  childrenCount?: number;
  relationshipToFounder?: string; // New field for relationship to Big Grandfather/Mother
  
  // System
  createdAt?: string;
  
  // Tracking Info
  lastLogin?: string;
  ip?: string;
  deviceInfo?: string; 
  userAgent?: string;
}

export interface FamilySettings {
  isInitialized: boolean;
  familyName: string;
  logoUrl?: string;
  logoSize?: 'small' | 'medium' | 'large';
  founderMaleId?: string;
  founderFemaleId?: string;
  cardDesign: CardDesign;
}

export interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  caption?: string;
}

export interface CalendarEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  date: string; // ISO date
  location?: string;
  createdBy: string;
  media: MediaItem[];
  attendees: string[]; // User IDs
  visibility: Visibility;
}

export interface KhatmaParticipant {
  userId: string;
  juzStart: number;
  juzEnd: number;
  isCompleted: boolean;
}

export interface Khatma {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  status: KhatmaStatus;
  participants: KhatmaParticipant[];
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  timestamp: string;
  ip?: string;
  device?: string;
}

export interface AppState {
  currentUser: User | null;
  settings: FamilySettings;
  users: User[];
  events: CalendarEvent[];
  khatmas: Khatma[];
}