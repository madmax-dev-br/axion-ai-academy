import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  deleteUser,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getFirestore,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore/lite';
import type { UserProgress } from '../types/course';

// Estes valores identificam o projeto e são públicos por natureza.
// Quem protege os dados são as regras em firestore.rules.
const app = initializeApp({
  apiKey: 'AIzaSyAgPJNFK3NfP2ZYZFHi7ToCAQAHMxZG-o0',
  authDomain: 'axion-ai-academy.firebaseapp.com',
  projectId: 'axion-ai-academy',
  appId: '1:240228246403:web:d75df63f70cdf0e5cd8cb6',
  messagingSenderId: '240228246403',
});

const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  popupRedirectResolver: browserPopupRedirectResolver,
});
auth.languageCode = 'pt-BR';
const db = getFirestore(app);

if (import.meta.env.VITE_FIREBASE_EMULADOR === '1') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8085);
}

function provedorGoogle() {
  const provedor = new GoogleAuthProvider();
  provedor.setCustomParameters({ prompt: 'select_account' });
  return provedor;
}

export type Usuario = User;

export function observarUsuario(aoMudar: (usuario: Usuario | null) => void) {
  return onAuthStateChanged(auth, aoMudar);
}

export async function entrarComGoogle() {
  await signInWithPopup(auth, provedorGoogle());
}

export async function sairDaConta() {
  await signOut(auth);
}

/**
 * Lê o progresso da conta, junta com o local e grava, tudo na mesma transação.
 * Se outro aparelho gravar no meio, o Firestore refaz a leitura e a junção.
 */
export async function sincronizarNaConta(
  uid: string,
  juntar: (daConta: unknown) => { progresso: UserProgress; mudou: boolean }
): Promise<UserProgress> {
  const ref = doc(db, 'progresso', uid);
  return runTransaction(db, async (t) => {
    const atual = await t.get(ref);
    const { progresso, mudou } = juntar(atual.exists() ? atual.data().progresso : null);
    if (mudou) {
      t.set(ref, {
        versao: 1,
        // Tira os campos undefined, que o Firestore não aceita.
        progresso: JSON.parse(JSON.stringify(progresso)),
        atualizadoEm: serverTimestamp(),
      });
    }
    return progresso;
  });
}

/** Pede o login de novo, apaga o progresso guardado na conta e depois a própria conta. */
export async function apagarConta(usuario: Usuario) {
  await reauthenticateWithPopup(usuario, provedorGoogle());
  await deleteDoc(doc(db, 'progresso', usuario.uid));
  await deleteUser(usuario);
}
