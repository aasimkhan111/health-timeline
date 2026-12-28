import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import {
  getGoogleDriveClient,
  getOrCreateSubfolder,
  GOOGLE_DRIVE_FOLDER_ID,
  isGoogleDriveConfigured
} from '@/lib/googleDrive';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const profileName = (formData.get('profileName') as string | null)?.trim() || '';
    const category = (formData.get('category') as string | null)?.trim() || '';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename and create unique timestamp name
    const timestamp = Date.now();
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const safeFileName = `${timestamp}-${originalName}`;
    const isPdf = file.type.includes('pdf') || originalName.toLowerCase().endsWith('.pdf');
    const fileType = isPdf ? 'pdf' : 'image';
    const mimeType = file.type || (isPdf ? 'application/pdf' : 'image/jpeg');

    // Option 2: Upload directly to Google Drive (Main / Profile / Category / File)
    if (isGoogleDriveConfigured() && GOOGLE_DRIVE_FOLDER_ID) {
      const drive = getGoogleDriveClient();
      let targetFolderId = GOOGLE_DRIVE_FOLDER_ID;
      if (profileName) {
        targetFolderId = await getOrCreateSubfolder(drive, targetFolderId, profileName);
      }
      if (category) {
        targetFolderId = await getOrCreateSubfolder(drive, targetFolderId, category);
      }
      const response = await drive.files.create({
        requestBody: {
          name: safeFileName,
          parents: [targetFolderId]
        },
        media: {
          mimeType,
          body: Readable.from(buffer)
        },
        fields: 'id, name, mimeType, webViewLink'
      });

      const fileId = response.data.id;
      if (!fileId) {
        throw new Error('Google Drive did not return a file ID');
      }

      return NextResponse.json({
        success: true,
        storage: 'google_drive',
        fileId,
        url: `/api/files/${fileId}`,
        originalName: file.name,
        fileType,
        size: file.size
      });
    }

    // Fallback: Save locally to public/uploads
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, safeFileName);
    fs.writeFileSync(filePath, buffer);

    return NextResponse.json({
      success: true,
      storage: 'local',
      url: `/uploads/${safeFileName}`,
      originalName: file.name,
      fileType,
      size: file.size
    });
  } catch (error) {
    console.error('File upload failed:', error);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}
