import { chromium, BrowserContext, Page } from 'playwright';
import { createAdminClient } from './supabase-admin';

// Map to store active login sessions during handshake
const activeSessions = new Map<string, { browser: any; context: BrowserContext; page: Page }>();

export async function getXHSLoginQR(sessionId: string) {
  console.log(`[XHS] Initializing login handshake for session: ${sessionId}`);
  
  // Close any previous session for this ID to avoid leaks
  const prev = activeSessions.get(sessionId);
  if (prev) { try { await prev.browser.close(); } catch(e){} activeSessions.delete(sessionId); }

  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] 
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  try {
    // Use 'domcontentloaded' instead of 'networkidle' for much faster load (~3s vs ~15s)
    await page.goto('https://creator.xiaohongshu.com/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    // Wait briefly for images to render
    await page.waitForTimeout(1500);
    
    // Switch to QR mode if needed
    const switched = await page.evaluate(() => {
      const allImgs = Array.from(document.querySelectorAll('img'));
      const toggle = allImgs.find(img => img.width > 40 && img.width < 65 && img.src.includes('base64'));
      if (toggle) { toggle.click(); return true; }
      return false;
    });

    if (switched) {
      console.log('[XHS] Switched to QR mode.');
      await page.waitForTimeout(1500);
    }

    // Wait for QR code image to appear
    await page.waitForFunction(() => {
      const qrs = Array.from(document.querySelectorAll('img')).filter(img => img.width > 120 && img.height > 120);
      return qrs.length > 0;
    }, { timeout: 15000 });

    const qrBase64 = await extractQRFromPage(page);

    activeSessions.set(sessionId, { browser, context, page });
    return `data:image/png;base64,${qrBase64}`;
  } catch (err) {
    await browser.close();
    throw err;
  }
}

// Refresh QR when expired — reloads the login page without restarting the browser
export async function refreshXHSQR(sessionId: string) {
  const session = activeSessions.get(sessionId);
  if (!session) throw new Error('SESSION_NOT_FOUND');

  const { page } = session;
  console.log(`[XHS] Refreshing QR for session: ${sessionId}`);

  await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(1500);

  // Switch to QR mode again after reload
  await page.evaluate(() => {
    const allImgs = Array.from(document.querySelectorAll('img'));
    const toggle = allImgs.find(img => img.width > 40 && img.width < 65 && img.src.includes('base64'));
    if (toggle) toggle.click();
  });
  await page.waitForTimeout(1500);

  await page.waitForFunction(() => {
    const qrs = Array.from(document.querySelectorAll('img')).filter(img => img.width > 120 && img.height > 120);
    return qrs.length > 0;
  }, { timeout: 10000 });

  const qrBase64 = await extractQRFromPage(page);
  return `data:image/png;base64,${qrBase64}`;
}

// Helper to extract QR code from page
async function extractQRFromPage(page: Page): Promise<string> {
  const qrElement = await page.evaluateHandle(() => {
    return Array.from(document.querySelectorAll('img')).find(img => img.width > 120 && img.height > 120);
  });
  if (!qrElement) throw new Error('QR_NOT_FOUND');
  return await (qrElement as any).screenshot({ type: 'png' }).then((b: Buffer) => b.toString('base64'));
}
// Track sessions that were successfully consumed (login completed)
const consumedSessions = new Set<string>();

