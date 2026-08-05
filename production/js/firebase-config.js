/* ======================================================================
   Firebase Configuration — CDN (No NPM)
   Loaded via <script type="module"> in each HTML page
   ====================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import { getFirestore, collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, limit, where } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';

const firebaseConfig = {
  apiKey: "AIzaSyBkNoK64CxXaLFLaNJKUQMt8vc78Px98Lo",
  authDomain: "e-cell-website-94d58.firebaseapp.com",
  projectId: "e-cell-website-94d58",
  storageBucket: "e-cell-website-94d58.firebasestorage.app",
  messagingSenderId: "1042118621318",
  appId: "1:1042118621318:web:596a9edd41e9bd18a4b907",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// ── Firestore Helpers ──────────────────────────────────────────────

/** Get all documents from a collection */
async function getAll(collectionName, options = {}) {
  try {
    const constraints = [];
    if (options.orderByField) constraints.push(orderBy(options.orderByField, options.orderDir || 'asc'));
    if (options.limitCount) constraints.push(limit(options.limitCount));

    const q = constraints.length > 0
      ? query(collection(db, collectionName), ...constraints)
      : collection(db, collectionName);

    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.error(`Error fetching ${collectionName}:`, err);
    return [];
  }
}

/** Get a single document */
async function getById(collectionName, docId) {
  try {
    const snap = await getDoc(doc(db, collectionName, docId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (err) {
    console.error(`Error fetching ${collectionName}/${docId}:`, err);
    return null;
  }
}

/** Get a single document from site_content */
async function getSiteContent(docId) {
  return getById('site_content', docId);
}

/** Add a new document */
async function create(collectionName, data) {
  try {
    const ref = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return { id: ref.id, ...data };
  } catch (err) {
    console.error(`Error creating in ${collectionName}:`, err);
    throw err;
  }
}

/** Update an existing document */
async function update(collectionName, docId, data) {
  try {
    await updateDoc(doc(db, collectionName, docId), {
      ...data,
      updatedAt: new Date().toISOString(),
    });
    return { id: docId, ...data };
  } catch (err) {
    console.error(`Error updating ${collectionName}/${docId}:`, err);
    throw err;
  }
}

/** Delete a document */
async function remove(collectionName, docId) {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    return true;
  } catch (err) {
    console.error(`Error deleting ${collectionName}/${docId}:`, err);
    throw err;
  }
}

/** Set a site_content document */
async function setSiteContent(docId, data) {
  try {
    const { setDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
    await setDoc(doc(db, 'site_content', docId), {
      ...data,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    return data;
  } catch (err) {
    console.error(`Error setting site_content/${docId}:`, err);
    throw err;
  }
}

// ── Auth Helpers ───────────────────────────────────────────────────

async function loginAdmin(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

async function logoutAdmin() {
  return signOut(auth);
}

function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

function isLoggedIn() {
  return auth.currentUser !== null;
}

// ── Exports ────────────────────────────────────────────────────────

export {
  db, auth, app,
  getAll, getById, getSiteContent, create, update, remove, setSiteContent,
  loginAdmin, logoutAdmin, onAuthChange, isLoggedIn,
  // Re-export Firestore utilities for advanced queries
  collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, limit, where,
};
