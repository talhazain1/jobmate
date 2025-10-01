import { initializeApp, getApps } from 'firebase/app'
import { 
  getAuth, 
  setPersistence, 
  browserLocalPersistence,
  onAuthStateChanged, 
  onIdTokenChanged,
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as firebaseSignOut, 
  User 
} from 'firebase/auth'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
}

export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
export const auth = getAuth(app)

// Initialize auth persistence
export async function initAuthPersistence() {
  try {
    await setPersistence(auth, browserLocalPersistence)
  } catch (error) {
    console.error('Failed to set auth persistence:', error)
  }
}

export function onAuth(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb)
}

export function onIdToken(cb: (user: User | null) => void) {
  return onIdTokenChanged(auth, cb)
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password)
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider()
  return signInWithPopup(auth, provider)
}

export async function signOut() {
  await firebaseSignOut(auth)
}

// Alias for backward compatibility
export const logout = signOut

// Get valid ID token with automatic refresh
export async function getIdToken(forceRefresh = false): Promise<string | null> {
  const current = auth.currentUser
  if (!current) return null
  
  try {
    return await current.getIdToken(forceRefresh)
  } catch (error) {
    console.error('Failed to get ID token:', error)
    return null
  }
}

// Aliases for backward compatibility
export const getFirebaseIdToken = getIdToken
export const getValidIdToken = getIdToken
export const forceRefreshIdTokenOnce = (forceRefresh = true) => getIdToken(forceRefresh)
