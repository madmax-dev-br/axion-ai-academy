// Uso: firebase emulators:exec --only firestore "npm run testar:regras"
import assert from 'node:assert/strict';
import { initializeApp } from 'firebase/app';
import {
  collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, serverTimestamp, setDoc, setLogLevel,
} from 'firebase/firestore/lite';

setLogLevel('silent');
const projectId = process.env.GCLOUD_PROJECT ?? 'axion-ai-academy';
function como(uid) {
  const db = getFirestore(initializeApp({ projectId, apiKey: 'x' }, uid ?? 'anonimo'));
  connectFirestoreEmulator(db, '127.0.0.1', 8086, uid ? { mockUserToken: { sub: uid } } : {});
  return db;
}
const ana = como('ana'), bia = como('bia'), anonimo = como(null);
const ref = (db, id = 'ana') => doc(db, 'progresso', id);
const bom = (x = {}) => ({ versao: 1, progresso: { completedLessons: ['a'], xp: 1 }, atualizadoEm: serverTimestamp(), ...x });
let n = 0;
async function deixa(nome, f) { await f(); n++; console.log('ok  deixa: ' + nome); }
async function nega(nome, f) {
  await assert.rejects(f, (e) => e.code === 'permission-denied', nome); n++; console.log('ok  nega:  ' + nome);
}
await deixa('ler o próprio documento que ainda não existe', () => getDoc(ref(ana)));
await deixa('criar o próprio progresso', () => setDoc(ref(ana), bom()));
await deixa('atualizar o próprio progresso', () => setDoc(ref(ana), bom()));
assert.deepEqual((await getDoc(ref(ana))).data().progresso.completedLessons, ['a']);
for (const [quem, db] of [['outra pessoa', bia], ['visitante sem conta', anonimo]]) {
  await nega(`${quem} lendo`, () => getDoc(ref(db)));
  await nega(`${quem} gravando`, () => setDoc(ref(db), bom()));
  await nega(`${quem} apagando`, () => deleteDoc(ref(db)));
}
await nega('listar a coleção', () => getDocs(collection(ana, 'progresso')));
await nega('gravar em outra coleção', () => setDoc(doc(ana, 'outra', 'ana'), bom()));
await nega('campo extra', () => setDoc(ref(ana), bom({ admin: true })));
await nega('sem data', () => setDoc(ref(ana), { versao: 1, progresso: { completedLessons: [] } }));
await nega('data inventada', () => setDoc(ref(ana), bom({ atualizadoEm: new Date(0) })));
await nega('versão desconhecida', () => setDoc(ref(ana), bom({ versao: 2 })));
await nega('progresso que não é mapa', () => setDoc(ref(ana), bom({ progresso: 'x' })));
await nega('progresso sem lista de aulas', () => setDoc(ref(ana), bom({ progresso: { xp: 1 } })));
await nega('lista de aulas gigante', () => setDoc(ref(ana), bom({ progresso: { completedLessons: Array(501).fill('a') } })));
await deixa('apagar o próprio progresso', () => deleteDoc(ref(ana)));
console.log(`${n} regras OK`);
process.exit(0);
