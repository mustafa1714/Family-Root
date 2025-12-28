import { auth, db, firebaseConfig } from './firebase'; 
import * as firebaseApp from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import * as firebaseFirestore from 'firebase/firestore';
import { AppState, User, FamilySettings, CardDesign, UserRole, KhatmaStatus, AuditLog, Khatma, EventType } from '../types';

// Helper to handle CommonJS/ESM interop issues
const getModule = (mod: any): any => mod.default || mod;

const { initializeApp, deleteApp } = getModule(firebaseApp);

const { 
  getAuth: getSecondaryAuth, 
  createUserWithEmailAndPassword: createSecondaryUser,
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  updatePassword, 
  updateProfile: updateAuthProfile, 
  reauthenticateWithCredential, 
  EmailAuthProvider, 
  sendEmailVerification 
} = getModule(firebaseAuth);

const { 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  collection, 
  onSnapshot, 
  query, 
  where,
  addDoc,
  deleteDoc,
  orderBy,
  Timestamp,
  deleteField
} = getModule(firebaseFirestore);

// --- Helper Functions ---
const SECRET_KEY = "FamilyRoots_Secure_Key_2024";

const encryptData = (text: string): string => {
  try {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
    }
    return `ENC::${btoa(result)}`;
  } catch (e) { return text; }
};

const decryptData = (text: string): string => {
  if (!text || typeof text !== 'string' || !text.startsWith('ENC::')) return text;
  try {
    const raw = atob(text.substring(5));
    let result = '';
    for (let i = 0; i < raw.length; i++) {
      result += String.fromCharCode(raw.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
    }
    return result;
  } catch (e) { return ""; }
};

// --- State Management ---
type Listener = (state: AppState) => void;
let listeners: Listener[] = [];
const INITIAL_STATE: AppState = {
  currentUser: null,
  settings: { isInitialized: false, familyName: '', cardDesign: CardDesign.SQUARE, logoSize: 'medium' },
  users: [], events: [], khatmas: [],
};
let internalState: AppState = { ...INITIAL_STATE };
const notifySubscribers = () => { listeners.forEach(l => l({ ...internalState })); };

const processFirestoreData = (data: any): any => {
  if (!data) return data;
  if (typeof data === 'string' && data.startsWith('ENC::')) return decryptData(data);
  if (data instanceof Timestamp) return data.toDate().toISOString();
  if (Array.isArray(data)) return data.map((item: any) => processFirestoreData(item));
  if (typeof data === 'object' && data !== null) {
    const newData: any = {};
    Object.keys(data).forEach(key => { newData[key] = processFirestoreData(data[key]); });
    return newData;
  }
  return data;
};

// --- Listeners ---
let unsubscribeAuth: (() => void) | null = null;
let unsubscribeUsers: (() => void) | null = null;
let unsubscribeSettings: (() => void) | null = null;

const initRealtimeListeners = () => {
  if (unsubscribeAuth) return; 

  if (!unsubscribeSettings) {
      unsubscribeSettings = onSnapshot(doc(db, 'family_settings', 'global'), (docSnap: any) => {
        if (docSnap.exists()) {
          internalState.settings = processFirestoreData(docSnap.data()) as FamilySettings;
        } else {
          internalState.settings = { ...INITIAL_STATE.settings, isInitialized: false };
        }
        notifySubscribers();
      });
  }

  unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser: any) => {
    if (firebaseUser) {
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      onSnapshot(userDocRef, (docSnap: any) => {
        if (docSnap.exists()) {
          internalState.currentUser = processFirestoreData({ id: docSnap.id, ...docSnap.data() }) as User;
        }
        notifySubscribers();
      });

      unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot: any) => {
        internalState.users = snapshot.docs.map((d: any) => processFirestoreData({ id: d.id, ...d.data() })) as User[];
        notifySubscribers();
      });

      onSnapshot(query(collection(db, 'memories'), orderBy('date', 'desc')), (snap: any) => {
          internalState.events = snap.docs.map((d: any) => processFirestoreData({ id: d.id, ...d.data() }));
          notifySubscribers();
      });

      onSnapshot(collection(db, 'khatmas'), (snap: any) => {
          internalState.khatmas = snap.docs.map((d: any) => processFirestoreData({ id: d.id, ...d.data() })) as Khatma[];
          notifySubscribers();
      });
    } else {
      internalState = { ...INITIAL_STATE, settings: internalState.settings };
      notifySubscribers();
      if (unsubscribeUsers) { unsubscribeUsers(); unsubscribeUsers = null; }
    }
  });
};

