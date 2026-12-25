import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

const projectId = firebaseConfig?.projectId;

const isConfigured =
  typeof projectId === 'string' &&
  projectId.length > 0 &&
  projectId !== 'remixed-project-id';

const adminApp = isConfigured
  ? getApps().length > 0
    ? getApp()
    : initializeApp({ projectId })
  : null;

export const adminAuth = adminApp ? getAuth(adminApp) : null;
export const isAuthVerifierReady = isConfigured;
