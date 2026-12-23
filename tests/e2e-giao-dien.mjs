/* Kiểm thử giao diện mới: mở mọi trang ở 360 px và 1280 px, tìm lỗi mã, tràn ngang, phần nổi đè nội dung.
   Chạy: npx http-server . -p 8788  rồi  node tests/e2e-giao-dien.mjs   (cần playwright và Google Chrome) */
import { chromium } from 'playwright';
const B = process.env.URL || 'http://localhost:8788/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const bad = []; let n = 0;
const ok = (name, c, x = '') => { n++; if (!c) bad.push(name + (x ? ' — ' + x : '')); };
const DEAD = ['dien-dan', 'nhan-tin', 'ban-be', 'xep-hang', 'cuoc-thi'];
for (const [w, h] of [[360, 740], [1280, 800]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.route((u) => !u.href.startsWith(B), (r) => r.abort());
  let errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(B); await p.waitForSelector('.gd-hero');
  const go = async (r) => { errs = []; await p.evaluate((x) => { location.hash = '#/' + x; }, r); await p.waitForTimeout(110); };
  const over = () => p.evaluate(() => { const W = document.documentElement.clientWidth; if (document.documentElement.scrollWidth > W + 1) { const e = [...document.querySelectorAll('main *')].filter((x) => x.getBoundingClientRect().right > W + 1).pop(); return 'tràn ' + (document.documentElement.scrollWidth - W) + 'px: ' + (e ? e.tagName + '.' + (e.className.baseVal ?? e.className) : ''); } return ''; });
  const routes = await p.evaluate(() => { const o = ['', 'thi-nghiem', 'toi', 'giao-tiep', 'giao-tiep/em/chao', 'so-tu', 'tu-vung-toan', 'nguon-hoc-lieu', 'tai-khoan', 'nhom', 'hoc-lieu'];
    window.Gd.labs().forEach((x) => o.push('thi-nghiem/' + x.id));
    window.TEXTBOOK.grades.filter((g) => g.available && g.slug !== 'nv-9').forEach((g) => { o.push(g.slug, g.slug + '/luyen-tap'); g.topics.forEach((t) => t.lessons.forEach((l) => { const c = window.TEXTBOOK.lessons[l.content]; if (!c) return; const r = g.slug + '/' + l.slug; o.push(r + '/luyen-tap', r + '/thi-nghiem', r + '/the-nho', r + '/giao-vien'); c.pages.forEach((q) => o.push(r + '/' + q.number)); })); }); return o; });
  for (const r of routes) {
    await go(r);
    ok(w + ' ' + r + ' lỗi mã', !errs.length, errs[0]);
    const o = await over(); ok(w + ' ' + r, !o, o);
    ok(w + ' ' + r + ' trống', await p.evaluate(() => (document.querySelector('main')?.innerText || '').trim().length > 20));
  }
  for (const r of DEAD) { await go(r); ok(w + ' ' + r + ' phải về trang Học', !!(await p.$('.gd-hero'))); }
  /* Không còn nút nổi nào ngoài thanh mục trên điện thoại */
  await go('khtn-9/bai-11/53'); await p.waitForTimeout(5000); /* chờ thông báo ngắn tự tắt */
  const fl = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed' && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().height > 0).map((e) => e.className || e.id));
  ok(w + ' phần nổi trong bài', !fl.length, fl.join(','));
  /* Nút chính trong khung mới phải cao từ 44 px */
  for (const r of ['', 'thi-nghiem', 'toi', 'khtn-9', 'khtn-9/bai-11/53']) { await go(r); const s = await p.evaluate(() => [...document.querySelectorAll('[class^="gd-"] :is(a,button,summary)')].filter((e) => e.checkVisibility() && /gd-/.test(e.className + e.parentElement.className) && e.getBoundingClientRect().height < 43.5).map((e) => e.className + '|' + e.textContent.slice(0, 20))); ok(w + ' ' + r + ' nút thấp', !s.length, s.slice(0, 3).join('; ')); }
  /* Trang giáo viên và bài luyện nhanh */
  await p.evaluate(() => localStorage.setItem('sgk.role', 'teacher')); await p.reload(); await go('khtn-9/bai-11/giao-vien'); await p.waitForTimeout(400); { const o = await over(); ok(w + ' trang giáo viên', !o && !!(await p.$('.tcard')), o); }
  await p.evaluate(() => localStorage.setItem('sgk.role', 'student')); await p.reload(); await go('khtn-9/bai-11/hoc-nhanh'); await p.waitForTimeout(300); ok(w + ' luyện nhanh không còn tim', !!(await p.$('.duo')) && !(await p.$('.duo__hearts')));
  await go('khtn-9/bai-11/luyen-tap'); ok(w + ' rời luyện nhanh thì hộp đóng', !(await p.$('.duo')));
  await p.close();
}
await b.close();
console.log(`${n - bad.length}/${n} đạt`); bad.forEach((x) => console.log('LỖI', x));
process.exit(bad.length ? 1 : 0);
