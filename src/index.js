import { collectNews } from './collect.js';
import { renderCard } from './card.js';
import { curate } from './curate.js';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const TO_EMAIL = process.env.TO_EMAIL;
const FROM_EMAIL = process.env.FROM_EMAIL || 'onboarding@resend.dev';

function weekNumber() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  return Math.ceil(((now - start) / 864e5 + start.getDay() + 1) / 7);
}

function buildHtml(digest, cids) {
  const items = digest.items.map((it, i) => `
    <tr><td style="padding:28px 0 0;">
      <img src="cid:${cids[i]}" width="536" style="width:100%;max-width:536px;border-radius:12px;display:block;" alt=""/>
      <h2 style="font-size:18px;color:#2A2320;margin:16px 0 6px;font-weight:600;">${it.title}</h2>
      <p style="font-size:14px;line-height:1.7;color:#5F5E5A;margin:0 0 10px;">${it.summary}</p>
      <a href="${it.link}" style="font-size:13px;color:#7C4A2D;text-decoration:none;">원문 보기 →</a>
    </td></tr>`).join('');

  return `<!DOCTYPE html><html><body style="margin:0;background:#F1EFE8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F1EFE8;padding:32px 16px;"><tr><td align="center">
    <table width="536" cellpadding="0" cellspacing="0" style="max-width:536px;background:#fff;border-radius:16px;padding:32px;">
      <tr><td>
        <p style="font-size:12px;color:#7C4A2D;letter-spacing:1.5px;margin:0 0 4px;">☕ WEEKLY COFFEE DIGEST</p>
        <h1 style="font-size:22px;color:#2A2320;margin:0 0 8px;">이번 주 커피 이야기</h1>
        <p style="font-size:14px;line-height:1.7;color:#5F5E5A;margin:0;">${digest.intro}</p>
      </td></tr>
      ${items}
      <tr><td style="padding:32px 0 0;">
        <p style="font-size:12px;color:#B4B2A9;text-align:center;margin:24px 0 0;border-top:1px solid #eee;padding-top:20px;">Note My Coffee · 매주 월요일 자동 발송</p>
      </td></tr>
    </table>
  </td></tr></table></body></html>`;
}

async function main() {
  const wk = weekNumber();

  console.log('1) 뉴스 수집...');
  const news = await collectNews();
  if (news.length === 0) throw new Error('수집된 기사가 없습니다.');

  console.log('2) Claude 큐레이션...');
  const digest = await curate(news);
  console.log(`   ${digest.items.length}개 주제 선정`);

  console.log('3) 카드 이미지 생성...');
  const attachments = [];
  const cids = [];
  digest.items.forEach((it, i) => {
    const png = renderCard({ title: it.card_title || it.title, source: it.source || 'Coffee Digest', index: wk, cardIndex: i });
    const cid = `card${i}`;
    cids.push(cid);
    attachments.push({ filename: `coffee-card-${i + 1}.png`, content: png.toString('base64'), content_id: cid });
  });

  console.log('4) 메일 발송...');
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: TO_EMAIL,
    subject: `☕ 이번 주 커피 다이제스트 — ${digest.items[0].title}`,
    html: buildHtml(digest, cids),
    attachments,
  });
  if (error) throw new Error(JSON.stringify(error));
  console.log('✅ 완료! 메일함을 확인하세요.');
}

main().catch((e) => { console.error('❌ 실패:', e.message); process.exit(1); });