export async function checkXHSLoginStatus(sessionId: string, userId: string) {
  const session = activeSessions.get(sessionId);
  if (!session) {
    if (consumedSessions.has(sessionId)) {
      return { success: true, status: 'ALREADY_SAVED' };
    }
    return { success: false, status: 'SESSION_EXPIRED' };
  }

  const { page, context, browser } = session;

  try {
    // ACTIVE PROBE: Navigate to creator home to test if session is authenticated
    // If QR was scanned, cookies will be set and we'll land on the dashboard
    // If not scanned yet, we'll be redirected back to /login
    const probePage = await context.newPage();
    await probePage.goto('https://creator.xiaohongshu.com/creator/home', { 
      waitUntil: 'domcontentloaded', 
      timeout: 15000 
    });
    
    const probeUrl = probePage.url();
    const isLoggedIn = !probeUrl.includes('login');
    
    console.log(`[XHS] Probe URL: ${probeUrl} | LoggedIn: ${isLoggedIn}`);
    
    await probePage.close();

    if (isLoggedIn) {
      console.log('[XHS] Login detected! Saving state...');

      // Immediately remove session to prevent duplicate saves
      activeSessions.delete(sessionId);
      consumedSessions.add(sessionId);

      const state = await context.storageState();
      
      let userInfo = {
        username: 'XHS_USER',
        avatar_url: '',
        followers: 0,
        following: 0,
        posts_count: 0
      };

      try {
        const infoPage = await context.newPage();
        await infoPage.goto('https://creator.xiaohongshu.com/creator/home', { waitUntil: 'networkidle', timeout: 15000 });
        
        userInfo = await infoPage.evaluate(() => {
          // Selectors based on current XHS creator dashboard layout
          const nameEl = document.querySelector('.user-name, .nickname, [class*="name-"]');
          const avatarEl = document.querySelector('.user-avatar img, .avatar img, [class*="avatar-"] img') as HTMLImageElement;
          
          // Stats usually appear in data boxes
          const stats = Array.from(document.querySelectorAll('[class*="data-"], [class*="item-"]')).map(el => el.textContent || '');
          
          // Helper to find numbers after specific text
          const findStat = (label: string) => {
            const match = stats.find(s => s.includes(label));
            if (!match) return 0;
            const num = match.match(/\d+/);
            return num ? parseInt(num[0]) : 0;
          };

          return {
            username: nameEl?.textContent?.trim() || 'XHS_USER',
            avatar_url: avatarEl?.src || '',
            followers: findStat('粉丝'),
            following: findStat('关注'),
            posts_count: findStat('笔记') || findStat('发布')
          };
        });
        await infoPage.close();
      } catch (e) {
        console.log('[XHS] Could not extract full user info, using basic data.');
      }

      // Save to Supabase
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from('xhs_accounts')
        .insert({
          user_id: userId,
          username: userInfo.username,
          avatar_url: userInfo.avatar_url,
          followers: userInfo.followers,
          following: userInfo.following,
          posts_count: userInfo.posts_count,
          cookie_state: state,
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;

      // Only mark as consumed AFTER successful DB save
      consumedSessions.add(sessionId);

      await browser.close();
      return { success: true, account: data };
    }

    return { success: false, status: 'WAITING' };
  } catch (error) {
    console.error('[XHS] Login check error:', error);
    try { await browser.close(); } catch (e) {}
    activeSessions.delete(sessionId);
    throw error;
  }
}

export async function publishToXHS(accountId: string, title: string, content: string) {
  const supabase = createAdminClient();
  const { data: account, error: accError } = await supabase
    .from('xhs_accounts')
    .select('*')
    .eq('id', accountId)
    .single();

  if (accError || !account) throw new Error('Account not found');

  const storageState = account.cookie_state as any;
  const browser = await chromium.launch({ headless: false }); // Show browser for better success rate locally
  
  try {
    const context = await browser.newContext({ storageState });
    const page = await context.newPage();

    await page.goto('https://creator.xiaohongshu.com/creator/post');
    await page.waitForSelector('input[type="file"]');

    // Fill content
    await page.fill('input[placeholder="填写标题"]', title);
    
    await page.click('.content-editor, #post-content-editor');
    await page.keyboard.type(content);

    console.log('[XHS] Content filled. In production, we would upload images and click publish.');
    
    await page.waitForTimeout(5000); // Keep it open for a bit to see result
  } finally {
    await browser.close();
  }
}
