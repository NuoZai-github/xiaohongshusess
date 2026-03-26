import { NextResponse } from 'next/server';
import { refreshXHSQR } from '@/lib/xiaohongshu';

export async function POST(request: Request) {
  const { sessionId } = await request.json();
  
  if (!sessionId) {
    return NextResponse.json({ error: 'Missing session ID' }, { status: 400 });
  }

  try {
    const qr = await refreshXHSQR(sessionId);
    return NextResponse.json({ qr });
  } catch (error: any) {
    console.error('XHS QR Refresh Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
