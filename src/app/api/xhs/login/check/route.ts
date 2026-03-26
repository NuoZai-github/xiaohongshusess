import { NextResponse } from 'next/server';
import { checkXHSLoginStatus } from '@/lib/xiaohongshu';

export async function POST(request: Request) {
  const { sessionId, userId } = await request.json();
  
  if (!sessionId || !userId) {
    return NextResponse.json({ error: 'Missing session or user context' }, { status: 400 });
  }

  try {
    const result = await checkXHSLoginStatus(sessionId, userId);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('XHS Login Check Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
