import { NextResponse } from 'next/server';
import { publishToXHS } from '@/lib/xiaohongshu';
import { createAdminClient } from '@/lib/supabase-admin';

export async function POST(request: Request) {
  const { postId, accountId } = await request.json();
  
  if (!postId || !accountId) {
    return NextResponse.json({ error: 'Missing post or account identification' }, { status: 400 });
  }

  const supabase = createAdminClient();

  try {
    // 1. Get post data
    const { data: post, error } = await supabase
      .from('posts')
      .select()
      .eq('id', postId)
      .single();

    if (error || !post) throw new Error('Post data not found');

    // 2. Call XHS library (Local Playwright)
    await publishToXHS(accountId, post.title, post.content);

    // 3. Update status
    await supabase
      .from('posts')
      .update({ status: 'PUBLISHED' })
      .eq('id', postId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('XHS Publish Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
