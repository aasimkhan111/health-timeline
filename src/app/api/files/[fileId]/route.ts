import { NextResponse } from 'next/server';
import { getGoogleDriveClient, isGoogleDriveConfigured } from '@/lib/googleDrive';

export async function GET(
  _request: Request,
  context: { params: Promise<{ fileId: string }> }
) {
  if (!isGoogleDriveConfigured()) {
    return NextResponse.json({ error: 'Google Drive is not configured' }, { status: 500 });
  }

  const { fileId } = await context.params;
  if (!fileId || !/^[a-zA-Z0-9_-]+$/.test(fileId)) {
    return NextResponse.json({ error: 'Invalid file ID' }, { status: 400 });
  }

  try {
    const drive = getGoogleDriveClient();

    const meta = await drive.files.get({
      fileId,
      fields: 'id, name, mimeType, size'
    });

    const media = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'arraybuffer' }
    );

    const buffer = Buffer.from(media.data as ArrayBuffer);
    const mimeType = meta.data.mimeType || 'application/octet-stream';
    const fileName = meta.data.name || 'report';

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `inline; filename="${fileName.replace(/"/g, '')}"`,
        'Cache-Control': 'private, max-age=3600'
      }
    });
  } catch (error) {
    console.error('Failed to stream file from Google Drive:', error);
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}
