import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { initialHealthData } from '@/data/initialData';
import { HealthRecordStore } from '@/types';

const dataFilePath = path.join(process.cwd(), 'src', 'data', 'health-records.json');

function readStoredData(): HealthRecordStore {
  try {
    if (fs.existsSync(dataFilePath)) {
      const fileContent = fs.readFileSync(dataFilePath, 'utf-8');
      return JSON.parse(fileContent);
    }
  } catch (error) {
    console.error('Error reading records file:', error);
  }
  return initialHealthData;
}

function writeStoredData(data: HealthRecordStore) {
  try {
    const dir = path.dirname(dataFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing records file:', error);
    return false;
  }
}

export async function GET() {
  const data = readStoredData();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const body: HealthRecordStore = await request.json();
    body.lastUpdated = new Date().toISOString();
    const success = writeStoredData(body);
    if (success) {
      return NextResponse.json({ success: true, data: body });
    }
    return NextResponse.json({ success: false, error: 'Failed to write data' }, { status: 500 });
  } catch (error) {
    console.error('Error updating records:', error);
    return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
  }
}
