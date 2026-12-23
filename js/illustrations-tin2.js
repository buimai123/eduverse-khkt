/* ==========================================================================
   HÌNH VẼ — TIN HỌC 9, BÀI 12a – 17 (vẽ SVG riêng cho dự án, không phải ảnh sách)
     if12a1  Hình 12a.1  hàm IF chọn một trong hai kết quả
     fam13a1 Hình 13a.1  bảng tổng hợp thu – chi và số dư
     bar13a2 Hình 13a.2  biểu đồ cột chi tiêu theo khoản
     ps14a   Hình 14.1   các bước giải quyết vấn đề
     ipo15a  Hình 15.1   đầu vào – xử lí – đầu ra
     flow14b Hình 14.2   sơ đồ khối máy tưới cây
     flow15b Hình 15.2   sơ đồ khối tính tiền in
     job17a  Hình 17.1   các nhóm nghề liên quan tin học
   ========================================================================== */
(function () {
  'use strict';
  const T = window.TEXTBOOK = window.TEXTBOOK || {};
  T.art = T.art || {};
  const C = { pen: '#1f46d0', penL: '#dbe4ff', teal: '#0aa39a', tealL: '#d6f4ef', red: '#e0393e', redL: '#ffe3e4', sun: '#ffe24a', sunL: '#fff6bf', violet: '#6c4be8', violetL: '#e9e3ff', green: '#2fbf7a', greenL: '#dcf5e4', ink: '#14224a', grey: '#9aa8c7', greyL: '#e8edf9' };
  const svg = (vb, label, inner) => '<svg class="art" viewBox="' + vb + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  const rect = (x, y, w, h, fill, o) => { o = o || {}; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 6 : o.r) + '" fill="' + fill + '" stroke="' + (o.s || C.ink) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '"/>'; };
  const t = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'start') + '" style="font-size:' + (o.s || 12) + 'px" font-weight="' + (o.b ? 700 : 400) + '" fill="' + (o.c || C.ink) + '"' + (o.i ? ' class="en"' : '') + '>' + s + '</text>'; };
  const bil = (x, y, vi, en, o) => { o = o || {}; const s = o.s || 12; return t(x, y, vi, { a: o.a, s: s, b: 1, c: o.c }) + t(x, y + s + 2, en, { a: o.a, s: s - 1.5, i: 1, c: o.c }); };
  const line = (x1, y1, x2, y2, c, w) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || C.ink) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"/>';
  const arrow = (x1, y1, x2, y2, c) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 8, p = (d) => (x2 - h * Math.cos(a + d)).toFixed(1) + ',' + (y2 - h * Math.sin(a + d)).toFixed(1);
    return line(x1, y1, x2, y2, c, 2) + '<polygon points="' + x2 + ',' + y2 + ' ' + p(0.45) + ' ' + p(-0.45) + '" fill="' + (c || C.ink) + '"/>';
  };
  const dia = (cx, cy, w, h, fill) => '<polygon points="' + cx + ',' + (cy - h / 2) + ' ' + (cx + w / 2) + ',' + cy + ' ' + cx + ',' + (cy + h / 2) + ' ' + (cx - w / 2) + ',' + cy + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="2"/>';
  const oval = (cx, cy, w, h, fill) => '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="2"/>';

  const if12a1 = () => svg('0 0 460 210', 'Hàm IF kiểm tra điều kiện C2>B2 rồi trả về Vượt mức hoặc Trong mức',
    oval(70, 105, 100, 40, C.penL) + bil(70, 100, 'Dữ liệu', 'Data', { a: 'middle', s: 11 }) +
    arrow(120, 105, 170, 105) + dia(240, 105, 130, 80, C.sunL) + t(240, 102, 'C2 > B2 ?', { a: 'middle', s: 13, b: 1 }) + t(240, 118, 'logical_test', { a: 'middle', s: 9, i: 1 }) +
    arrow(240, 65, 240, 40, C.green) + arrow(240, 145, 240, 172, C.red) +
    t(252, 56, 'Đúng / TRUE', { s: 10, b: 1, c: C.green }) + t(252, 160, 'Sai / FALSE', { s: 10, b: 1, c: C.red }) +
    line(240, 40, 300, 40, C.green, 2) + arrow(300, 40, 330, 40, C.green) + line(240, 172, 300, 172, C.red, 2) + arrow(300, 172, 330, 172, C.red) +
    rect(330, 20, 120, 40, C.greenL, { r: 8 }) + bil(390, 36, '"Vượt mức"', 'value_if_true', { a: 'middle', s: 12 }) +
    rect(330, 152, 120, 40, C.redL, { r: 8 }) + bil(390, 168, '"Trong mức"', 'value_if_false', { a: 'middle', s: 12 }));

  const famRows = [['Lương', 'Thu', '12,000'], ['Học bổng', 'Thu', '1,500'], ['Ăn uống', 'Chi', '4,200'], ['Học tập', 'Chi', '1,300'], ['Đi lại', 'Chi', '800'], ['Giải trí', 'Chi', '600']];
  const fam13a1 = () => {
    let s = rect(4, 4, 452, 232, '#fff', { r: 4, w: 1.5 }) + t(16, 26, 'Quản lí tài chính gia đình – Tháng 10 (nghìn đồng)', { s: 12, b: 1 });
    ['Khoản mục', 'Loại', 'Số tiền'].forEach((h, i) => { s += rect(16 + i * 80, 36, 80, 22, C.penL, { r: 0, w: 0.8, s: C.grey }) + t(56 + i * 80, 51, h, { a: 'middle', s: 10, b: 1 }); });
    famRows.forEach((r, ri) => r.forEach((c, i) => { s += rect(16 + i * 80, 58 + ri * 22, 80, 22, '#fff', { r: 0, w: 0.6, s: C.grey }) + t(56 + i * 80, 73 + ri * 22, c, { a: 'middle', s: 10, c: r[1] === 'Thu' ? C.green : C.ink }); }));
    const x = 280;
    s += t(x + 80, 30, 'Tổng hợp', { a: 'middle', s: 11, b: 1 });
    [['Tổng thu', '=SUMIF(B:B,"Thu",C:C)', '13,500'], ['Tổng chi', '=SUMIF(B:B,"Chi",C:C)', '6,900'], ['Số dư', '=Thu − Chi', '6,600'], ['Nhận xét', '=IF(Số dư>=0, …)', 'Còn dư']].forEach((r, i) => {
      s += rect(x, 40 + i * 44, 80, 40, C.sunL, { r: 0, w: 0.8, s: C.grey }) + t(x + 40, 64 + i * 44, r[0], { a: 'middle', s: 10, b: 1 }) +
        rect(x + 80, 40 + i * 44, 160 - 44, 40, '#fff', { r: 0, w: 0.8, s: C.grey }) + t(x + 80 + 58, 56 + i * 44, r[1], { a: 'middle', s: 7.5, c: C.violet }) + t(x + 80 + 58, 72 + i * 44, r[2], { a: 'middle', s: 11, b: 1, c: i === 3 ? C.green : C.ink });
    });
    return svg('0 0 460 240', 'Bảng tổng hợp thu chi gia đình', s);
  };

  const bar13a2 = () => {
    const d = [['Ăn uống', 4200], ['Học tập', 1300], ['Đi lại', 800], ['Giải trí', 600]], max = 4500, H = 140, x0 = 60;
    let s = line(x0, 20, x0, 20 + H, C.ink, 2) + line(x0, 20 + H, 440, 20 + H, C.ink, 2);
    [0, 1500, 3000, 4500].forEach((v) => { const y = 20 + H - (v / max) * H; s += line(x0 - 4, y, x0, y, C.ink, 1.5) + t(x0 - 8, y + 3, v, { a: 'end', s: 9 }) + (v ? line(x0, y, 440, y, C.greyL, 1) : ''); });
    d.forEach((r, i) => { const h = (r[1] / max) * H, x = x0 + 24 + i * 88; s += rect(x, 20 + H - h, 52, h, [C.pen, C.teal, C.violet, C.red][i], { r: 3, w: 1.5 }) + t(x + 26, 20 + H - h - 5, r[1], { a: 'middle', s: 10, b: 1 }) + t(x + 26, 20 + H + 16, r[0], { a: 'middle', s: 10 }); });
    return svg('0 0 460 200', 'Biểu đồ cột chi tiêu theo từng khoản', s + t(230, 196, 'Chi tiêu theo khoản (nghìn đồng) / Spending by item', { a: 'middle', s: 9.5, i: 1 }));
  };

  const io = (x, y, w, h, fill) => '<polygon points="' + (x + 10) + ',' + y + ' ' + (x + w) + ',' + y + ' ' + (x + w - 10) + ',' + (y + h) + ' ' + x + ',' + (y + h) + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="2"/>';
  const ps14a = () => {
    const st = [['Tìm hiểu', 'vấn đề', 'Understand', C.penL], ['Phân tích', 'vấn đề', 'Analyse', C.tealL], ['Lựa chọn', 'giải pháp', 'Choose', C.sunL], ['Thực hiện', 'giải pháp', 'Carry out', C.greenL], ['Đánh giá', 'kết quả', 'Evaluate', C.violetL]];
    let s = '';
    st.forEach((r, i) => { const x = 6 + i * 91; s += rect(x, 20, 80, 96, r[3], { r: 10 }) + t(x + 40, 42, String(i + 1), { a: 'middle', s: 18, b: 1 }) + t(x + 40, 62, r[0], { a: 'middle', s: 16, b: 1 }) + t(x + 40, 80, r[1], { a: 'middle', s: 16, b: 1 }) + t(x + 40, 100, r[2], { a: 'middle', s: 14, i: 1 }); if (i < 4) s += arrow(x + 80, 68, x + 91, 68); });
    s += line(410, 116, 410, 136, C.red) + line(410, 136, 137, 136, C.red) + arrow(137, 136, 137, 118, C.red) + bil(274, 156, 'Chưa tốt thì quay lại và sửa', 'Not good yet: go back and improve', { a: 'middle', s: 17, c: C.red });
    return svg('0 0 460 180', 'Năm bước giải quyết vấn đề', s);
  };

  const flow14b = () => svg('0 0 460 380', 'Sơ đồ khối máy tưới cây: đo độ ẩm, nếu dưới 40 phần trăm thì bơm 1 phút, chờ 1 giờ rồi lặp lại đến khi tắt máy',
    oval(170, 20, 110, 30, C.greyL) + t(170, 25, 'Bắt đầu', { a: 'middle', s: 17, b: 1 }) + arrow(170, 35, 170, 56) +
    io(90, 56, 160, 36, C.penL) + t(170, 79, 'Đo độ ẩm đất', { a: 'middle', s: 17, b: 1 }) + arrow(170, 92, 170, 112) +
    dia(170, 145, 196, 68, C.sunL) + t(170, 150, 'Độ ẩm < 40% ?', { a: 'middle', s: 17, b: 1 }) +
    arrow(268, 145, 306, 145, C.green) + t(286, 132, 'Đúng', { a: 'middle', s: 15, b: 1, c: '#14794b' }) + rect(306, 122, 146, 46, C.greenL, { r: 4 }) + t(379, 141, 'Bơm 1 phút', { a: 'middle', s: 17, b: 1 }) + t(379, 160, 'rồi tắt', { a: 'middle', s: 17, b: 1 }) +
    line(379, 168, 379, 219) + arrow(379, 219, 242, 219) + arrow(170, 178, 170, 202, C.red) + t(180, 194, 'Sai', { s: 15, b: 1, c: C.red }) +
    rect(98, 202, 144, 34, C.tealL, { r: 4 }) + t(170, 224, 'Chờ 1 giờ', { a: 'middle', s: 17, b: 1 }) + arrow(170, 236, 170, 256) +
    dia(170, 288, 236, 68, C.sunL) + t(170, 293, 'Có người tắt máy ?', { a: 'middle', s: 17, b: 1 }) +
    line(52, 288, 24, 288, C.red) + line(24, 288, 24, 74, C.red) + arrow(24, 74, 94, 74, C.red) + t(38, 278, 'Sai', { a: 'middle', s: 15, b: 1, c: C.red }) +
    arrow(170, 320, 170, 344, C.green) + t(180, 337, 'Đúng', { s: 15, b: 1, c: '#14794b' }) + oval(170, 360, 110, 30, C.greyL) + t(170, 365, 'Kết thúc', { a: 'middle', s: 17, b: 1 }));

  const ipo15a = () => svg('0 0 460 150', 'Bài toán tính tiền in: đầu vào là số trang, đầu ra là số tiền',
    rect(8, 25, 124, 90, C.penL, { r: 10 }) + bil(70, 56, 'Đầu vào', 'Input', { a: 'middle', s: 18 }) + t(70, 102, 'số trang: 60', { a: 'middle', s: 15, b: 1 }) +
    arrow(132, 70, 166, 70) + rect(166, 15, 128, 110, C.sunL, { r: 10 }) + bil(230, 56, 'Tính tiền in', 'Find the price', { a: 'middle', s: 17 }) + t(230, 106, 'máy tính làm', { a: 'middle', s: 16 }) +
    arrow(294, 70, 328, 70) + rect(328, 25, 124, 90, C.greenL, { r: 10 }) + bil(390, 56, 'Đầu ra', 'Output', { a: 'middle', s: 18 }) + t(390, 102, 'số tiền: 29 000 đ', { a: 'middle', s: 14, b: 1 }));

  const flow15b = () => svg('0 0 460 440', 'Sơ đồ khối tính tiền in: nhập số trang, hỏi lại nếu không nằm trong 1 đến 200, tính theo hai mức giá, xuất số tiền',
    oval(230, 20, 110, 30, C.greyL) + t(230, 25, 'Bắt đầu', { a: 'middle', s: 17, b: 1 }) + arrow(230, 35, 230, 56) +
    io(140, 56, 180, 36, C.penL) + t(230, 79, 'Nhập so_trang', { a: 'middle', s: 17, b: 1 }) + arrow(230, 92, 230, 112) +
    dia(230, 144, 260, 68, C.sunL) + t(230, 149, '1 ≤ so_trang ≤ 200 ?', { a: 'middle', s: 17, b: 1 }) +
    line(100, 144, 60, 144, C.red) + line(60, 144, 60, 74, C.red) + arrow(60, 74, 143, 74, C.red) + t(82, 134, 'Sai', { a: 'middle', s: 15, b: 1, c: C.red }) +
    arrow(230, 176, 230, 202, C.green) + t(240, 194, 'Đúng', { s: 15, b: 1, c: '#14794b' }) + dia(230, 232, 220, 62, C.sunL) + t(230, 237, 'so_trang > 50 ?', { a: 'middle', s: 17, b: 1 }) +
    line(120, 232, 110, 232, C.red) + arrow(110, 232, 110, 282, C.red) + t(98, 262, 'Sai', { a: 'end', s: 15, b: 1, c: C.red }) + line(340, 232, 350, 232, C.green) + arrow(350, 232, 350, 282, C.green) + t(362, 262, 'Đúng', { s: 15, b: 1, c: '#14794b' }) +
    rect(8, 282, 204, 48, C.tealL, { r: 4 }) + t(110, 301, 'so_tien ←', { a: 'middle', s: 17, b: 1 }) + t(110, 322, 'so_trang × 500', { a: 'middle', s: 17, b: 1 }) +
    rect(232, 282, 222, 48, C.greenL, { r: 4 }) + t(343, 301, 'so_tien ← 50 × 500', { a: 'middle', s: 17, b: 1 }) + t(343, 322, '+ (so_trang − 50) × 400', { a: 'middle', s: 16, b: 1 }) +
    line(110, 330, 110, 346) + line(343, 330, 343, 346) + line(110, 346, 343, 346) + arrow(230, 346, 230, 362) +
    io(140, 362, 180, 32, C.penL) + t(230, 383, 'Xuất so_tien', { a: 'middle', s: 17, b: 1 }) + arrow(230, 394, 230, 408) + oval(230, 422, 110, 28, C.greyL) + t(230, 427, 'Kết thúc', { a: 'middle', s: 17, b: 1 }));

  const job17a = () => {
    const J = [[['Phân tích và', 'phát triển', 'phần mềm'], 'Software', C.penL, 6], [['Cơ sở dữ liệu', 'và mạng', 'máy tính'], 'Data, networks', C.tealL, 158], [['Đồ hoạ và', 'truyền thông', 'đa phương tiện'], 'Multimedia', C.sunL, 310]];
    let s = rect(100, 4, 260, 48, C.ink, { r: 22 }) + t(230, 25, 'Nghề nghiệp trong tin học', { a: 'middle', s: 17, b: 1, c: '#fff' }) + t(230, 43, 'Jobs in computing', { a: 'middle', s: 14, i: 1, c: '#fff' });
    s += line(190, 52, 152, 78, C.grey) + line(270, 52, 382, 78, C.grey) + rect(52, 78, 204, 50, C.violetL, { r: 8 }) + bil(154, 99, 'Khoa học máy tính', 'Computer Science', { a: 'middle', s: 17 }) + rect(304, 78, 152, 50, C.redL, { r: 8 }) + bil(380, 99, 'Tin học ứng dụng', 'Applied Informatics', { a: 'middle', s: 16 });
    [[110, 79], [200, 232], [382, 382]].forEach((q) => { s += line(q[0], 128, q[1], 154, C.grey); });
    J.forEach((j) => { s += rect(j[3], 154, 146, 98, j[2], { r: 10 }); j[0].forEach((x, i) => { s += t(j[3] + 73, 176 + i * 20, x, { a: 'middle', s: 16, b: 1 }); }); s += t(j[3] + 73, 240, j[1], { a: 'middle', s: 14, i: 1 }); });
    return svg('0 0 460 258', 'Ba nhóm nghề và hai hướng trong tin học', s);
  };

  Object.assign(T.art, { if12a1, fam13a1, bar13a2, ps14a, flow14b, ipo15a, flow15b, job17a });
})();