export const backend = {
  subscribe: (callback: Listener) => {
    listeners.push(callback);
    initRealtimeListeners();
    callback({ ...internalState });
    return () => { listeners = listeners.filter(l => l !== callback); };
  },

  // --- Auth ---
  login: async (email: string, pass: string) => {
      await signInWithEmailAndPassword(auth, email, pass);
  },
  logout: async () => { await signOut(auth); },

  // Change Password (Used for forcing update)
  changePassword: async (newPassword: string) => {
      const user = auth.currentUser;
      if (!user) throw new Error("No user logged in");
      
      // Update Password in Auth
      await updatePassword(user, newPassword);
      
      // Update Firestore to remove 'mustChangePassword' flag
      await updateDoc(doc(db, 'users', user.uid), {
          mustChangePassword: false,
          isActivated: true
      });
  },

  // --- Core Logic ---
  registerSuperAdmin: async (adminData: Partial<User>, password: string) => {
      // Use standard createUser (signs in automatically)
      // Note: createUserWithEmailAndPassword from main auth will sign in the user.
      const authMod = await import('firebase/auth');
      const { createUserWithEmailAndPassword } = getModule(authMod);
      const cred = await createUserWithEmailAndPassword(auth, adminData.email!, password);
      
      const newUser: User = {
          id: cred.user.uid,
          role: UserRole.SUPER_ADMIN,
          isActivated: true, isVerified: true,
          mustChangePassword: false,
          firstName: adminData.firstName!, middleName: adminData.middleName!, lastName: adminData.lastName!,
          fullName: `${adminData.firstName} ${adminData.middleName} ${adminData.lastName}`,
          email: adminData.email!, phone: adminData.phone!,
          username: `admin_${Date.now()}`,
          createdAt: new Date().toISOString()
      } as User;
      await setDoc(doc(db, 'users', cred.user.uid), newUser);
      await setDoc(doc(db, 'family_settings', 'global'), { isInitialized: false, familyName: '', cardDesign: CardDesign.SQUARE });
  },

  saveGlobalSettings: async (settings: FamilySettings, male: any, female: any, children: any[]) => {
      const maleRef = doc(collection(db, 'users'));
      const femaleRef = doc(collection(db, 'users'));
      // Create Founders...
      await setDoc(maleRef, { id: maleRef.id, ...male, fullName: `${male.firstName} ${male.lastName}`, role: UserRole.MEMBER, spouseId: femaleRef.id });
      await setDoc(femaleRef, { id: femaleRef.id, ...female, fullName: `${female.firstName} ${female.lastName}`, role: UserRole.MEMBER, spouseId: maleRef.id });
      
      for(const child of children) {
          const cRef = doc(collection(db, 'users'));
          await setDoc(cRef, { 
              id: cRef.id, firstName: child.firstName, lastName: male.lastName, role: UserRole.MEMBER, 
              fullName: `${child.firstName} ${male.lastName}`, parentId: maleRef.id 
          });
      }
      await setDoc(doc(db, 'family_settings', 'global'), { ...settings, founderMaleId: maleRef.id });
  },

  // --- Family Member Management (Admin) ---
  addNewFamilyMember: async (data: any, adminUser: User): Promise<string> => {
      if (adminUser.role !== UserRole.SUPER_ADMIN) throw new Error("Unauthorized");

      // Check if email exists in Firestore
      const q = query(collection(db, 'users'), where('email', '==', data.email.toLowerCase()));
      const snap = await getDocs(q); 
      if (!snap.empty) throw new Error("البريد الإلكتروني مسجل بالفعل لمستخدم آخر.");
      
      // Generate Temp Password
      const tempPassword = Math.random().toString(36).slice(-8) + "Aa1!";

      // 1. Create Auth User using a SECONDARY App instance to avoid logging out the Admin
      // Unique name to prevent 'App already exists' errors
      const appName = `secondary_${Date.now()}_${Math.random()}`;
      const tempApp = initializeApp(firebaseConfig, appName);
      const tempAuth = getSecondaryAuth(tempApp);
      
      let newUid = '';
      try {
          const cred = await createSecondaryUser(tempAuth, data.email, tempPassword);
          newUid = cred.user.uid;
          await signOut(tempAuth); 
      } catch (e: any) {
          if (e.code === 'auth/email-already-in-use') throw new Error("البريد الإلكتروني مستخدم في نظام المصادقة.");
          throw e;
      } finally {
          await deleteApp(tempApp); // Cleanup secondary app guaranteed
      }

      // 2. Create User in Firestore linked to the Auth UID
      const newUser: User = {
          id: newUid,
          firstName: data.firstName,
          middleName: data.middleName,
          lastName: data.lastName,
          fullName: `${data.firstName} ${data.middleName} ${data.lastName}`,
          email: data.email.toLowerCase(),
          phone: data.phone || '',
          role: data.role || UserRole.MEMBER,
          isActivated: true, // Account is active
          isVerified: true,  // Admin created, so verified
          mustChangePassword: true, // FORCE CHANGE ON LOGIN
          parentId: data.parentId || null,
          spouseId: data.spouseId || null,
          username: `user_${newUid.substring(0,5)}`,
          createdAt: new Date().toISOString()
      } as User;

      await setDoc(doc(db, 'users', newUid), newUser);
      
      // Log
      await addDoc(collection(db, 'audit_logs'), {
          action: 'CREATE_USER', details: `Added ${newUser.fullName}`, 
          userId: adminUser.id, userName: adminUser.fullName, timestamp: new Date().toISOString()
      });

      return tempPassword;
  },

  updateFamilyMember: async (userId: string, data: any, adminUser: User) => {
       if (adminUser.role !== UserRole.SUPER_ADMIN) throw new Error("Unauthorized");
       const updateData = { 
           ...data, 
           fullName: `${data.firstName} ${data.middleName} ${data.lastName}`
       };
       await updateDoc(doc(db, 'users', userId), updateData);
  },

  deleteUser: async (userId: string, adminUser: User) => {
      if (adminUser.role !== UserRole.SUPER_ADMIN) throw new Error("Unauthorized");
      await deleteDoc(doc(db, 'users', userId));
  },
  
  // Standard Update Profile
  updateProfile: async (userId: string, data: Partial<User>) => {
      await updateDoc(doc(db, 'users', userId), data);
  },
  
  // --- Misc ---
  uploadImage: async (file: Blob | File, path: string): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(encryptData(reader.result as string));
    });
  },
  
  getAuditLogs: async () => { 
      const q = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map((d: any) => ({id: d.id, ...d.data()})) as AuditLog[];
  },
  
  createKhatma: async (data: any, user: User) => { await addDoc(collection(db, 'khatmas'), {...data, participants: []}); },
  createMemory: async (data: any, user: User) => { await addDoc(collection(db, 'memories'), data); },
  
  // --- Verification Stubs (Maintained for component compatibility) ---
  checkEmailVerified: async (): Promise<boolean> => { return true; },
  resendVerificationEmail: async () => {},
  verifyOTP: async (userId: string, code: string) => {},
  resendOTP: async (userId: string, email: string) => {},

  inviteMember: async (inviter: User, data: any) => { console.log("Invite:", inviter, data); }, 
  updateUserRole: async () => {},
  approveMember: async () => {},
  updateUserRelationships: async () => {}
};