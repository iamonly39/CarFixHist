import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/drive.readonly"];

export function getRedirectUri(requestOrigin: string) {
  const base = (process.env.APP_URL || requestOrigin).replace(/\/$/, "");
  return `${base}/api/drive/callback`;
}

function oauthClient(redirectUri: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET env vars");
  }
  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function getAuthUrl(redirectUri: string) {
  const client = oauthClient(redirectUri);
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });
}

export async function exchangeCodeForTokens(code: string, redirectUri: string) {
  const client = oauthClient(redirectUri);
  const { tokens } = await client.getToken(code);
  return tokens;
}

function driveClientFromRefreshToken(refreshToken: string, redirectUri: string) {
  const client = oauthClient(redirectUri);
  client.setCredentials({ refresh_token: refreshToken });
  return google.drive({ version: "v3", auth: client });
}

export interface DriveFile {
  id: string;
  name: string;
}

export async function listPdfsInFolder(
  refreshToken: string,
  redirectUri: string,
  folderId: string
): Promise<DriveFile[]> {
  const drive = driveClientFromRefreshToken(refreshToken, redirectUri);
  const files: DriveFile[] = [];
  let pageToken: string | undefined;

  do {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and mimeType='application/pdf' and trashed=false`,
      fields: "nextPageToken, files(id, name)",
      pageSize: 100,
      pageToken,
    });
    for (const f of res.data.files ?? []) {
      if (f.id && f.name) files.push({ id: f.id, name: f.name });
    }
    pageToken = res.data.nextPageToken ?? undefined;
  } while (pageToken);

  return files;
}

export async function downloadFileAsBase64(
  refreshToken: string,
  redirectUri: string,
  fileId: string
): Promise<string> {
  const drive = driveClientFromRefreshToken(refreshToken, redirectUri);
  const res = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "arraybuffer" }
  );
  return Buffer.from(res.data as ArrayBuffer).toString("base64");
}
