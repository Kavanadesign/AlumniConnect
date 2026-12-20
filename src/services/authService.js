import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys (namespaced so they never collide with other local apps)
const USERS_STORAGE_KEY = '@aluminiconnect/demo_users_v1';
const SESSION_STORAGE_KEY = '@aluminiconnect/demo_session_v1';

// Fictional demo student account so you can test login immediately.
// NEVER use real personal passwords in Local Demo Mode.
const DEMO_ACCOUNT = {
  id: 'demo-student-1',
  fullName: 'Aarav Sharma',
  email: 'student@demo.edu',
  department: 'Computer Science',
  graduationYear: '2027',
  role: 'student',
};
const DEMO_PASSPHRASE = 'demo1234';

// Simple non-reversible demo hash so plain-text passphrases are NOT stored in AsyncStorage.
// NOTE: This is ONLY for Local Demo Mode (Option A). Real production apps MUST hash and
// verify passwords on a secure backend server (for example, Supabase Auth or Firebase Auth).
function createDemoDigest(email, passphrase) {
  const input = `aluminiconnect-demo::${normalizeEmail(email)}::${passphrase}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }

  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

// Strip internal verification fields before exposing a student profile to UI state.
function toPublicStudentProfile(record) {
  if (!record) return null;
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    department: record.department,
    graduationYear: record.graduationYear,
    role: record.role || 'student',
    createdAt: record.createdAt,
  };
}

// Build the default seeded demo account record (computed lazily so no plain-text password is saved).
function createSeededDemoRecord() {
  return {
    ...DEMO_ACCOUNT,
    createdAt: '2026-01-01T00:00:00.000Z',
    demoDigest: createDemoDigest(DEMO_ACCOUNT.email, DEMO_PASSPHRASE),
  };
}

async function readUsers() {
  try {
    const raw = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      const initialUsers = [createSeededDemoRecord()];
      await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialUsers));
      return initialUsers;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [createSeededDemoRecord()];
    }
    return parsed;
  } catch (error) {
    throw new Error('Could not read saved demo accounts on this device.');
  }
}

async function saveUsers(users) {
  try {
    await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    throw new Error('Could not save your demo account on this device.');
  }
}

export function validateLoginInput({ email, password }) {
  const errors = {};
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(cleanEmail)) {
    errors.email = 'Please enter a valid email address (e.g., name@college.edu).';
  }

  if (!password || String(password).length === 0) {
    errors.password = 'Please enter your demo passphrase.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegistrationInput({
  fullName,
  email,
  department,
  graduationYear,
  password,
  confirmPassword,
}) {
  const errors = {};
  const cleanName = String(fullName || '').trim();
  const cleanEmail = normalizeEmail(email);
  const cleanDept = String(department || '').trim();
  const cleanYear = String(graduationYear || '').trim();
  const cleanPassword = String(password || '');
  const cleanConfirm = String(confirmPassword || '');

  if (cleanName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!cleanEmail) {
    errors.email = 'Please enter an email address.';
  } else if (!isValidEmail(cleanEmail)) {
    errors.email = 'Please enter a valid email address (e.g., name@college.edu).';
  }

  if (cleanDept.length < 2) {
    errors.department = 'Please enter your department or major.';
  }

  const parsedYear = Number(cleanYear);
  if (!/^\d{4}$/.test(cleanYear) || parsedYear < 2024 || parsedYear > 2035) {
    errors.graduationYear = 'Enter a 4-digit graduation year between 2024 and 2035.';
  }

  if (cleanPassword.length < 6) {
    errors.password = 'Demo passphrase must be at least 6 characters long.';
  }

  if (!cleanConfirm) {
    errors.confirmPassword = 'Please confirm your demo passphrase.';
  } else if (cleanPassword !== cleanConfirm) {
    errors.confirmPassword = 'Passphrases do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getDemoCredentials() {
  return {
    email: DEMO_ACCOUNT.email,
    password: DEMO_PASSPHRASE,
    fullName: DEMO_ACCOUNT.fullName,
  };
}

export async function registerStudent(payload) {
  const validation = validateRegistrationInput(payload);
  if (!validation.isValid) {
    const firstMessage = Object.values(validation.errors)[0];
    const error = new Error(firstMessage);
    error.fieldErrors = validation.errors;
    throw error;
  }

  const cleanEmail = normalizeEmail(payload.email);
  const users = await readUsers();

  const existing = users.find((u) => normalizeEmail(u.email) === cleanEmail);
  if (existing) {
    const error = new Error(
      'An account with this email already exists in Local Demo Mode. Try logging in instead.'
    );
    error.fieldErrors = { email: 'This email is already registered.' };
    throw error;
  }

  const newRecord = {
    id: `student-${Date.now()}`,
    fullName: payload.fullName.trim(),
    email: cleanEmail,
    department: payload.department.trim(),
    graduationYear: String(payload.graduationYear).trim(),
    role: 'student',
    createdAt: new Date().toISOString(),
    demoDigest: createDemoDigest(cleanEmail, payload.password),
  };

  await saveUsers([...users, newRecord]);

  const publicProfile = toPublicStudentProfile(newRecord);
  await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(publicProfile));
  return publicProfile;
}

export async function loginStudent(payload) {
  const validation = validateLoginInput(payload);
  if (!validation.isValid) {
    const firstMessage = Object.values(validation.errors)[0];
    const error = new Error(firstMessage);
    error.fieldErrors = validation.errors;
    throw error;
  }

  const cleanEmail = normalizeEmail(payload.email);
  const users = await readUsers();
  const match = users.find((u) => normalizeEmail(u.email) === cleanEmail);

  if (!match) {
    throw new Error(
      'No demo account found with that email. Check your spelling or create a new account.'
    );
  }

  const expectedDigest = createDemoDigest(cleanEmail, payload.password);
  if (match.demoDigest !== expectedDigest) {
    throw new Error('Incorrect demo passphrase. Please try again.');
  }

  const publicProfile = toPublicStudentProfile(match);
  await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(publicProfile));
  return publicProfile;
}

export async function getCurrentSession() {
  try {
    const raw = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.id || !parsed.email) {
      await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }

    return toPublicStudentProfile(parsed);
  } catch (error) {
    return null;
  }
}

export async function logoutStudent() {
  try {
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (error) {
    throw new Error('Could not clear your local session. Please try again.');
  }
}
export async function getStudentById(studentId) {
  if (!studentId) return null;

  const users = await readUsers();
  const student = users.find((item) => item.id === studentId);

  return toPublicStudentProfile(student);
}