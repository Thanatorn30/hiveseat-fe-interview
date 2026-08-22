"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { logger } from "@/utils/logger";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const missingKeys = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);

const isFirebaseReady = missingKeys.length === 0;

if (!isFirebaseReady) {
  const message = `[firebase] Environment variables ขาด: ${missingKeys.join(
    ", "
  )}`;

  if (process.env.NODE_ENV === "production") {
    throw new Error(message);
  }

  logger.warn(message);
}

const firebaseApp = isFirebaseReady
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : null;

if (
  firebaseAuth &&
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL &&
  process.env.NODE_ENV === "development"
) {
  try {
    connectAuthEmulator(
      firebaseAuth,
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL,
      { disableWarnings: true }
    );
  } catch (error) {
    logger.warn("[firebase] เชื่อมต่อ auth emulator ไม่สำเร็จ", error);
  }
}

export { firebaseApp, firebaseAuth, isFirebaseReady };

