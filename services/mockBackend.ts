import { User, FamilySettings, UserRole, CardDesign, AppState, EventType, Khatma, KhatmaStatus } from '../types';

// Initial Mock Data
const INITIAL_SETTINGS: FamilySettings = {
  isInitialized: false,
  familyName: '',
  cardDesign: CardDesign.SQUARE,
};

const MOCK_DB_KEY = 'family_roots_db_v1';

export const loadState = (): AppState => {
  const stored = localStorage.getItem(MOCK_DB_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    currentUser: null,
    settings: INITIAL_SETTINGS,
    users: [],
    events: [],
    khatmas: [],
  };
};

export const saveState = (state: AppState) => {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(state));
};

// Simulation Helpers
export const simulateDelay = (ms: number = 800) => new Promise(resolve => setTimeout(resolve, ms));

export const backend = {
  initializeFamily: async (name: string, logo: string, design: CardDesign, adminData: Partial<User>) => {
    await simulateDelay();
    const state = loadState();
    
    // Create Super Admin
    const adminUser: User = {
      id: 'user-sa-001',
      firstName: adminData.firstName || 'Admin',
      lastName: adminData.lastName || 'User',
      fullName: `${adminData.firstName} ${adminData.lastName}`,
      email: adminData.email || 'admin@family.com',
      phone: adminData.phone || '',
      role: UserRole.SUPER_ADMIN,
      isActivated: true,
      ...adminData,
    } as User;

    state.settings = {
      isInitialized: true,
      familyName: name,
      logoUrl: logo,
      cardDesign: design,
      founderMaleId: adminUser.id, // Assuming SA is the root for this simplified flow, or user sets it up later
    };

    state.users = [adminUser];
    state.currentUser = adminUser;
    
    saveState(state);
    return state;
  },

  login: async (email: string) => {
    await simulateDelay();
    const state = loadState();
    const user = state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      throw new Error("المستخدم غير موجود");
    }
    
    // Simulate OTP sent
    return { success: true, message: 'OTP Sent' };
  },

  verifyOtp: async (email: string, otp: string) => {
    await simulateDelay();
    if (otp !== '1234') {
      throw new Error("رمز التحقق غير صحيح");
    }
    const state = loadState();
    const user = state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      state.currentUser = user;
      saveState(state);
      return user;
    }
    throw new Error("خطأ غير متوقع");
  },

  logout: async () => {
    await simulateDelay(300);
    const state = loadState();
    state.currentUser = null;
    saveState(state);
  },

  createMemory: async (memory: any) => {
    await simulateDelay();
    const state = loadState();
    state.events.push({ ...memory, id: Date.now().toString() });
    saveState(state);
    return state.events;
  },

  createKhatma: async (khatma: Partial<Khatma>) => {
    await simulateDelay();
    const state = loadState();
    const newKhatma: Khatma = {
      id: Date.now().toString(),
      title: khatma.title || 'ختمة جديدة',
      startDate: new Date().toISOString(),
      endDate: khatma.endDate || new Date().toISOString(),
      status: KhatmaStatus.NEW,
      participants: [],
      ...khatma
    } as Khatma;
    state.khatmas.push(newKhatma);
    saveState(state);
    return newKhatma;
  },

  addUser: async (userData: Partial<User>) => {
    await simulateDelay();
    const state = loadState();
    const newUser: User = {
        id: `user-${Date.now()}`,
        isActivated: false,
        role: UserRole.MEMBER,
        fullName: `${userData.firstName} ${userData.lastName}`,
        ...userData
    } as User;
    state.users.push(newUser);
    saveState(state);
    return newUser;
  }
};