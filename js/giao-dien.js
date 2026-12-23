/* ==========================================================================
   GIAO DIỆN MỚI (gọn): thanh 4 mục, trang Học, trang môn, Thí nghiệm, Tôi
   --------------------------------------------------------------------------
   Nguyên tắc: mỗi màn hình một việc chính; chữ đi kèm biểu tượng; không có gì
   nổi đè lên bài học. app.js giữ phần điều hướng và trình đọc, tệp này chỉ trả
   về HTML. Màu và khoảng cách nằm ở css/giao-dien.css (mọi lớp bắt đầu gd-).
   Địa chỉ mới:  #/thi-nghiem · #/thi-nghiem/c-<chủ đề> · #/thi-nghiem/<mã> · #/toi
   ========================================================================== */
(function () {
  'use strict';
  const D = window.TEXTBOOK;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lessonsOf = (g) => g.topics.reduce((a, t) => a.concat(t.lessons), []);
  const hasContent = (l) => !!(l.content && D.lessons[l.content]);
  const bestOf = (l) => (window.Practice && window.Practice.best(l.content)) || {};
  const done = (l) => !!(bestOf(l).kem || bestOf(l)['cuoi-tiet'] || bestOf(l)['hoc-nhanh']);
  const gradeNow = () => (window.Grade ? window.Grade.cur() : '9');
  const user = () => (window.Auth && window.Auth.user && window.Auth.user()) || null;
  const teacher = () => !!(window.Roles && window.Roles.isTeacher());
  const en = (s) => '<span class="gd-en" lang="en">' + esc(s) + '</span>';

  /* ---------- Hình vẽ ---------- */
  /* Cá heo tạm để dựng bố cục. Nhóm thay bằng linh vật tự vẽ: sửa đúng hàm này. */
  const DOLPHIN = '<svg class="gd-fish" viewBox="0 0 220 170" aria-hidden="true">' +
    '<path fill="#1c86c7" d="M46 116C32 105 17 106 7 114c13 2 21 8 26 17-3 11 0 22 11 30 1-13 6-23 14-32z"/>' +
    '<path fill="#1c86c7" d="M92 50C90 31 79 19 63 15c7 13 7 26 6 43z"/>' +
    '<path fill="#2b9bdc" d="M42 126C48 76 84 40 132 40c26 0 42 11 50 27 11 0 23 4 26 10 2 7-6 12-18 12-10 14-30 19-54 17-34-2-60 4-80 27z"/>' +
    '<path fill="#e6f6ff" d="M190 89c-10 14-30 19-54 17-29-2-52 2-71 18 17-23 42-34 73-33 20 1 37 1 52-2z"/>' +
    '<path fill="#1c86c7" d="M124 97c2 18-6 31-22 37 3-13 0-24 2-37z"/>' +
    '<circle cx="164" cy="67" r="6" fill="#12304a"/><circle cx="166" cy="65" r="2" fill="#fff"/>' +
    '<path d="M201 84c-11 3-21 1-28-5" fill="none" stroke="#12304a" stroke-width="3" stroke-linecap="round"/>' +
    '<ellipse cx="157" cy="81" rx="6" ry="3.600" fill="#ff9d8a" opacity=".8"/></svg>';

  /* Hình nhỏ cho từng nhóm thí nghiệm: vẽ dụng cụ thật, không dùng emoji. */
  const ART = {
    dien: '<path d="M14 62h16M66 62h16V24H14v38" /><path d="M30 54v16M37 48v28M44 54v16M51 48v28M58 54v16M66 48v28" class="b"/><circle cx="48" cy="24" r="12" class="f"/><path d="m40 16 16 16m0-16L40 32"/>',
    tu: '<path d="M20 22v26a28 28 0 0 0 56 0V22H60v26a12 12 0 0 1-24 0V22z" class="f"/><path d="M20 34h16M60 34h16"/><path d="M12 14l4-6M84 14l-4-6M48 10V4" class="b"/>',
    quang: '<path d="M48 14 80 72H16z" class="f"/><path d="M2 54l28-9"/><path d="m64 44 28 2M66 49l26 9M69 54l23 16" class="b"/>',
    nangluong: '<path d="M12 74h72M14 22c12 0 14 44 34 44S70 40 82 40" /><circle cx="22" cy="21" r="9" class="f"/><path d="M82 40v34" class="b"/>',
    hoa: '<path d="M38 10h20M42 10v24L20 70a6 6 0 0 0 5 9h46a6 6 0 0 0 5-9L54 34V10"/><path d="M31 54h34l11 16a6 6 0 0 1-5 9H25a6 6 0 0 1-5-9z" class="f"/><circle cx="42" cy="64" r="3"/><circle cx="54" cy="70" r="2"/>',
    phantu: '<path d="M30 46 50 32l22 14M50 32V14M30 46v20" class="b"/><circle cx="50" cy="34" r="11" class="f"/><circle cx="28" cy="50" r="9"/><circle cx="74" cy="50" r="9"/><circle cx="50" cy="12" r="6"/><circle cx="28" cy="72" r="6"/>',
    trai: '<circle cx="48" cy="44" r="32" class="f"/><path d="M18 34c14 8 20-6 32 2s10 16 28 12M22 62c12-8 22 2 34-2"/>',
    sinh: '<path d="M32 6c0 22 32 22 32 40S32 64 32 84M64 6c0 22-32 22-32 40s32 18 32 38"/><path d="M36 14h24M36 34h24M36 56h24M36 76h24" class="b"/>',
    toan: '<path d="M14 8v70h72"/><path d="M20 70C40 70 44 18 80 16" class="b"/><circle cx="47" cy="47" r="6" class="f"/>',
    tin: '<rect x="12" y="14" width="72" height="58" rx="6"/><path d="M12 32h72M36 14v58M60 14v58M12 52h72"/><path d="M36 32h24v20H36z" class="f"/>'
  };
  const art = (k) => '<svg class="gd-art gd-art--' + k + '" viewBox="0 0 96 88" aria-hidden="true">' + (ART[k] || ART.hoa) + '</svg>';
  const IC = {
    hoc: 'M4 5.500C7 4.500 10 5 12 6.500c2-1.500 5-2 8-1v13c-3-1-6-.5-8 1-2-1.500-5-2-8-1zM12 6.500v13', lab: 'M9 3h6M10 3v6l-5.500 9A2 2 0 0 0 6.200 21h11.600a2 2 0 0 0 1.700-3L14 9V3M7.500 14.500h9',
    noi: 'M4 5h16v11H11l-5 4v-4H4zM8.500 9.500h7M8.500 12.500h4', toi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.6-4 3.600-6 7.500-6s6.900 2 7.500 6',
    tick: 'm5 12.500 4.500 4.500L19 7.500', next: 'm9 5 7 7-7 7'
  };
  const ic = (k) => '<svg class="gd-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[k] + '"/></svg>';

  /* ---------- Thanh 4 mục (dùng chung cho máy tính và điện thoại) ---------- */
  const MENU = [
    ['hoc', 'Học', '#/', null],
    ['lab', 'Thí nghiệm', '#/thi-nghiem', /^#\/thi-nghiem/],
    ['noi', 'Luyện nói', '#/giao-tiep', /^#\/giao-tiep/],
    ['toi', 'Tôi', '#/toi', /^#\/(toi|tai-khoan|so-tu|tu-vung-toan|nhom|bai-nhom|nguon-hoc-lieu|kiem-tra-sgk|hoc-lieu|quan-tri|cua-hang)/]
  ];
  function menu(cls) {
    const h = window.location.hash || '#/';
    let on = MENU.findIndex((m) => m[3] && m[3].test(h)); if (on < 0) on = 0;
    return '<nav class="' + cls + '" aria-label="Mục chính">' + MENU.map((m, i) => '<a href="' + m[2] + '"' + (i === on ? ' aria-current="page"' : '') + '>' + ic(m[0]) + '<span>' + m[1] + '</span></a>').join('') + '</nav>';
  }
  function nav(logo) {
    const u = user();
    const acc = u ? '<a class="gd-acc" href="#/tai-khoan"><span aria-hidden="true">' + esc(u.avatar || String(u.name || u.username || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase()) + '</span><b>' + esc(String(u.name || u.username).trim().split(/\s+/).pop()) + '</b></a>'
      : '<button type="button" class="gd-acc gd-acc--in" data-auth-open="login">Đăng nhập</button>';
    return '<header class="gd-top"><div class="gd-top__in"><a class="gd-brand" href="#/"><span class="gd-brand__m">' + logo + '</span>EduVerse</a>' + menu('gd-menu') + acc + '</div></header>';
  }
  function tabbar() {
    let b = document.getElementById('gd-tabs');
    if (!b) { b = document.createElement('div'); b.id = 'gd-tabs'; b.className = 'gd-tabs'; document.body.appendChild(b); }
    b.innerHTML = menu('gd-tabs__in');
  }

  /* ---------- Môn học ---------- */
  const SUBJ = { lop: ['tin', 'tin', 'Tin học'], toan: ['toan', 'toan', 'Toán'], khtn: ['khtn', 'hoa', 'Khoa học tự nhiên'] };
  const sub = (g) => SUBJ[g.slug.replace(/-.*/, '')] || SUBJ.lop;
  const progress = (g) => { const a = lessonsOf(g).filter(hasContent), d = a.filter(done).length; return { n: a.length, d: d, p: a.length ? Math.round(d / a.length * 100) : 0 }; };
  const bar = (p) => '<span class="gd-bar" aria-hidden="true"><i style="width:' + p + '%"></i></span>';

  function gradeSwitch() {
    const G = gradeNow();
    return '<div class="gd-seg" role="radiogroup" aria-label="Khối lớp">' + ['6', '7', '8', '9'].map((g) => '<button type="button" role="radio" aria-checked="' + (g === G) + '" data-set-grade="' + g + '">Lớp ' + g + '</button>').join('') + '</div>';
  }

  function home(find) {
    const G = gradeNow(), u = user();
    const grades = ['toan-', 'khtn-', 'lop-'].map((s) => D.grades.find((x) => x.slug === s + G)).filter((g) => g && lessonsOf(g).some(hasContent));
    const ld = window.Duo && window.Duo.last();
    let last = null; try { last = JSON.parse(window.localStorage.getItem('eduverse.last') || 'null'); } catch (e) { last = null; }
    last = last || ld;
    let g = last && D.grades.find((x) => x.slug === last.g), l = g && find(g, last.l);
    const resume = !!(l && hasContent(l));
    if (!resume) { g = grades.find((x) => /^khtn/.test(x.slug)) || grades[0]; l = g && (lessonsOf(g).find((x) => window.KemSach && window.KemSach.has(x.content)) || lessonsOf(g).find(hasContent)); }
    const name = u ? String(u.name || u.username).trim().split(/\s+/).pop() : '';
    const cta = l ? '<p class="gd-hero__s">' + (resume ? 'Bài em đang học' : 'Bắt đầu từ bài này nhé') + '</p><p class="gd-hero__l">' + esc(sub(g)[2]) + ' ' + esc(g.id) + ', bài ' + esc(l.number) + '<b>' + esc(l.vi) + '</b></p>' +
      '<a class="gd-btn gd-btn--sun" href="#/' + g.slug + '/' + l.slug + '">' + (resume ? 'Học tiếp' : 'Bắt đầu học') + '</a>' : '<p class="gd-hero__l"><b>Bài học lớp ' + G + ' đang được soạn</b></p><a class="gd-btn gd-btn--sun" href="#/tu-vung-toan">Học từ vựng Toán</a>';
    const labs = ['circ-ohm', 'chem-free', 'w42-scope'].map(labById).filter(Boolean);
    return '<main id="main" class="gd-page">' +
      '<section class="gd-hero"><div class="gd-hero__t"><h1>' + (name ? 'Chào ' + esc(name) + '!' : 'Chào em!') + '</h1>' + cta + '</div>' + DOLPHIN +
      '<svg class="gd-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30c100-30 200-30 300 0s200 30 300 0 200-30 300 0 200 30 300 0v30H0z"/></svg></section>' +
      '<section class="gd-sec"><div class="gd-h"><h2>Môn học</h2>' + gradeSwitch() + '</div>' +
      (grades.length ? '<ul class="gd-subs">' + grades.map((x) => { const p = progress(x), s = sub(x); return '<li><a class="gd-sub gd-c-' + s[0] + '" href="#/' + x.slug + '">' + art(s[1]) + '<span class="gd-sub__t"><b>' + s[2] + '</b>' + en(x.subjectEn ? x.subjectEn.replace(/\s*\d+$/, '') : '') + bar(p.p) + '<small>Đã xong ' + p.d + '/' + p.n + ' bài</small></span></a></li>'; }).join('') + '</ul>'
        : '<p class="gd-empty">Lớp ' + G + ' chưa có bài học. Em có thể chọn lớp 9, hoặc <a href="#/tu-vung-toan">học từ vựng Toán lớp ' + G + '</a>.</p>') + '</section>' +
      '<section class="gd-sec"><div class="gd-h"><h2>Vào phòng thí nghiệm</h2><a class="gd-more" href="#/thi-nghiem">Xem tất cả</a></div>' + labGrid(labs) + '</section></main>';
  }

  /* ---------- Trang môn: danh sách chương, chỉ mở sẵn chương đang học ---------- */
  function subject(g) {
    const p = progress(g), s = sub(g), flat = lessonsOf(g).filter(hasContent), cur = flat.find((l) => !done(l)) || flat[0];
    const secs = g.topics.map((t) => {
      const ready = t.lessons.filter(hasContent), d = ready.filter(done).length;
      const rows = t.lessons.map((l) => {
        if (!hasContent(l)) return '<li class="gd-les is-off"><span class="gd-les__n">' + esc(l.number) + '</span><span class="gd-les__t"><b>' + esc(l.vi) + '</b><small>Đang soạn</small></span></li>';
        const n = labsOf(l.content).length;
        return '<li class="gd-les' + (done(l) ? ' is-done' : '') + (l === cur ? ' is-cur' : '') + '"><a href="#/' + g.slug + '/' + l.slug + '"><span class="gd-les__n">' + (done(l) ? ic('tick') + '<span class="sr-only">Đã xong, bài ' + esc(l.number) + '</span>' : esc(l.number)) + '</span>' +
          '<span class="gd-les__t"><b>' + esc(l.vi) + '</b>' + en(l.en) + (window.KemSach && window.KemSach.has(l.content) ? '<em class="ks-mm">Bài mẫu: SGK, tiếng Anh, dạy trên lớp</em>' : '') + '</span>' + (n ? '<span class="gd-les__lab" title="Bài có thí nghiệm, mô phỏng">' + ic('lab') + n + '<span class="sr-only"> thí nghiệm, mô phỏng</span></span>' : '') + '</a></li>';
      }).join('');
      return '<details class="gd-ch"' + (t.lessons.indexOf(cur) >= 0 ? ' open' : '') + '><summary><span class="gd-ch__t"><b>' + esc(t.vi) + '</b>' + en(t.en) + '</span><small>' + (ready.length ? d + '/' + ready.length + ' bài' : 'Đang soạn') + '</small></summary><ol>' + rows + '</ol></details>';
    }).join('');
    return '<main id="main" class="gd-page gd-page--mid gd-c-' + s[0] + '"><header class="gd-subh">' + art(s[1]) + '<div><h1>' + esc(g.subject) + '</h1>' + en(g.subjectEn || '') + '<p>Đã xong ' + p.d + '/' + p.n + ' bài</p>' + bar(p.p) + '</div></header>' + secs + '</main>';
  }

  /* ---------- Thí nghiệm ---------- */
  const TOPICS = [
    ['dien', 'Điện', 'Electricity'], ['tu', 'Điện từ', 'Electromagnetism'], ['quang', 'Ánh sáng', 'Light'], ['nangluong', 'Năng lượng', 'Energy'],
    ['hoa', 'Hoá vô cơ', 'Inorganic chemistry'], ['phantu', 'Hoá hữu cơ', 'Organic chemistry'], ['trai', 'Trái Đất', 'The Earth'], ['sinh', 'Di truyền', 'Genetics'], ['toan', 'Toán', 'Maths'], ['tin', 'Tin học', 'Informatics']
  ];
  const FEATURED = ['circ-ohm', 'chem-free', 'w42-scope', 'em-generator', 'olab-halfdisk', 'fall', 'mol-board', 'cross-lab', 'olens-object', 'dna-lab', 'distill', 'system'];
  /* Bài phân loại, ôn tập, bài tập vẫn nằm trong bài học; trang Thí nghiệm chỉ bày phần thao tác được với dụng cụ, mô hình. */
  const NOT_LAB = /^(ôn |phân loại|vai trò|ứng dụng|bài tập|ưu điểm|tác hại|tác động|thuật ngữ|ý nghĩa|nhận xét|em có biết|mốc thời gian|lịch sử|chất nào|bảng \d|so sánh|dự đoán hay|nguồn|chọn kim loại theo|sử dụng|đọc hình|nguyên phân hay|di truyền hay|hoà trộn hay|hydrocarbon hay|trò chơi)/i;
  let LABS = null;
  function topicOf(g, l) {
    if (/^toan/.test(g.slug)) return 'toan';
    if (/^lop/.test(g.slug)) return 'tin';
    const n = parseInt(l.number, 10);
    return n <= 4 ? 'nangluong' : n <= 10 ? 'quang' : n <= 13 ? 'dien' : n <= 15 ? 'tu' : n <= 17 ? 'nangluong' : n <= 21 ? 'hoa' : n <= 32 ? 'phantu' : n <= 35 ? 'trai' : 'sinh';
  }
  function labs() {
    if (LABS) return LABS;
    LABS = []; const S = window.Interactive.sims, seen = {};
    D.grades.filter((g) => g.available && !/^nv/.test(g.slug)).forEach((g) => lessonsOf(g).filter(hasContent).forEach((l) => D.lessons[l.content].pages.forEach((p) => p.blocks.forEach((b) => {
      if (b.t !== 'sim' || !S[b.id] || seen[b.id]) return; seen[b.id] = 1;
      const vi = S[b.id].vi.replace(/\s*\((Hình|Bảng|H\.|câu hỏi)[^)]*\)/g, '').trim();
      LABS.push({ id: b.id, vi: vi, en: String(S[b.id].en || '').replace(/\s*\((Fig|Table|opening)[^)]*\)/gi, '').trim(), topic: topicOf(g, l), g: g, l: l, page: p.number, real: !NOT_LAB.test(vi) });
    }))));
    return LABS;
  }
  const labById = (id) => labs().find((x) => x.id === id);
  const labsOf = (content) => labs().filter((x) => x.l.content === content);
  function labGrid(list) {
    return '<ul class="gd-labs">' + list.map((x) => '<li><a class="gd-lab gd-l-' + x.topic + '" href="#/thi-nghiem/' + x.id + '"><span class="gd-lab__a">' + art(x.topic) + '</span><span class="gd-lab__t"><b>' + esc(x.vi) + '</b>' + en(x.en) + '<small>' + esc(sub(x.g)[2]) + ' ' + esc(x.g.id) + ', bài ' + esc(x.l.number) + '</small></span></a></li>').join('') + '</ul>';
  }
  function labPage(arg) {
    const t = /^c-/.test(arg || '') ? TOPICS.find((x) => 'c-' + x[0] === arg) : null;
    const chips = '<nav class="gd-chips" aria-label="Chủ đề thí nghiệm"><a href="#/thi-nghiem"' + (t ? '' : ' aria-current="page"') + '>Nên thử trước</a>' + TOPICS.map((x) => '<a href="#/thi-nghiem/c-' + x[0] + '"' + (t === x ? ' aria-current="page"' : '') + '>' + x[1] + '</a>').join('') + '</nav>';
    const list = t ? labs().filter((x) => x.topic === t[0] && x.real) : FEATURED.map(labById).filter(Boolean);
    return '<main id="main" class="gd-page"><header class="gd-ph"><h1>Thí nghiệm</h1>' + en(t ? t[2] : 'Virtual lab') + '</header>' + chips + labGrid(list) + '</main>';
  }
  function labOne(x) {
    return '<main id="main" class="gd-page gd-page--lab gd-l-' + x.topic + '"><p class="gd-back"><a href="#/thi-nghiem/c-' + x.topic + '">' + ic('next') + 'Thí nghiệm ' + esc(TOPICS.find((t) => t[0] === x.topic)[1].toLowerCase()) + '</a></p>' +
      '<div class="gd-one">' + window.Interactive.placeholder({ id: x.id }) + '</div>' +
      '<p class="gd-one__f"><a class="gd-btn" href="#/' + x.g.slug + '/' + x.l.slug + '/' + x.page + '">Đọc bài ' + esc(x.l.number) + ': ' + esc(x.l.vi) + '</a></p></main>';
  }
  function lessonLabs(content) {
    const a = labsOf(content);
    return '<main id="main" class="gd-inner">' + (a.length ? labGrid(a) : '<p class="gd-empty">Bài này chưa có thí nghiệm. Em xem các thí nghiệm khác ở <a href="#/thi-nghiem">phòng thí nghiệm</a>.</p>') + '</main>';
  }

  /* ---------- Đầu trang bài học: một dòng tên bài, ba phần ---------- */
  function lessonHead(g, meta, active, tools) {
    const kem = window.KemSach && window.KemSach.has(meta.content);
    if (kem && !tools) return window.KemSach.head(g, meta, active === 'bai-tap' ? 'luyen-tap' : active);
    const b = '#/' + g.slug + '/' + meta.slug, n = labsOf(meta.content).length;
    const T = [['noi-dung', 'Đọc bài', b], ['thi-nghiem', 'Thí nghiệm', b + '/thi-nghiem'], ['bai-tap', 'Luyện tập', b + '/luyen-tap']];
    if (kem) { T[0] = ['sach', 'Sách', b]; T.splice(1, 0, ['tu-va-cau', 'Từ và câu', b + '/tu-va-cau']); }
    else if (!n) T.splice(1, 1);
    if (!kem && (teacher() || active === 'giao-vien')) T.push(['giao-vien', 'Giáo viên', b + '/giao-vien']);
    return '<header class="gd-lbar"><div class="gd-lbar__in"><a class="gd-lbar__b" href="#/' + g.slug + '" aria-label="Về danh sách bài ' + esc(g.subject) + '">' + ic('next') + '</a>' +
      '<p class="gd-lbar__t"><small>' + esc(sub(g)[2].replace('Khoa học tự nhiên', 'KHTN')) + ' ' + esc(g.id) + ', bài ' + esc(meta.number) + '</small><b>' + esc(meta.vi) + '</b></p>' + (tools || '') + '</div>' +
      '<nav class="gd-ltabs" aria-label="Các phần của bài">' + T.map((t) => '<a href="' + t[2] + '"' + (t[0] === active ? ' aria-current="page"' : '') + '>' + t[1] + '</a>').join('') + '</nav></header>';
  }

  /* Trong trang sách, mỗi thí nghiệm gấp lại thành một thẻ; bấm mới dựng. */
  function foldSims(root) {
    /* Công thức dài hơn khung thì tự cuộn trong khung, không đẩy cả trang sang ngang. */
    Array.prototype.forEach.call(root.querySelectorAll('.m'), (m) => { const b = m.closest('p, li, td, div'); if (b && !m.closest('.mathblk') && m.offsetWidth > b.clientWidth) m.classList.add('m--wide'); });
    /* Ô chỉ có số hoặc dấu "?" thì không lặp lại dòng tiếng Anh y hệt. */
    Array.prototype.forEach.call(root.querySelectorAll('.vi + .en'), (e) => { if (e.textContent.replace(/\./g, ',').trim() === e.previousElementSibling.textContent.replace(/\./g, ',').trim()) e.hidden = true; });
    Array.prototype.forEach.call(root.querySelectorAll('[data-sim]'), (el) => {
      const x = labById(el.dataset.sim); if (!x) return;
      const d = document.createElement('details'); d.className = 'gd-fold gd-l-' + x.topic;
      d.innerHTML = '<summary>' + art(x.topic) + '<span><b>' + esc(x.vi) + '</b>' + en(x.en) + '</span><em class="gd-fold__o">Thử ngay</em></summary>';
      el.replaceWith(d);
      d.addEventListener('toggle', () => { d.querySelector('.gd-fold__o').textContent = d.open ? 'Thu gọn' : 'Thử ngay'; if (d.open && !el.isConnected) { d.appendChild(el); window.Interactive.mount(d); } });
    });
  }

  /* ---------- Tôi ---------- */
  function me() {
    const u = user(), G = gradeNow(), dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const subs = ['toan-', 'khtn-', 'lop-'].map((s) => D.grades.find((x) => x.slug === s + G)).filter((g) => g && lessonsOf(g).some(hasContent));
    const row = (t, s, a) => '<li class="gd-row"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + a + '</li>';
    const go = (t, s, h) => '<li><a class="gd-row" href="' + h + '"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + ic('next') + '</a></li>';
    const role = u ? '' : row('Em dùng với vai trò', '', '<div class="gd-seg" role="radiogroup" aria-label="Vai trò"><button type="button" role="radio" data-role-set="student" aria-checked="' + !teacher() + '">Học sinh</button><button type="button" role="radio" data-role-set="teacher" aria-checked="' + teacher() + '">Giáo viên</button></div>');
    return '<main id="main" class="gd-page gd-page--mid"><header class="gd-ph"><h1>' + (u ? esc(u.name || u.username) : 'Tôi') + '</h1>' + (u ? '<a class="gd-btn" href="#/tai-khoan">Xem hồ sơ</a>' : '') + '</header>' +
      (u ? '' : '<div class="gd-login"><p><b>Đăng nhập để giữ kết quả học</b>Không đăng nhập em vẫn học và làm thí nghiệm bình thường.</p><button type="button" class="gd-btn gd-btn--sea" data-auth-open="login">Đăng nhập</button></div>') +
      (subs.length ? '<section class="gd-sec"><h2>Em đã học</h2><ul class="gd-list">' + subs.map((g) => { const p = progress(g); return '<li><a class="gd-row gd-c-' + sub(g)[0] + '" href="#/' + g.slug + '"><span class="gd-row__p"><b>' + sub(g)[2] + '</b>' + bar(p.p) + '</span><small>' + p.d + '/' + p.n + ' bài</small></a></li>'; }).join('') + '</ul></section>' : '') +
      '<section class="gd-sec"><h2>Từ vựng và lớp học</h2><ul class="gd-list">' + go('Sổ từ của em', 'Các từ em đã đánh dấu sao', '#/so-tu') + go('Từ vựng Toán', 'Lớp 6 đến lớp 9', '#/tu-vung-toan') + go('Nhóm lớp', 'Cần đăng nhập', '#/nhom') + '</ul>' +
      (window.Classroom && !teacher() ? '<div class="gd-code"><h3>Thầy cô giao bài?</h3>' + window.Classroom.joinForm() + '</div>' : '') + '</section>' +
      '<section class="gd-sec"><h2>Cài đặt</h2><ul class="gd-list">' + row('Lớp của em', '', gradeSwitch()) + role +
      row('Màu nền', '', '<div class="gd-seg"><button type="button" data-theme-toggle aria-pressed="' + dark + '">' + (dark ? 'Đổi sang sáng' : 'Đổi sang tối') + '</button></div>') +
      row('Lưu lên máy chủ', 'Để học tiếp trên máy khác', '<div class="gd-seg"><button type="button" data-dsb-login>Mở</button></div>') +
      row('Cách dùng', '', '<div class="gd-seg"><button type="button" data-open-help>Xem</button></div>') +
      (teacher() ? go('Kiểm tra đường dẫn SGK', 'Bấm thử từng cuốn', '#/kiem-tra-sgk') : '') + go('Nguồn học liệu', '', '#/nguon-hoc-lieu') + (u && u.admin ? go('Quản trị', '', '#/quan-tri') : '') + '</ul></section></main>';
  }

  /* Bản gọn: không bật cửa sổ lên cấp, thành tích, xu giữa lúc học. Dữ liệu cũ vẫn giữ nguyên. */
  if (window.Fx) ['levelUp', 'achievement', 'popup', 'xp'].forEach((k) => { window.Fx[k] = function () {}; });

  window.Gd = { nav: nav, tabbar: tabbar, home: home, subject: subject, labPage: labPage, labOne: labOne, labById: labById, labs: labs, lessonLabs: lessonLabs, lessonHead: lessonHead, foldSims: foldSims, me: me, ic: ic };
})();
