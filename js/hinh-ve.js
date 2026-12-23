/* ==========================================================================
   BỘ HÌNH EDUVERSE: cá heo diễn từng tình huống, dụng cụ cho từng môn
   --------------------------------------------------------------------------
   Hình vẽ riêng cho dự án bằng SVG (AI hỗ trợ vẽ, bản nháp để nhóm học sinh
   sửa tiếp), không lấy từ app hay kho hình nào. Đổi màu cá heo: sửa bảng M.
   HinhVe.canh('xin-phep') trả về một cảnh; HinhVe.mon('dien') trả về dụng cụ.
   ========================================================================== */
(function () {
  'use strict';
  const M = { da: '#38a6ec', dam: '#1c83cc', bung: '#eaf8ff', ma: '#ff9fa8', mat: '#14283c', do: '#f0433a', dod: '#c92c27', vang: '#ffc62e', vangd: '#ee9f0d', la: '#2fbf83', lad: '#1c9463', tim: '#8d6be8', timd: '#6a48c6', cam: '#ff8a3c', giay: '#ffffff', xam: '#c9dbe8' };
  const p = (d, f, x) => '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>';
  const l = (d, c, w, x) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>';
  const c = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>';
  const e = (x, y, a, b, f, r) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (r ? ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"' : '') + '/>';
  const r = (x, y, w, h, q, f, g) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + q + '" fill="' + f + '"' + (g ? ' transform="rotate(' + g + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')"' : '') + '/>';
  const g = (t, s) => '<g transform="' + t + '">' + s + '</g>';
  const sao = (x, y, k, f) => g('translate(' + x + ' ' + y + ') scale(' + k + ')', p('M0-10 3-3.500 10-3 4.500 1.700 6.300 9 0 5-6.300 9-4.500 1.700-10-3-3-3.500z', f, ' stroke="' + f + '" stroke-width="3" stroke-linejoin="round"'));
  const tim = (x, y, k, f) => g('translate(' + x + ' ' + y + ') scale(' + k + ')', p('M0 9C-14-1-10-11-4.500-11-1.500-11 0-8.500 0-7 0-8.500 1.500-11 4.500-11 10-11 14-1 0 9z', f) + e(-4.500, -6, 2.200, 1.500, '#fff', -35));
  const lap = (x, y, k) => l('M' + x + ' ' + (y - 5 * k) + 'v' + 10 * k + 'M' + (x - 5 * k) + ' ' + y + 'h' + 10 * k, M.vang, 3 * k);

  /* ---------- Cá heo ----------
     mat: mo | cuoi | nham | len | buon ; mieng: cuoi | ha | o | ngam | meu
     ta, ph: góc xoay hai vây (0 = buông xuống) ; ao: em (khăn quàng) | thay (kính) */
  function eye(k, x, y, s) {
    if (k === 'cuoi') return l('M' + (x - 5.500 * s) + ' ' + (y + 2) + 'q' + 5.500 * s + '-' + 8 * s + ' ' + 11 * s + ' 0', M.mat, 3.200);
    if (k === 'nham') return l('M' + (x - 5.500 * s) + ' ' + (y - 1) + 'q' + 5.500 * s + ' ' + 6 * s + ' ' + 11 * s + ' 0', M.mat, 3.200);
    const dy = k === 'len' ? -2.200 : 0;
    return e(x, y, 6 * s, 7.500 * s, M.mat) + c(x + 1.900 * s, y - 2.800 * s + dy, 2.600 * s, '#fff') + c(x - 2 * s, y + 3 * s, 1.300 * s, '#bfe4fb') + (k === 'buon' ? l('M' + (x - 6 * s) + ' ' + (y - 10) + 'l' + 9 * s + '-3', M.dam, 2.600) : '');
  }
  function heo(o) {
    o = Object.assign({ mat: 'mo', mieng: 'cuoi', ta: 18, ph: -20, ao: 'em' }, o);
    const vay = (x, y, a, f) => g('translate(' + x + ' ' + y + ') rotate(' + a + ')', p('M-6.500-2C-9 9-7 22 1 29 8 23 9 9 6.500-2 3-7-3.500-7-6.500-2z', f));
    const mieng = { cuoi: l('M70 60c8 5 20 4 27-3', M.dam, 2.600), ngam: l('M74 60q9 2 18-1', M.dam, 2.800), meu: l('M74 63q9-6 18-2', M.dam, 2.800), o: e(87, 60, 4.500, 5, '#8d2f3c'),
      ha: p('M70 58c9 3 19 2 27-2 0 10-6 17-14 17-7 0-12-6-13-15z', '#8d2f3c') + p('M75 68c4-4 11-4 15-1-2 4-5 6-8 6-3 0-5-2-7-5z', '#ff8f98') }[o.mieng];
    const THAN = 'M57 9C81 9 92 25 92 42 92 58 90 66 86 78 81 95 66 108 47 111 36 113 29 107 33 101 37 95 32 86 28 76 24 64 22 54 23 42 24 23 38 9 57 9z', DUOI = 'M36 101C24 97 13 101 8 110c9-1 15 1 19 6 2 4 7 5 10 1 2-6 5-10 9-11z', LUNG = 'M31 58C20 54 11 57 5 66c11 0 16 6 20 16z', MOM = 'M62 52C72 45 90 45 100 50c7 3 6 11-1 13-11 5-25 6-34 1-6-4-7-9-3-12z';
    const gio = o.ta > 90, tayGio = (f) => g('translate(30 62) rotate(' + o.ta + ') scale(1.250)', p('M-6.500-2C-9 9-7 22 1 29 8 23 9 9 6.500-2 3-7-3.500-7-6.500-2z', f));
    return '<g>' +
      '<g stroke="#fff" stroke-width="8" stroke-linejoin="round">' + [DUOI, LUNG, THAN, MOM].map((d) => p(d, '#fff')).join('') + vay(77, 80, o.ph, '#fff') + (gio ? tayGio('#fff') : '') + '</g>' +
      /* đuôi, vây lưng */
      p('M36 101C24 97 13 101 8 110c9-1 15 1 19 6 2 4 7 5 10 1 2-6 5-10 9-11z', M.dam) + p('M31 58C20 54 11 57 5 66c11 0 16 6 20 16z', M.dam) +
      vay(77, 80, o.ph, M.dam) + (gio ? tayGio('#5bbaf3') : '') +
      /* thân và đầu */
      p('M57 9C81 9 92 25 92 42 92 58 90 66 86 78 81 95 66 108 47 111 36 113 29 107 33 101 37 95 32 86 28 76 24 64 22 54 23 42 24 23 38 9 57 9z', M.da) +
      p('M82 62C88 74 80 92 64 101 54 106 45 107 39 106 48 99 54 88 57 76 60 66 70 58 82 62z', M.bung) +
      e(46, 21, 11, 5, '#7fcbf8', -28) +
      /* mõm */
      p('M62 52C72 45 90 45 100 50c7 3 6 11-1 13-11 5-25 6-34 1-6-4-7-9-3-12z', '#5bbaf3') + p('M65 60c10 5 25 4 35-1-1 8-9 13-18 13-9 0-15-5-17-12z', M.bung) + mieng +
      (o.nhiet ? r(90, 55, 25, 5, 2.500, '#fff', -18) + r(90, 56, 12, 3, 1.500, M.do, -18) : '') +
      eye(o.mat, 58, 40, 1) + eye(o.mat, 82, 38, .86) + e(50, 53, 6, 3.800, o.nhiet ? '#ff7a85' : M.ma) + e(93, 47, 3.200, 2.400, M.ma) +
      (o.ao === 'thay' ? '<g fill="#ffffff" fill-opacity=".22" stroke="#6b3fa0" stroke-width="3"><circle cx="58" cy="40" r="12"/><circle cx="83.500" cy="38.500" r="9.500"/></g>' + l('M70 38l4-.4M46 38l-15-3', '#6b3fa0', 3) : '') +
      (o.kinhbh ? '<g fill="#d8f6ff" fill-opacity=".55" stroke="#ff8a3c" stroke-width="3.500"><path d="M44 32q0-5 5-5h38q6 0 6 6v11q0 7-6 7h-8q-4 0-6-5-2 5-6 5H51q-7 0-7-7z"/></g>' + l('M44 37l-20-3', M.cam, 4) : '') +
      (o.ao === 'em' ? p('M34 71C48 79 68 80 85 72l-2 8C68 88 48 87 34 79z', M.do) + p('M62 82l-9 17 10-4 4 8 6-20z', M.dod) + e(66, 82, 5, 4.500, '#ff6a60') : '') +
      (o.mom ? vay(70, 92, 196, '#2d98df') : gio ? '' : vay(43, 80, o.ta, '#2d98df')) + '</g>';
  }

  /* ---------- Cảnh cho mục Luyện nói ---------- */
  const book = (y) => g('translate(0 ' + y + ')', p('M22 80l38 8 38-8v28l-38 9-38-9z', '#d9541e') + p('M26 76c12-3 25-1 34 7v29c-9-7-22-9-34-6z', M.giay) + p('M94 76c-12-3-25-1-34 7v29c9-7 22-9 34-6z', '#e8f1f8') + l('M33 84q10-1 19 4M33 92q10-1 19 4M87 84q-10-1-19 4M87 92q-10-1-19 4', '#9ec3dc', 2.600));
  const bong = (x, y, s, f) => g('translate(' + x + ' ' + y + ') scale(' + s + ')', p('M-20-15h40q8 0 8 8v14q0 8-8 8H2l-10 9 1-9h-13q-8 0-8-8V-7q0-8 8-8z', f || '#fff'));
  const nho = (t, o) => g(t, heo(o));
  const mot = (o) => g('translate(3 13) scale(.9)', heo(o));
  const CANH = {
    chao: () => c(108, 18, 11, M.vang) + l('M108 0v3M124 6l-3 3M126 20h-3', M.vangd, 3) + mot({ ao: 'thay', ta: 132, ph: -25, mieng: 'ha', mat: 'cuoi' }),
    'trat-tu': () => mot({ ao: 'thay', mieng: 'ngam', ph: -20, mom: 1 }) + g('translate(108 20)', p('M-13-5h7l8-7v24l-8-7h-7z', M.tim) + l('M8-6l8 12M16-6 8 6', M.do, 3.600)),
    'mo-sach': () => mot({ ao: 'thay', mat: 'nham', ta: 5, ph: -5 }) + book(2),
    nhom: () => nho('translate(120 4) scale(-.66 .66)', { ao: 'em', mieng: 'ha', mat: 'cuoi', ta: -40 }) + nho('translate(-2 34) scale(.72)', { ao: 'em', mieng: 'ha', ph: -70 }) + sao(18, 18, .8, M.vang) + lap(100, 100, 1),
    hoi: () => mot({ ao: 'thay', mat: 'len', mom: 1, ph: -20, mieng: 'cuoi' }) + bong(107, 18, .78, M.vang) + l('M101 11c1-7 13-7 13 0 0 5-6 5-6 8', '#7a4a00', 4) + c(108, 25, 2.500, '#7a4a00'),
    'khen-ngoi': () => l('M10 20l6 5M8 44l7-1M108 62l6 5M30 6l2 7', M.la, 4) + mot({ ao: 'thay', mat: 'cuoi', mieng: 'ha', ta: 140, ph: -30 }) + sao(110, 24, 1.500, M.vangd) + sao(110, 23, 1.150, M.vang),
    'mon-hoc': () => mot({ ao: 'thay', ph: -80, ta: 35, mieng: 'ha' }) + g('translate(104 84)', p('M-6-22h12v14l11 22q2 6-5 6h-24q-7 0-5-6L-6-8z', '#e4f7ff', ' stroke="#8dc4e2" stroke-width="2.500"') + p('M-11 3h22l5 11q1 4-3 4h-26q-4 0-3-4z', M.la) + c(-3, 10, 2.500, '#bff3da') + c(5, 7, 1.800, '#bff3da') + r(-9, -25, 18, 5, 2.500, '#8dc4e2')) + g('translate(20 88)', p('M-14 20V-18L20 20z', M.vang) + p('M-6 12V-2L7 12z', '#fff3c9')),
    ve: () => g('translate(5 -2)', p('M76 34 98 14l22 20v4h-5v24H81V38h-5z', M.cam) + p('M74 36 98 13l24 23', 'none', ' stroke="#d9541e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"') + r(92, 44, 12, 18, 3, '#fff3c9')) + mot({ ao: 'thay', mat: 'cuoi', ta: 132, ph: -10 }),
    'em-chao': () => c(108, 18, 11, M.vang) + l('M108 0v3M124 6l-3 3M126 20h-3', M.vangd, 3) + mot({ mat: 'cuoi', mieng: 'ha', ta: 135 }),
    'xin-phep': () => mot({ ta: 143, ph: -20, mieng: 'o', mat: 'len' }) + l('M14 14l-3-7M26 8l-1-8M4 22l-5-5', M.vangd, 4),
    'hoi-gv': () => mot({ mat: 'len', mieng: 'meu', mom: 1 }) + l('M101 16c1-13 21-12 20 0 0 8-10 8-10 14', M.tim, 6.500) + c(111, 40, 3.800, M.tim),
    'tra-loi': () => mot({ mieng: 'ha', ta: 40, ph: -50 }) + bong(108, 17, .78, M.la) + l('M101 17l5 5 10-11', '#fff', 5),
    'em-nhom': () => nho('translate(121 6) scale(-.66 .66)', { mieng: 'ha', mat: 'cuoi', ph: -120 }) + nho('translate(-2 32) scale(.72)', { mieng: 'ha', mat: 'mo', ph: -130 }) + sao(56, 14, .95, M.vang) + l('M42 6l3 4M71 5l-3 5', M.cam, 3.500),
    tin: () => mot({ mat: 'mo', ta: 0, ph: 0 }) + g('translate(2 2)', r(26, 72, 66, 40, 6, '#2b4a66') + r(31, 77, 56, 30, 3, '#bdeaff') + l('M40 86l7 6-7 6M53 98h12', '#1c83cc', 4) + r(16, 110, 86, 7, 3.500, '#8fb0c8')),
    toan: () => mot({ ta: 25, ph: -95, mieng: 'cuoi' }) + g('translate(98 78) rotate(8)', p('M-15 24V-26L25 24z', M.vang) + p('M-6 15V-3L9 15z', '#fff3c9') + l('M-15-12h4M-15-2h4M-15 8h4', M.vangd, 2.500)) + l('M100 14v14M93 21h14', M.do, 5) + l('M6 20h13', M.tim, 5),
    khtn: () => mot({ kinhbh: 1, mieng: 'ha', ph: -75, ta: 30 }) + g('translate(105 82)', p('M-6-24h12v15l11 23q2 6-5 6h-24q-7 0-5-6L-6-9z', '#eefaff', ' stroke="#8dc4e2" stroke-width="2.500"') + p('M-11 2h22l5 12q1 4-3 4h-26q-4 0-3-4z', M.tim) + c(-3, 9, 2.500, '#e0d3ff') + r(-9, -27, 18, 5, 2.500, '#8dc4e2')) + c(104, 44, 4, '#b79cf5') + c(112, 33, 3, '#d3c1fb') + c(103, 25, 2.200, '#b79cf5'),
    'cam-on': () => mot({ mat: 'nham', ta: -58, ph: 50 }) + tim(64, 93, 1.500, M.do) + tim(104, 22, .8, M.ma) + tim(14, 34, .6, M.ma),
    'suc-khoe': () => mot({ mat: 'buon', mieng: 'ngam', nhiet: 1, ta: 12 }) + g('translate(3 13) scale(.9)', p('M27 24C35 9 71 5 85 23l-3 6C66 17 42 19 27 31z', '#fff') + r(48, 11, 15, 12, 4, '#ffd0d0', -5)) + p('M16 26q-6 9 0 12 6-3 0-12z', '#8ad3fa') + p('M106 26q-5 7 0 10 5-3 0-10z', '#8ad3fa'),
    'ra-choi': () => mot({ mat: 'cuoi', mieng: 'ha', ta: 130, ph: -60 }) + g('translate(99 96)', c(0, 0, 17, '#fff') + '<circle r="17" fill="none" stroke="#33506a" stroke-width="2.500"/>' + p('M0-7 7-2 4 6h-8L-7-2z', '#33506a') + l('M0-7v-9M7-2l9-3M4 6l5 8M-4 6l-5 8M-7-2l-9-3', '#33506a', 2.500)) + l('M72 112h8M66 104h7', M.xam, 3),
    'chuc-mung': () => l('M8 26l7 5M6 52l8-2M108 60l7 5M28 4l3 8', M.la, 4) + mot({ mat: 'cuoi', mieng: 'ha', ta: 145, ph: -40 }) + sao(110, 24, 1.500, M.vangd) + sao(110, 23, 1.150, M.vang),
    'co-gang': () => mot({ mat: 'mo', mieng: 'cuoi', ta: 135, ph: -30 }) + tim(110, 24, 1.100, M.do),
    linhvat: () => mot({ mat: 'mo', mieng: 'ha', ta: 135, ph: -35 })
  };
  const svg = (s, cls, box) => '<svg class="' + cls + '" viewBox="' + (box || '0 -4 130 130') + '" aria-hidden="true" focusable="false">' + s + '</svg>';
  const canh = (k, cls) => (CANH[k] ? svg(CANH[k](), cls || 'hv') : '');

  /* ---------- Dụng cụ, chủ đề ---------- */
  const MON = {
    dien: () => p('M48 6C29 6 18 20 18 35c0 13 9 18 13 27h34c4-9 13-14 13-27C78 20 67 6 48 6z', M.vang) + e(36, 25, 6, 11, '#fff1b8', 28) + l('M38 60V44l-6-7 8 3 8-6 8 6 8-3-6 7v16', M.cam, 3.600) + r(32, 62, 32, 7, 3.500, '#8fb0c8') + r(34, 70, 28, 7, 3.500, '#6d92ad') + p('M39 78h18q-3 8-9 8t-9-8z', '#46647c') + l('M8 32H2M12 10 7 6M88 32h6M84 10l5-4', M.vangd, 4),
    tu: () => p('M14 14h20v32a14 14 0 0 0 28 0V14h20v32a34 34 0 0 1-68 0z', M.do) + p('M14 14h20v15H14zM62 14h20v15H62z', '#dbe8f1') + p('M19 34v12a29 29 0 0 0 10 22', 'none', ' stroke="#ff8d86" stroke-width="5" stroke-linecap="round"') + l('M22 7l-3-5M46 12l4-8-5-1 4-6', M.vangd, 0) + l('M48 6l-5 9h9l-5 9', M.vangd, 4),
    quang: () => p('M2 50l34-9-2 7L2 57z', '#fff') + p('M2 50l34-9-2 7L2 57z', M.vang) + p('M60 40l34 1v7L62 46z', M.do) + p('M62 46l32 2v7l-30-4z', M.vang) + p('M64 51l30 4v7l-28-5z', M.la) + p('M66 57l28 5v7L69 62z', M.tim) + p('M48 10 84 74H12z', '#8fdcff', ' stroke="#8fdcff" stroke-width="7" stroke-linejoin="round"') + p('M48 10 84 74H54z', '#54bdf0') + l('M42 28 25 60', '#e4f8ff', 5),
    nangluong: () => r(4, 74, 88, 8, 4, M.la) + r(45, 38, 6, 40, 3, '#9db8ca') + [0, 120, 240].map((a) => g('translate(48 36) rotate(' + a + ')', p('M-4-4C-9-17-5-30 0-36 5-28 6-15 4-4z', '#fff', ' stroke="#8fb0c8" stroke-width="2.500"'))).join('') + c(48, 36, 6.500, M.cam) + c(82, 14, 9, M.vang) + p('M22 50l-10 15h8l-3 12 12-16h-8z', M.vangd),
    hoa: () => p('M38 14h20v20l20 36q5 12-8 12H26q-13 0-8-12l20-36z', '#eefaff', ' stroke="#8dc4e2" stroke-width="3.500"') + p('M30 52q9-5 18 0t18 0l9 18q4 9-5 9H26q-9 0-5-9z', M.la) + c(38, 66, 4, '#c5f5df') + c(52, 60, 3, '#c5f5df') + c(58, 70, 4.500, '#c5f5df') + r(33, 9, 30, 7, 3.500, '#8dc4e2') + c(70, 18, 4, '#9be8c8') + c(79, 8, 3, '#9be8c8'),
    phantu: () => l('M48 44 22 26M48 44l27-18M48 44v28', '#8fa9bd', 7) + c(48, 44, 17, '#33506a') + c(42, 38, 5, '#6f8ca5') + c(20, 24, 12, M.do) + c(16, 20, 3.500, '#ffa39d') + c(77, 24, 12, '#4db7f2') + c(73, 20, 3.500, '#c1e8fd') + c(48, 75, 11, M.vang) + c(45, 71, 3, '#fff1b8'),
    trai: () => c(48, 44, 36, '#3fb2f0') + p('M22 20c8 4 15 1 20 6s-3 11-9 13-5 10-11 9-10-3-10-7 3-15 10-21z', M.la) + p('M56 34c8-6 20-5 26 0 3 9 2 18-2 25-6 2-8-5-14-6s-14-12-10-19z', M.la) + p('M34 62c7-3 15 0 17 6 0 5-4 9-6 12-7 0-14-3-19-7 1-5 4-9 8-11z', '#46d39a') + e(30, 15, 9, 4, '#d8f1ff', -30),
    sinh: () => l('M34 14h28M33 26h30M38 38h20M38 54h20M32 66h32M34 78h28', '#ffd873', 5) + l('M30 6c0 20 36 20 36 38S30 66 30 86', M.tim, 8) + l('M66 6c0 20-36 20-36 38s36 22 36 42', '#ff7aa2', 8),
    toan: () => p('M10 80V10l72 70z', M.vang, ' stroke="' + M.vang + '" stroke-width="6" stroke-linejoin="round"') + p('M24 66V40l27 26z', '#fff5d1') + l('M10 24h7M10 38h7M10 52h7M10 66h7', M.vangd, 3) + c(70, 22, 17, M.tim) + l('M70 14v16M62 22h16', '#fff', 5),
    tin: () => r(8, 10, 80, 56, 8, '#2b4a66') + r(14, 16, 68, 44, 4, '#c6eeff') + r(20, 22, 26, 8, 4, M.cam) + r(28, 34, 34, 8, 4, M.la) + r(28, 46, 22, 8, 4, M.tim) + c(70, 26, 5, M.vang) + p('M40 66h16l3 12H37z', '#8fb0c8') + r(26, 77, 44, 7, 3.500, '#6d92ad')
  };
  const mon = (k) => svg((MON[k] || MON.hoa)(), 'gd-art hv-mon', '0 0 96 88');
  window.HinhVe = { canh: canh, mon: mon, ds: Object.keys(CANH), dsMon: Object.keys(MON), heo: heo };
})();
