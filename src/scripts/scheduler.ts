import cron from 'node-cron';
import { prisma } from '../lib/db';
import { generateContent } from '../lib/ai';
import { publishToXiaohongshu } from '../lib/xiaohongshu';

console.log('启动小红书自动化接单调度中心...');

// 1. 每天凌晨 1:00 自动生成当天的3篇帖子草稿
cron.schedule('0 1 * * *', async () => {
  console.log('执行每日 AI 生成任务...');
  try {
    await generateContent('morning');
    await generateContent('afternoon');
    await generateContent('evening');
    console.log('今日3篇草稿已生成完毕！');
  } catch (err) {
    console.error('每日生成任务失败:', err);
  }
});

// 2. 每分钟检查一次是否有需要发布的帖子
cron.schedule('* * * * *', async () => {
  const now = new Date();
  
  try {
    const pendingPosts = await prisma.post.findMany({
      where: {
        status: 'DRAFT',
        scheduledAt: {
          lte: now
        }
      }
    });

    for (const post of pendingPosts) {
      console.log(`[自动发布] 开始发布帖子: ${post.title}`);
      try {
        // 在生产环境中，这里会生成或选取一张图片作为封面
        const mockupImage = './public/empty-cover.png'; 
        
        await publishToXiaohongshu(post.title, post.content, mockupImage);
        
        // 发布成功，更新状态
        await prisma.post.update({
          where: { id: post.id },
          data: { status: 'PUBLISHED' }
        });
        console.log(`✅ 帖子发布成功: ${post.title}`);

      } catch (err) {
        console.error(`❌ 帖子发布失败 ${post.title}:`, err);
        // 更新为失败状态
        await prisma.post.update({
          where: { id: post.id },
          data: { status: 'FAILED' }
        });
      }
    }
  } catch (error) {
    console.error('检查待发布帖子时遭遇数据库错误:', error);
  }
});

console.log('✅ 调度中心监听中. [Ctrl+C] 退出');
