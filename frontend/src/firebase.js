import { initializeApp } from "firebase/app";
import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from "firebase/firestore";
import bcrypt from "bcryptjs";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasFirebaseConfig = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" && value.length > 0,
);
const app = hasFirebaseConfig ? initializeApp(firebaseConfig) : null;
const db = app ? getFirestore(app) : null;

function getUsersCollection() {
  if (!db) {
    throw new Error("Firebase is not configured. Add the required values to your .env file.");
  }
  return collection(db, "users");
}

export async function createUserAccount({ firstName, lastName, email, password }) {
  const normalisedEmail = email.trim().toLowerCase();
  const usersRef = getUsersCollection();
  const existingUsers = await getDocs(
    query(usersRef, where("email", "==", normalisedEmail)),
  );

  if (!existingUsers.empty) {
    throw new Error("An account with this email already exists.");
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const userRecord = {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: normalisedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  await addDoc(usersRef, userRecord);
  return userRecord;
}

export async function findUserByEmail(email) {
  const normalisedEmail = email.trim().toLowerCase();
  const usersRef = getUsersCollection();
  const snapshot = await getDocs(
    query(usersRef, where("email", "==", normalisedEmail)),
  );

  if (snapshot.empty) {
    return null;
  }

  return snapshot.docs[0].data();
}

export async function signInUser(email, password) {
  const user = await findUserByEmail(email);

  if (!user) {
    return null;
  }

  const matched = bcrypt.compareSync(password, user.passwordHash);
  return matched ? user : null;
}
