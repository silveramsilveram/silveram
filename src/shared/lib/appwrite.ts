import { Client, Account, TablesDB, Storage } from 'appwrite';

const endpoint = (import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://sgp.cloud.appwrite.io/v1').trim();
const projectId = (import.meta.env.VITE_APPWRITE_PROJECT_ID || '6aec2a11001f40ebf05e').trim();

export const appwriteClient = new Client().setEndpoint(endpoint).setProject(projectId);

export const account = new Account(appwriteClient);
export const tablesDB = new TablesDB(appwriteClient);
export const storage = new Storage(appwriteClient);
