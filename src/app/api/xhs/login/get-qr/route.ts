import { NextResponse } from 'next/server';
import { getXHSLoginQR } from '@/lib/xiaohongshu';

export async function POST(request: Request) {
  const { sessionId } = await request.json();
  
  if (!sessionId) return NextResponse.json({ error: 'Missing session ID' }, { status: 400 });

  try {
    const qrData = await getXHSLoginQR(sessionId);
    return NextResponse.json({ success: true, qr: qrData });
  } catch (error: any) {
    console.error('XHS QR Generate Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
