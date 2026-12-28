import { google, drive_v3 } from 'googleapis';

const OAUTH_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const OAUTH_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const OAUTH_REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN;

const SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const SERVICE_ACCOUNT_PRIVATE_KEY = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n');

export const GOOGLE_DRIVE_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;

export function isOAuthConfigured(): boolean {
  return Boolean(OAUTH_CLIENT_ID && OAUTH_CLIENT_SECRET && OAUTH_REFRESH_TOKEN);
}

export function isServiceAccountConfigured(): boolean {
  return Boolean(SERVICE_ACCOUNT_EMAIL && SERVICE_ACCOUNT_PRIVATE_KEY);
}

export function isGoogleDriveConfigured(): boolean {
  return Boolean(GOOGLE_DRIVE_FOLDER_ID && (isOAuthConfigured() || isServiceAccountConfigured()));
}

let cachedDrive: drive_v3.Drive | null = null;

export function getGoogleDriveClient(): drive_v3.Drive {
  if (cachedDrive) return cachedDrive;

  if (isOAuthConfigured()) {
    const oauth2Client = new google.auth.OAuth2(OAUTH_CLIENT_ID, OAUTH_CLIENT_SECRET);
    oauth2Client.setCredentials({ refresh_token: OAUTH_REFRESH_TOKEN });
    cachedDrive = google.drive({ version: 'v3', auth: oauth2Client });
    return cachedDrive;
  }

  if (isServiceAccountConfigured()) {
    const auth = new google.auth.JWT({
      email: SERVICE_ACCOUNT_EMAIL,
      key: SERVICE_ACCOUNT_PRIVATE_KEY,
      scopes: ['https://www.googleapis.com/auth/drive']
    });
    cachedDrive = google.drive({ version: 'v3', auth });
    return cachedDrive;
  }

  throw new Error('Google Drive credentials are not configured.');
}

const subfolderCache = new Map<string, string>();

export async function getOrCreateSubfolder(
  drive: drive_v3.Drive,
  parentFolderId: string,
  folderName: string
): Promise<string> {
  const cleanName = folderName.trim().replace(/[/\\:*?"<>|]/g, '-');
  if (!cleanName) return parentFolderId;

  const cacheKey = `${parentFolderId}::${cleanName.toLowerCase()}`;
  const cached = subfolderCache.get(cacheKey);
  if (cached) return cached;

  const escapedName = cleanName.replace(/'/g, "\\'");
  const existing = await drive.files.list({
    q: `'${parentFolderId}' in parents and name = '${escapedName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: 'files(id, name)',
    pageSize: 1
  });

  const existingId = existing.data.files?.[0]?.id;
  if (existingId) {
    subfolderCache.set(cacheKey, existingId);
    return existingId;
  }

  const created = await drive.files.create({
    requestBody: {
      name: cleanName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentFolderId]
    },
    fields: 'id'
  });

  const createdId = created.data.id || parentFolderId;
  subfolderCache.set(cacheKey, createdId);
  return createdId;
}
