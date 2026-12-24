/* Đường gọi của phần giao bài (bản 2.6). Dùng chung phiên, quyền, nhật kí với duong-goi.js.
   Quy tắc: máy chủ chấm; không gửi đáp án cho học sinh trước khi được phép; hết hạn tính theo giờ máy chủ;
   học sinh chỉ thấy bài của mình; giáo viên chỉ thấy lớp mình dạy; không có đường nào nhận điểm từ trình duyệt. */
import { dau } from './ma-hoa.js';
import { dauCau, cham, trangThai, tomTat, xao } from './cham.js';

const PHUT = 60000, NGAY = 864e5, VIEC = ['sach', 'doc', 'tn', 'lam', 'noi'], DU_GIAY = PHUT;      // DU_GIAY: bù lúc mạng chậm khi vừa hết giờ
const doc = (s, d) => { try { return JSON.parse(s); } catch (e) { return d; } };

export function duongGiaoBai({ q, one, all, json, loi, dung, than, vai, lopCua, emTrongLop, nhatKi, hocSinhDuDieuKien }) {
  const co = '(SELECT value FROM json_each(?))';
  const baiCua = async (env, u, id) => (await one(env, 'SELECT a.*, c.code AS lop FROM ev_assignments a JOIN ev_class_teachers t ON t.class_id = a.class_id JOIN ev_classes c ON c.id = a.class_id WHERE a.id = ? AND t.user_id = ?', Number(id) | 0, u.id)) || dung(404, 'khong-co', 'Không tìm thấy bài này trong các lớp thầy cô dạy.');
  const baiEm = async (env, u, id) => {
    const a = await one(env, "SELECT a.*, t.due AS rieng, t.acts AS lam, t.note, t.note_at FROM ev_assignments a JOIN ev_targets t ON t.assignment_id = a.id WHERE a.id = ? AND t.user_id = ? AND a.status <> 'nhap' AND a.open_at <= ?", Number(id) | 0, u.id, Date.now());
    if (!a) dung(404, 'khong-co', 'Không tìm thấy bài này.');
    a.han = a.rieng || a.due; a.cau = doc(a.items, []); return a;
  };
  const luotCua = (env, a, u) => all(env, 'SELECT * FROM ev_attempts WHERE assignment_id = ? AND user_id = ? ORDER BY n', a.id, u.id);

  /* Nộp một lượt: đọc câu trả lời đã lưu, chấm, đóng lại. Gọi lại nhiều lần không đổi kết quả. */
  async function dongLuot(env, a, luot, luc) {
    const tl = await all(env, 'SELECT i, vong, ok FROM ev_answers WHERE attempt_id = ?', luot.id), d = cham(a.kind, doc(a.items, []), tl);
    await q(env, 'UPDATE ev_attempts SET end_at = ?, hoc = ?, hoc_max = ?, anh = ?, anh_max = ? WHERE id = ? AND end_at IS NULL', luc, d.hoc, d.hocMax, d.anh, d.anhMax, luot.id).run();
  }
  /* Bài lấy điểm đã hết giờ mà em chưa bấm nộp: tính theo những câu máy chủ đã nhận trước hạn. */
  async function dongHetHan(env, ids) {
    const now = Date.now(), r = await all(env, "SELECT p.id, p.assignment_id, a.kind, a.items, COALESCE(t.due, a.due) AS han FROM ev_attempts p JOIN ev_assignments a ON a.id = p.assignment_id JOIN ev_targets t ON t.assignment_id = p.assignment_id AND t.user_id = p.user_id WHERE p.assignment_id IN " + co + " AND p.end_at IS NULL AND a.kind = 'ld' AND COALESCE(t.due, a.due) + ? < ? AND EXISTS (SELECT 1 FROM ev_answers x WHERE x.attempt_id = p.id)", JSON.stringify(ids), DU_GIAY, now);
    for (const x of r) await dongLuot(env, x, x, x.han);
  }
  /* Bảng trạng thái của nhiều bài. Trả về { mã bài: [{ id, ma, tt, luc, muon, diem, han, giaHan, nx }] } */
  async function bangTrangThai(env, ds) {
    const ids = ds.map((a) => a.id), ra = {}, now = Date.now(); ds.forEach((a) => { ra[a.id] = []; }); if (!ids.length) return ra;
    await dongHetHan(env, ids); const j = JSON.stringify(ids);
    const T = await all(env, 'SELECT t.*, u.username AS ma FROM ev_targets t JOIN ev_users u ON u.id = t.user_id WHERE t.assignment_id IN ' + co + ' ORDER BY u.stt', j), P = await all(env, 'SELECT * FROM ev_attempts WHERE assignment_id IN ' + co + ' ORDER BY n', j);
    const L = {}; P.forEach((p) => { (L[p.assignment_id + '.' + p.user_id] = L[p.assignment_id + '.' + p.user_id] || []).push(p); });
    const A = {}; ds.forEach((a) => { A[a.id] = a; });
    T.forEach((t) => {
      const a = A[t.assignment_id], luot = L[a.id + '.' + t.user_id] || [], han = t.due || a.due, lam = doc(t.acts, {});
      ra[a.id].push({ id: t.user_id, ma: t.ma.toUpperCase(), ...trangThai({ viec: doc(a.acts, []), lam, cau: !!a.kind, luot, han, now }), lam, han, giaHan: !!t.due, diem: tomTat(luot), nx: t.note, nxLuc: t.note_at });
    });
    return ra;
  }
  const dem = (r) => { const d = { chua: 0, dang: 0, xong: 0, tre: 0, choNx: 0, n: r.length }; r.forEach((x) => { d[x.tt]++; if (x.tt === 'xong' && !x.nxLuc) d.choNx++; }); return d; };
  const gon = (a) => ({ id: a.id, lop: a.class_id, maLop: a.lop, bai: a.lesson, ten: a.title, viec: doc(a.acts, []), loai: a.kind, soCau: doc(a.items, []).length, luot: a.tries, mo: a.open_at, han: a.due, tt: a.status });

  /* ---------- Câu hỏi khi giao ---------- */
  const chu = (s, n) => typeof s === 'string' && s.trim().length > 0 && s.length <= n;
  function soCau(b) {      // câu lấy điểm do giáo viên soạn
    const c = Array.isArray(b.chon) ? b.chon : [], x = { mon: b.mon === 'anh' ? 'anh' : 'hoc', vi: String(b.vi || '').trim(), en: String(b.en || '').trim(), chon: c.map((o) => [String((o || [])[0] || '').trim(), String((o || [])[1] || '').trim()]), dung: Number(b.dung), vi2: String(b.vi2 || '').trim().slice(0, 400), y: /^[A-Z]{2,8}-\d{2}$/.test(b.y || '') ? b.y : null };
    if (x.mon === 'hoc' && !chu(x.vi, 400)) return dung(400, 'thieu', 'Câu môn học cần có câu hỏi tiếng Việt.');
    if (x.mon === 'anh' && !chu(x.en, 400)) return dung(400, 'thieu', 'Câu tiếng Anh cần có câu hỏi tiếng Anh.');
    if (x.vi.length > 400 || x.en.length > 400) return dung(400, 'dai', 'Câu hỏi dài tối đa 400 kí tự.');
    if (x.chon.length < 2 || x.chon.length > 4 || x.chon.some((o) => !chu(o[0] || o[1], 200))) return dung(400, 'thieu', 'Mỗi câu cần 2 đến 4 đáp án, không để trống đáp án nào.');
    if (new Set(x.chon.map((o) => (o[0] || o[1]).toLowerCase())).size !== x.chon.length) return dung(400, 'trung', 'Có hai đáp án giống nhau.');
    if (!Number.isInteger(x.dung) || x.dung < 0 || x.dung >= x.chon.length) return dung(400, 'thieu', 'Hãy chọn đáp án đúng.');
    return x;
  }
  async function layCau(env, u, b) {
    const ds = Array.isArray(b.cau) ? b.cau : [];
    if (!b.loai) return [];
    if (['lt', 'ld'].indexOf(b.loai) < 0) return dung(400, 'sai-dang', 'Loại bài không đúng.');
    if (!ds.length || ds.length > 20) return dung(400, 'so-cau', 'Mỗi bài giao từ 1 đến 20 câu hỏi.');
    if (b.loai === 'ld') {
      const ids = ds.map(Number), r = await all(env, "SELECT id, body FROM ev_private_items WHERE user_id = ? AND lesson = ? AND status = 'duyet' AND id IN " + co, u.id, String(b.bai || ''), JSON.stringify(ids));
      if (r.length !== new Set(ids).size) return dung(400, 'chua-duyet', 'Có câu chưa được thầy cô xác nhận dùng được.');
      return r.map((x) => Object.assign({ id: 'R' + x.id }, doc(x.body, {})));
    }
    /* Luyện tập: máy chủ tự tính lại dấu vết từ nội dung gửi lên và so với bản giáo viên đã duyệt. Sửa một chữ là không khớp. */
    const m = {}; (await all(env, "SELECT item, hash FROM ev_reviews WHERE status = 'duyet' AND item IN " + co, JSON.stringify(ds.map((x) => String(x && x.id))))).forEach((x) => { m[x.item] = x.hash; });
    if (ds.some((x) => !x || !x.y || !Array.isArray(x.chon) || m[x.id] !== dauCau(x)) || new Set(ds.map((x) => x.id)).size !== ds.length) return dung(400, 'chua-duyet', 'Có câu chưa được giáo viên bộ môn duyệt, hoặc đã sửa sau khi duyệt.');
    return ds.map((x) => ({ id: x.id, y: x.y, muc: x.muc, vi: x.vi, en: x.en, chon: x.chon, dung: x.dung, vi2: x.vi2 }));
  }
  /* Câu gửi cho học sinh: không đáp án, không giải thích, không nhãn hiểu sai; đáp án xáo theo bí mật của máy chủ. */
  const thuTu = async (env, luot, i, vong, n) => xao(n, await dau(env, 'xao:' + luot + ':' + i + ':' + vong));
  async function cauHien(env, a, luot, i, vong) {
    const c = a.cau[i], p = await thuTu(env, luot, i, vong, c.chon.length), anh = a.kind === 'lt' ? vong === 1 : c.mon === 'anh';
    return { i, vong, mon: c.mon || 'hoc', vi: a.kind === 'lt' && vong === 1 ? '' : c.mon === 'anh' ? '' : c.vi, en: a.kind === 'lt' && vong === 2 ? '' : c.en, chon: p.map((k) => (anh ? ['', c.chon[k][1] || c.chon[k][0]] : a.kind === 'lt' ? [c.chon[k][0], ''] : [c.chon[k][0], c.chon[k][1]])) };
  }
  async function viecLuot(env, a, luot) {      // những gì em cần để làm tiếp
    const tl = await all(env, 'SELECT i, vong, pick, ok FROM ev_answers WHERE attempt_id = ? ORDER BY i, vong', luot.id), ds = [], xong = {};
    if (a.kind === 'ld') { for (let i = 0; i < a.cau.length; i++) ds.push(await cauHien(env, a, luot.id, i, 1)); for (const x of tl) xong[x.i] = (await thuTu(env, luot.id, x.i, 1, a.cau[x.i].chon.length)).indexOf(x.pick); return { cau: ds, daChon: xong }; }
    const tiep = a.cau.findIndex((_, i) => { const t = tl.filter((x) => x.i === i); return !(t.some((x) => x.ok) || t.length === 2); });
    return { tong: a.cau.length, cau: tiep < 0 ? null : await cauHien(env, a, luot.id, tiep, tl.some((x) => x.i === tiep) ? 2 : 1) };
  }
  async function luotMo(env, a, u, id) { const p = await one(env, 'SELECT * FROM ev_attempts WHERE id = ? AND user_id = ? AND assignment_id = ?', Number(id) | 0, u.id, a.id); return p || dung(404, 'khong-co', 'Không tìm thấy lượt làm này.'); }

  return {
    /* ===== GIÁO VIÊN ===== */
    async 'GET /today'({ env, request, url }) {
      const u = await vai({ env, request, url }, 'gv'), now = Date.now();
      const lop = await all(env, 'SELECT c.id, c.code AS ma, (SELECT count(*) FROM ev_users WHERE class_id = c.id) AS n, (SELECT count(*) FROM ev_users WHERE class_id = c.id AND consent = 1) AS dongY FROM ev_classes c JOIN ev_class_teachers t ON t.class_id = c.id WHERE t.user_id = ? ORDER BY c.code', u.id);
      const ds = await all(env, 'SELECT a.*, c.code AS lop FROM ev_assignments a JOIN ev_class_teachers t ON t.class_id = a.class_id JOIN ev_classes c ON c.id = a.class_id WHERE t.user_id = ? ORDER BY a.due DESC, a.id DESC LIMIT 120', u.id), b = await bangTrangThai(env, ds);
      return json({ ok: true, luc: now, lop, bai: ds.map((a) => ({ ...gon(a), dem: dem(b[a.id]) })) });
    },
    async 'GET /task'(ctx) {
      const u = await vai(ctx, 'gv'), a = await baiCua(ctx.env, u, ctx.url.searchParams.get('id')), b = await bangTrangThai(ctx.env, [a]);
      await q(ctx.env, "INSERT INTO ev_audit (at, actor, action, class_id) SELECT ?1,?2,'xem-tien-do',?3 WHERE NOT EXISTS (SELECT 1 FROM ev_audit WHERE actor = ?2 AND class_id = ?3 AND action = 'xem-tien-do' AND at > ?4)", Date.now(), u.id, a.class_id, Math.floor(Date.now() / NGAY) * NGAY).run();
      const da = b[a.id].map((x) => x.id), ngoai = await all(ctx.env, "SELECT id, username AS ma, consent FROM ev_users WHERE class_id = ? AND role = 'hs' AND id NOT IN " + co + ' ORDER BY stt', a.class_id, JSON.stringify(da));
      return json({ ok: true, luc: Date.now(), bai: gon(a), dem: dem(b[a.id]), em: b[a.id], chuaGiao: ngoai.filter((x) => x.consent).map((x) => ({ id: x.id, ma: x.ma.toUpperCase() })), chuaPhieu: ngoai.filter((x) => !x.consent).map((x) => x.ma.toUpperCase()) });
    },
    /* Bài làm của một em: chỉ giáo viên của lớp. */
    async 'GET /task/student'(ctx) {
      const u = await vai(ctx, 'gv'), a = await baiCua(ctx.env, u, ctx.url.searchParams.get('id')), em = Number(ctx.url.searchParams.get('em')) | 0, x = (await bangTrangThai(ctx.env, [a]))[a.id].find((y) => y.id === em); if (!x) return loi(404, 'khong-co', 'Em này không được giao bài.');
      const P = await all(ctx.env, 'SELECT id, n, start_at, end_at, hoc, hoc_max, anh, anh_max FROM ev_attempts WHERE assignment_id = ? AND user_id = ? ORDER BY n', a.id, em), tl = await all(ctx.env, 'SELECT attempt_id, i, vong, lang, pick, ok FROM ev_answers WHERE attempt_id IN ' + co, JSON.stringify(P.map((p) => p.id)));
      return json({ ok: true, bai: gon(a), em: x, cau: doc(a.items, []), luot: P.map((p) => ({ n: p.n, tu: p.start_at, nop: p.end_at, hoc: p.hoc, hocMax: p.hoc_max, anh: p.anh, anhMax: p.anh_max, tl: tl.filter((t) => t.attempt_id === p.id).map((t) => ({ i: t.i, vong: t.vong, chon: t.pick, ok: !!t.ok })) })) });
    },
    /* Giao mới, lưu nháp, sửa nháp, giao từ nháp. */
    async 'POST /task'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), c = await lopCua(ctx.env, u, b.lop), now = Date.now(), nhap = b.nhap === true;
      const viec = VIEC.filter((v) => (Array.isArray(b.viec) ? b.viec : []).indexOf(v) >= 0), ten = String(b.ten || '').trim().slice(0, 160);
      if (!/^[a-z0-9-]{3,40}$/.test(b.bai || '') || !ten) return loi(400, 'thieu-bai', 'Hãy chọn bài học.');
      if (!viec.length && !b.loai) return loi(400, 'thieu-viec', 'Hãy chọn ít nhất một việc cho học sinh làm.');
      const mo = Number(b.mo) > now ? Math.floor(Number(b.mo)) : now, han = Math.floor(Number(b.han));
      if (!(han >= mo + 5 * PHUT) || han > now + 200 * NGAY) return loi(400, 'sai-han', 'Hạn phải sau giờ mở ít nhất 5 phút và trong vòng 200 ngày.');
      if (c.keep_until < now) return loi(400, 'het-han-giu', 'Lớp đã hết hạn lưu dữ liệu. Hãy gia hạn lớp trước.');
      const luot = b.loai ? Math.min(3, Math.max(1, Number(b.luot) | 0)) : 1, cau = await layCau(ctx.env, u, b), items = JSON.stringify(cau); if (items.length > 100000) return loi(413, 'qua-lon', 'Bài có quá nhiều chữ.');
      let em = b.em === 'ca-lop' ? await all(ctx.env, "SELECT id, consent FROM ev_users WHERE class_id = ? AND role = 'hs' ORDER BY stt", c.id) : await emTrongLop(ctx.env, c, b.em); em = em.filter((e) => e.consent);
      if (!em.length) return loi(400, 'khong-em', 'Không có em nào nhận được bài. Em cần có phiếu đồng ý của phụ huynh; em chưa có phiếu thì thầy cô giao bằng bản giấy.');
      const v = [c.id, u.id, b.bai, ten, JSON.stringify(viec), b.loai || '', items, luot, mo, han, nhap ? 'nhap' : 'giao', now]; let id = Number(b.id) | 0;
      if (id) {
        const cu = await baiCua(ctx.env, u, id); if (cu.status !== 'nhap' || cu.class_id !== c.id) return loi(409, 'da-giao', 'Bài đã giao thì chỉ sửa được hạn.');
        await q(ctx.env, 'UPDATE ev_assignments SET class_id = ?, by_user = ?, lesson = ?, title = ?, acts = ?, kind = ?, items = ?, tries = ?, open_at = ?, due = ?, status = ?, made_at = ? WHERE id = ?', ...v, id).run();
      } else id = (await q(ctx.env, 'INSERT INTO ev_assignments (class_id, by_user, lesson, title, acts, kind, items, tries, open_at, due, status, made_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id', ...v).first()).id;
      await ctx.env.DB.batch([q(ctx.env, 'DELETE FROM ev_targets WHERE assignment_id = ?', id), q(ctx.env, 'INSERT INTO ev_targets (assignment_id, user_id) SELECT ?, value FROM json_each(?)', id, JSON.stringify(em.map((e) => e.id))), nhatKi(ctx.env, u.id, nhap ? 'luu-nhap-bai' : 'giao-bai', { lop: c.id, ghi: b.bai + ', ' + em.length + ' em' })]);
      return json({ ok: true, id, n: em.length });
    },
    /* Giao thêm cho em chưa nhận, ví dụ em vừa nộp phiếu đồng ý. */
    async 'POST /task/add'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), em = (await emTrongLop(ctx.env, { id: a.class_id }, b.em)).filter((e) => e.consent); if (!em.length) return loi(400, 'khong-em', 'Em cần có phiếu đồng ý trước.');
      await ctx.env.DB.batch([q(ctx.env, 'INSERT OR IGNORE INTO ev_targets (assignment_id, user_id) SELECT ?, value FROM json_each(?)', a.id, JSON.stringify(em.map((e) => e.id))), nhatKi(ctx.env, u.id, 'giao-bai', { lop: a.class_id, ghi: a.lesson + ', thêm ' + em.length + ' em' })]);
      return json({ ok: true });
    },
    /* Sửa hạn chung, hoặc gia hạn riêng cho vài em. */
    async 'POST /task/due'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), han = Math.floor(Number(b.han)), now = Date.now();
      if (!(han > now) || han > now + 200 * NGAY) return loi(400, 'sai-han', 'Hạn mới phải sau lúc này.');
      /* Lượt bị đóng vì hết giờ (chưa bấm nộp) được mở lại để em làm tiếp. */
      const moLai = (dk, ...x) => q(ctx.env, 'UPDATE ev_attempts SET end_at = NULL, hoc = NULL, hoc_max = NULL, anh = NULL, anh_max = NULL WHERE assignment_id = ? AND end_at = (SELECT COALESCE(t.due, ?) FROM ev_targets t WHERE t.assignment_id = ev_attempts.assignment_id AND t.user_id = ev_attempts.user_id)' + dk, a.id, a.due, ...x);
      if (b.em === undefined) await ctx.env.DB.batch([...(han > a.due ? [moLai('')] : []), q(ctx.env, "UPDATE ev_assignments SET due = ?, status = CASE WHEN status = 'dong' THEN 'giao' ELSE status END WHERE id = ?", han, a.id), q(ctx.env, 'UPDATE ev_targets SET due = NULL WHERE assignment_id = ? AND due <= ?', a.id, han), nhatKi(ctx.env, u.id, 'sua-han', { lop: a.class_id, ghi: a.lesson })]);
      else {
        if (han <= a.due) return loi(400, 'sai-han', 'Hạn riêng phải sau hạn chung.');
        const em = await emTrongLop(ctx.env, { id: a.class_id }, b.em); await ctx.env.DB.batch([moLai(' AND user_id IN ' + co, JSON.stringify(em.map((e) => e.id))), q(ctx.env, 'UPDATE ev_targets SET due = ? WHERE assignment_id = ? AND user_id IN ' + co, han, a.id, JSON.stringify(em.map((e) => e.id))), nhatKi(ctx.env, u.id, 'gia-han', { lop: a.class_id, ai: em.length === 1 ? em[0].id : null, ghi: a.lesson })]);
      }
      return json({ ok: true });
    },
    async 'POST /task/note'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), nx = String(b.nx || '').trim(); if (nx.length > 600) return loi(400, 'dai', 'Nhận xét dài tối đa 600 kí tự.');
      const r = await q(ctx.env, 'UPDATE ev_targets SET note = ?, note_at = ? WHERE assignment_id = ? AND user_id = ?', nx, nx ? Date.now() : null, a.id, Number(b.em) | 0).run(); if (!r.meta.changes) return loi(404, 'khong-co', 'Em này không được giao bài.');
      await nhatKi(ctx.env, u.id, 'nhan-xet', { lop: a.class_id, ai: Number(b.em) | 0, ghi: a.lesson }).run(); return json({ ok: true });
    },
    async 'POST /task/delete'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id);
      await ctx.env.DB.batch([...xoaBai(ctx.env, 'id = ?', a.id), nhatKi(ctx.env, u.id, 'xoa-bai', { lop: a.class_id, ghi: a.lesson })]); return json({ ok: true });
    },
    async 'POST /task/export'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), a = await baiCua(ctx.env, u, b.id), r = (await bangTrangThai(ctx.env, [a]))[a.id];
      await nhatKi(ctx.env, u.id, 'xuat-ket-qua', { lop: a.class_id, ghi: a.lesson }).run(); return json({ ok: true, bai: gon(a), em: r });
    },
    /* ----- Câu lấy điểm: chỉ người soạn xem và dùng được ----- */
    async 'GET /items'(ctx) {
      const u = await vai(ctx, 'gv'); return json({ ok: true, cau: (await all(ctx.env, 'SELECT * FROM ev_private_items WHERE user_id = ? ORDER BY lesson, id', u.id)).map((x) => ({ id: x.id, bai: x.lesson, tt: x.status, ...doc(x.body, {}) })) });
    },
    async 'POST /item'(ctx) {
      const u = await vai(ctx, 'gv'), b = await than(ctx.request), x = soCau(b), tt = b.xacNhan === true ? 'duyet' : 'nhap', id = Number(b.id) | 0; if (!/^[a-z0-9-]{3,40}$/.test(b.bai || '')) return loi(400, 'thieu-bai', 'Hãy chọn bài học.');
      if (id) { const r = await q(ctx.env, 'UPDATE ev_private_items SET lesson = ?, body = ?, status = ?, at = ? WHERE id = ? AND user_id = ?', b.bai, JSON.stringify(x), tt, Date.now(), id, u.id).run(); return r.meta.changes ? json({ ok: true, id }) : loi(404, 'khong-co', 'Không tìm thấy câu này.'); }
      if ((await one(ctx.env, 'SELECT count(*) AS n FROM ev_private_items WHERE user_id = ?', u.id)).n >= 500) return loi(400, 'qua-nhieu', 'Mỗi thầy cô lưu tối đa 500 câu.');
      return json({ ok: true, id: (await q(ctx.env, 'INSERT INTO ev_private_items (user_id, lesson, body, status, at) VALUES (?,?,?,?,?) RETURNING id', u.id, b.bai, JSON.stringify(x), tt, Date.now()).first()).id });
    },
    async 'POST /item/delete'(ctx) { const u = await vai(ctx, 'gv'), b = await than(ctx.request); await q(ctx.env, 'DELETE FROM ev_private_items WHERE id = ? AND user_id = ?', Number(b.id) | 0, u.id).run(); return json({ ok: true }); },

    /* ===== HỌC SINH ===== */
    async 'GET /my-tasks'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), now = Date.now();
      const ds = await all(ctx.env, "SELECT a.*, t.due AS rieng, t.acts AS lam, t.note, t.note_at FROM ev_assignments a JOIN ev_targets t ON t.assignment_id = a.id WHERE t.user_id = ? AND a.status <> 'nhap' AND a.open_at <= ? ORDER BY COALESCE(t.due, a.due) DESC LIMIT 60", u.id, now); await dongHetHan(ctx.env, ds.map((a) => a.id));
      const P = await all(ctx.env, 'SELECT * FROM ev_attempts WHERE user_id = ? AND assignment_id IN ' + co, u.id, JSON.stringify(ds.map((a) => a.id)));
      return json({ ok: true, luc: now, bai: ds.map((a) => { const luot = P.filter((p) => p.assignment_id === a.id), lam = doc(a.lam, {}), han = a.rieng || a.due, nop = luot.filter((l) => l.end_at).length, mo = luot.some((l) => !l.end_at);
        const lamDuoc = !!a.kind && (a.kind === 'ld' ? now <= han && (mo || nop < a.tries) : mo || (nop < a.tries && (now <= han || !nop)));
        return { ...gon(a), maLop: undefined, han, giaHan: !!a.rieng, ...trangThai({ viec: doc(a.acts, []), lam, cau: !!a.kind, luot, han, now }), lam, diem: tomTat(luot), nop, lamDuoc, dangDo: mo, nx: a.note, nxLuc: a.note_at }; }) });
    },
    async 'POST /my-tasks/done'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), v = String(b.viec || ''); if (doc(a.acts, []).indexOf(v) < 0) return loi(400, 'sai-dang', 'Bài này không có việc đó.');
      await q(ctx.env, b.bo ? "UPDATE ev_targets SET acts = json_remove(acts, '$." + v + "') WHERE assignment_id = ?2 AND user_id = ?3 AND ?1 > 0" : "UPDATE ev_targets SET acts = json_set(acts, '$." + v + "', COALESCE(json_extract(acts, '$." + v + "'), ?1)) WHERE assignment_id = ?2 AND user_id = ?3", Date.now(), a.id, u.id).run();      // v đã nằm trong danh sách cố định VIEC
      return json({ ok: true });
    },
    async 'POST /my-tasks/start'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), now = Date.now(); if (!a.kind) return loi(400, 'khong-cau', 'Bài này không có câu hỏi.');
      let P = await luotCua(ctx.env, a, u), p = P.find((x) => !x.end_at); const nop = P.filter((x) => x.end_at).length;
      if (a.kind === 'ld' && now > a.han) return loi(409, 'het-han', 'Bài đã hết hạn. Em xin thầy cô gia hạn nhé.');
      if (!p) {
        if (nop >= a.tries) return loi(409, 'het-luot', 'Em đã dùng hết số lượt.'); if (nop && now > a.han) return loi(409, 'het-han', 'Bài đã hết hạn.');
        await q(ctx.env, 'INSERT OR IGNORE INTO ev_attempts (assignment_id, user_id, n, start_at) VALUES (?,?,?,?)', a.id, u.id, nop + 1, now).run(); P = await luotCua(ctx.env, a, u); p = P.find((x) => !x.end_at); if (!p) return loi(409, 'thu-lai', 'Em mở lại bài nhé.');
      }
      return json({ ok: true, luc: now, luot: p.id, n: p.n, toiDa: a.tries, loai: a.kind, ten: a.title, bai: a.lesson, han: a.han, ...(await viecLuot(ctx.env, a, p)) });
    },
    /* Trả lời một câu. Gửi lại cùng câu (mất mạng) thì nhận đúng kết quả cũ, không tính hai lần. */
    async 'POST /my-tasks/answer'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), p = await luotMo(ctx.env, a, u, b.luot), i = Number(b.i), v = a.kind === 'lt' && Number(b.vong) === 2 ? 2 : 1, c = Number.isInteger(i) && a.cau[i], now = Date.now();
      const k = Number(b.chon); if (!c || !Number.isInteger(k) || k < 0 || k >= c.chon.length) return loi(400, 'sai-dang', 'Câu trả lời không đúng dạng.');
      if (p.end_at) return loi(409, 'da-nop', 'Lượt này đã nộp.'); if (a.kind === 'ld' && now > a.han + DU_GIAY) return loi(409, 'het-han', 'Đã hết giờ. Máy chủ tính những câu em gửi trước hạn.');
      if (v === 2) { const t = await one(ctx.env, 'SELECT ok FROM ev_answers WHERE attempt_id = ? AND i = ? AND vong = 1', p.id, i); if (!t || t.ok) return loi(409, 'sai-buoc', 'Câu này không cần hỏi lại.'); }
      const pick = (await thuTu(ctx.env, p.id, i, v, c.chon.length))[k], ok = pick === c.dung ? 1 : 0, lang = a.kind === 'lt' ? (v === 1 ? 'en' : 'vi') : c.mon === 'anh' ? 'en' : 'vi';
      await q(ctx.env, 'INSERT INTO ev_answers (attempt_id, i, vong, user_id, item, lang, pick, ok, at) SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9 WHERE EXISTS (SELECT 1 FROM ev_attempts WHERE id = ?1 AND end_at IS NULL) ON CONFLICT(attempt_id, i, vong) DO ' + (a.kind === 'ld' ? 'UPDATE SET pick = excluded.pick, ok = excluded.ok, at = excluded.at' : 'NOTHING'), p.id, i, v, u.id, String(c.id), lang, pick, ok, now).run();
      if (a.kind === 'ld') return json({ ok: true });      // bài lấy điểm: không báo đúng sai
      const t = await one(ctx.env, 'SELECT ok FROM ev_answers WHERE attempt_id = ? AND i = ? AND vong = ?', p.id, i, v);
      return json({ ok: true, dung: !!(t && t.ok), vong: v, tiep: await viecLuot(ctx.env, a, p) });
    },
    async 'POST /my-tasks/submit'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), b = await than(ctx.request), a = await baiEm(ctx.env, u, b.id), p = await luotMo(ctx.env, a, u, b.luot), now = Date.now(), tre = a.kind === 'ld' && now > a.han + DU_GIAY;
      if (!p.end_at) {
        if (a.kind === 'ld' && !tre && b.chon && typeof b.chon === 'object') {      // gửi kèm mọi câu, phòng khi có câu chưa tới nơi
          const r = []; for (const [s, k] of Object.entries(b.chon).slice(0, 20)) { const i = Number(s), c = a.cau[i]; if (c && Number.isInteger(k) && k >= 0 && k < c.chon.length) { const pick = (await thuTu(ctx.env, p.id, i, 1, c.chon.length))[k]; r.push([i, String(c.id), c.mon === 'anh' ? 'en' : 'vi', pick, pick === c.dung ? 1 : 0]); } }
          await q(ctx.env, "INSERT INTO ev_answers (attempt_id, i, vong, user_id, item, lang, pick, ok, at) SELECT ?1, json_extract(value,'$[0]'), 1, ?2, json_extract(value,'$[1]'), json_extract(value,'$[2]'), json_extract(value,'$[3]'), json_extract(value,'$[4]'), ?3 FROM json_each(?4) WHERE EXISTS (SELECT 1 FROM ev_attempts WHERE id = ?1 AND end_at IS NULL) ON CONFLICT(attempt_id, i, vong) DO UPDATE SET pick = excluded.pick, ok = excluded.ok, at = excluded.at", p.id, u.id, now, JSON.stringify(r)).run();
        }
        await dongLuot(ctx.env, a, p, tre ? a.han : now);
      }
      return json({ ok: true, tre });
    },
    /* Kết quả của chính em. Đáp án chỉ có khi được phép xem. */
    async 'GET /my-tasks/result'(ctx) {
      const u = await hocSinhDuDieuKien(ctx), a = await baiEm(ctx.env, u, ctx.url.searchParams.get('id')), now = Date.now(); await dongHetHan(ctx.env, [a.id]);
      const P = (await luotCua(ctx.env, a, u)).filter((p) => p.end_at), cuoi = P[P.length - 1]; if (!cuoi) return loi(404, 'chua-nop', 'Em chưa nộp bài này.');
      const tl = await all(ctx.env, 'SELECT i, vong, pick, ok FROM ev_answers WHERE attempt_id = ?', cuoi.id);
      let xem = P.length >= a.tries || now > a.han;
      if (a.kind === 'ld') { const m = await one(ctx.env, 'SELECT max(COALESCE(t.due, a.due)) AS m FROM ev_targets t JOIN ev_assignments a ON a.id = t.assignment_id WHERE a.id = ?', a.id); xem = now > m.m + DU_GIAY; }      // đợi cả bạn được gia hạn
      return json({ ok: true, loai: a.kind, bai: a.lesson, ten: a.title, diem: tomTat(P), lan: { hoc: cuoi.hoc, hocMax: cuoi.hoc_max, anh: cuoi.anh, anhMax: cuoi.anh_max }, conLuot: Math.max(0, a.tries - P.length), nx: a.note, xemDapAn: xem,
        cau: a.cau.map((c, i) => { const t = tl.filter((x) => x.i === i), g = { y: c.y || null, vi: c.vi, en: c.en }; if (a.kind === 'lt') g.kq = t.some((x) => x.vong === 1 && x.ok) ? 'dung' : t.some((x) => x.vong === 2 && x.ok) ? 'dung-viet' : 'on-lai'; if (xem) { g.kq = g.kq || (t.some((x) => x.ok) ? 'dung' : 'on-lai'); g.dapAn = c.chon[c.dung]; g.vi2 = c.vi2; } return g; }) });
    }
  };
  function xoaBai(env, dk, ...a) { const ds = '(SELECT id FROM ev_assignments WHERE ' + dk + ')'; return [q(env, 'DELETE FROM ev_answers WHERE attempt_id IN (SELECT id FROM ev_attempts WHERE assignment_id IN ' + ds + ')', ...a), q(env, 'DELETE FROM ev_attempts WHERE assignment_id IN ' + ds, ...a), q(env, 'DELETE FROM ev_targets WHERE assignment_id IN ' + ds, ...a), q(env, 'DELETE FROM ev_assignments WHERE ' + dk, ...a)]; }
}
/* Xoá mọi bài giao của một lớp; dùng khi xoá lớp. */
export const xoaBaiLop = (q, env, lop) => [q(env, 'DELETE FROM ev_answers WHERE attempt_id IN (SELECT p.id FROM ev_attempts p JOIN ev_assignments a ON a.id = p.assignment_id WHERE a.class_id = ?)', lop), q(env, 'DELETE FROM ev_attempts WHERE assignment_id IN (SELECT id FROM ev_assignments WHERE class_id = ?)', lop), q(env, 'DELETE FROM ev_targets WHERE assignment_id IN (SELECT id FROM ev_assignments WHERE class_id = ?)', lop), q(env, 'DELETE FROM ev_assignments WHERE class_id = ?', lop)];
