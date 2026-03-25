import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const STATE_FILE = path.join(process.cwd(), 'xhs-state.json');

async function login() {
  console.log('启动浏览器中...');
  // We launch a non-headless browser so the user can scan the QR code.
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('正在打开小红书创作者服务中心...');
  await page.goto('https://creator.xiaohongshu.com/creator/home');

  console.log('====== 请在打开的浏览器窗口中使用小红书 APP 扫码登录 ======');
  console.log('登录成功后，系统会自动保存您的登录状态。请不要关闭浏览器。');

  // Wait until the user is logged in by waiting for a specific dashboard element or URL change.
  // When logged in, the URL usually changes or we can detect a specific element.
  try {
    // Wait for the URL to change to something other than the login page, or wait for the user avatar.
    await page.waitForURL('**/creator/home**', { timeout: 120000 }); // Wait up to 2 minutes
    console.log('检测到登录成功！正在保存 Cookie...');
    
    // Save storage state into the file.
    await context.storageState({ path: STATE_FILE });
    console.log(`✅ 登录状态已成功保存至 ${STATE_FILE}`);
    console.log('之后系统将使用此状态自动执行发布任务！');

  } catch (err) {
    console.error('登录超时或失败，请重试。', err);
  } finally {
    await browser.close();
  }
}

login().catch(console.error);
