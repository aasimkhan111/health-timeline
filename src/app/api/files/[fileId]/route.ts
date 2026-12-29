import { NextResponse } from 'next/server';
import { Readable } from 'stream';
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

    const [meta, media] = await Promise.all([
      drive.files.get({
        fileId,
        fields: 'id, name, mimeType, size'
      }),
      drive.files.get(
        { fileId, alt: 'media' },
        { responseType: 'stream' }
      )
    ]);

    const mimeType = meta.data.mimeType || 'application/octet-stream';
    const fileName = meta.data.name || 'report';
    const nodeStream = media.data as Readable;
    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

    const headers: Record<string, string> = {
      'Content-Type': mimeType,
      'Content-Disposition': `inline; filename="${fileName.replace(/"/g, '')}"`,
      'Cache-Control': 'private, max-age=31536000, immutable'
    };

    if (meta.data.size) {
      headers['Content-Length'] = meta.data.size;
    }

    return new NextResponse(webStream, {
      status: 200,
      headers
    });
  } catch (error) {
    console.error('Failed to stream file from Google Drive:', error);
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}

export async function DELETE(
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
    await drive.files.delete({ fileId });
    return NextResponse.json({ success: true, deletedId: fileId });
  } catch (error: unknown) {
    const err = error as { code?: number; status?: number; response?: { status?: number } };
    const status = err?.code || err?.status || err?.response?.status;
    if (status === 404) {
      return NextResponse.json({ success: true, deletedId: fileId, alreadyDeleted: true });
    }
    console.error('Failed to delete file from Google Drive:', error);
    return NextResponse.json({ error: 'Failed to delete file from Drive' }, { status: 500 });
  }
}
