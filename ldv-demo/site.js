/*
 * Little Da Vinci v2.0 — shared behaviour for every page.
 *   - mobile menu, current page in the nav
 *   - course catalogue (data below) → khoa-hoc.html list + filters,
 *     khoa-hoc-chi-tiet.html?k=<slug> detail page
 *   - forms: validation + success state (prototype: no backend yet)
 */
(() => {
  'use strict';

  /* ---------- Course data ----------
   * Course content is a proposal written from each tool's capabilities;
   * the academic team must confirm it. Values in [brackets] are placeholders. */
  const TRACKS = {
    game: 'Thiết kế trò chơi',
    code: 'Lập trình',
    stem: 'Phần cứng / STEM',
  };
  const TERMS = { 1: 'Khám phá', 2: 'Sáng tạo', 3: 'Ứng dụng', 4: 'Nâng cao' };
  const COURSES = [
    { slug: 'minecraft', term: 1, track: 'game', tool: 'Minecraft Education',
      title: 'Kiến trúc sư thế giới Minecraft',
      outcome: 'Con thiết kế một thế giới theo chủ đề, dùng khối lệnh để tự động hóa công việc và tạo nhiệm vụ cho bạn bè chơi thử.',
      project: 'Một thế giới Minecraft có nhiệm vụ và cơ chế tự động do con thiết kế.',
      life: 'Thiết kế ngôi nhà, khu vườn hay ngôi trường mơ ước, và hiểu cách một kiến trúc sư lên kế hoạch cho công trình.',
      skills: ['Tư duy không gian', 'Lập kế hoạch', 'Làm việc nhóm'] },
    { slug: 'scratch', term: 1, track: 'code', tool: 'Scratch',
      title: 'Lập trình game đầu tiên với Scratch',
      outcome: 'Con kéo thả khối lệnh để điều khiển nhân vật, dùng điều kiện, vòng lặp và biến điểm số để làm game của riêng mình.',
      project: 'Một game hoặc truyện tranh tương tác con tự lên ý tưởng và lập trình.',
      life: 'Làm thiệp chúc mừng động, trò chơi ôn bài cho em nhỏ, hay kể lại một câu chuyện bằng hoạt hình.',
      skills: ['Tư duy logic', 'Chia nhỏ vấn đề', 'Kể chuyện'] },
    { slug: 'microbit', term: 1, track: 'stem', tool: 'micro:bit',
      title: 'Nhà phát minh nhí với micro:bit',
      outcome: 'Con lập trình bo mạch micro:bit hiển thị đèn LED, đọc cảm biến ánh sáng, nhiệt độ, chuyển động và phản hồi bằng âm thanh.',
      project: 'Một thiết bị nhỏ hữu ích: xúc xắc điện tử, máy đếm bước hoặc đèn báo thông minh.',
      life: 'Đèn ngủ tự bật khi trời tối, máy đo nhiệt độ phòng học, máy đếm bước khi tập thể dục.',
      skills: ['Tư duy kỹ thuật', 'Thử và sửa lỗi', 'Quan sát'] },
    { slug: 'bloxels', term: 2, track: 'game', tool: 'Bloxels',
      title: 'Thiết kế game platform với Bloxels',
      outcome: 'Con vẽ nhân vật, thiết kế màn chơi bằng khối màu, cân bằng độ khó và kể một câu chuyện qua game.',
      project: 'Một game platform nhiều màn chơi, bạn bè chơi được ngay.',
      life: 'Hiểu các trò chơi mình yêu thích được tạo ra thế nào, và biến một câu chuyện thành thế giới để bạn bè cùng chơi.',
      skills: ['Thiết kế', 'Sáng tạo', 'Nhận và dùng góp ý'] },
    { slug: 'makecode-arcade', term: 2, track: 'code', tool: 'MakeCode Arcade',
      title: 'Lập trình game arcade',
      outcome: 'Con làm game arcade với sprite, va chạm, điểm số và nhiều màn; chơi trên trình duyệt hoặc máy chơi game cầm tay.',
      project: 'Một game arcade hoàn chỉnh có màn hình bắt đầu, điểm và màn kết thúc.',
      life: 'Làm trò chơi ôn từ vựng, ôn toán cho cả lớp; hiểu vì sao game hấp dẫn để chơi có chừng mực.',
      skills: ['Tư duy thuật toán', 'Gỡ lỗi', 'Kiên nhẫn'] },
    { slug: 'microbit-car', term: 2, track: 'stem', tool: 'micro:bit Car',
      title: 'Xe tự hành micro:bit',
      outcome: 'Con lắp ráp và lập trình xe chạy theo vạch, tránh vật cản bằng cảm biến và điều khiển từ xa.',
      project: 'Một chiếc xe dò đường tham gia “đường đua” cuối khóa.',
      life: 'Hiểu cách xe tự lái, robot giao hàng và cảm biến lùi xe hoạt động.',
      skills: ['Cảm biến & điều khiển', 'Làm việc nhóm', 'Tối ưu giải pháp'] },
    { slug: 'kodu', term: 3, track: 'game', tool: 'Kodu',
      title: 'Thế giới 3D với Kodu',
      outcome: 'Con dựng thế giới 3D và lập trình nhân vật theo quy tắc “khi… thì…”, tạo luật chơi và thử thách.',
      project: 'Một game phiêu lưu 3D có nhiệm vụ và nhân vật tự hành động.',
      life: 'Mô phỏng một hệ sinh thái nhỏ, nơi cây, nước và động vật tương tác theo quy luật.',
      skills: ['Tư duy hệ thống', 'Thiết kế luật chơi', 'Sáng tạo'] },
    { slug: 'appshed', term: 3, track: 'code', tool: 'AppShed',
      title: 'Ứng dụng di động đầu tiên',
      outcome: 'Con thiết kế giao diện, màn hình và nút bấm, rồi chạy ứng dụng của mình trên điện thoại.',
      project: 'Một ứng dụng giải quyết vấn đề nhỏ quanh con, ví dụ nhắc lịch học hay đố vui.',
      life: 'Ứng dụng nhắc lịch học, sổ tay đọc sách, câu đố vui cho cả gia đình.',
      skills: ['Tư duy người dùng', 'Thiết kế giao diện', 'Trình bày ý tưởng'] },
    { slug: 'tinkercad', term: 3, track: 'stem', tool: 'TinkerCAD',
      title: 'Thiết kế 3D & mạch điện với TinkerCAD',
      outcome: 'Con dựng mô hình 3D có kích thước chính xác và mô phỏng mạch điện trước khi làm thật.',
      project: 'Một mô hình 3D sẵn sàng để in và một mạch điện mô phỏng hoạt động.',
      life: 'Thiết kế hộp bút, móc treo, đồ chơi để in 3D; lắp mạch đèn cho mô hình ngôi nhà.',
      skills: ['Đo lường & tỉ lệ', 'Tư duy kỹ thuật', 'Cẩn thận'] },
    { slug: 'unity', term: 4, track: 'game', tool: 'Unity',
      title: 'Làm game 3D với Unity',
      outcome: 'Con làm quen công cụ làm game chuyên nghiệp: cảnh 3D, vật lý, camera và script điều khiển nhân vật.',
      project: 'Một game 3D mini con tự thiết kế từ đầu đến cuối.',
      life: 'Hiểu công nghệ phía sau game, phim hoạt hình 3D và thực tế ảo trong y học, kiến trúc.',
      skills: ['Tư duy dự án', 'Lập trình hướng sự kiện', 'Tự học'] },
    { slug: 'python', term: 4, track: 'code', tool: 'Python',
      title: 'Lập trình Python',
      outcome: 'Con viết code bằng ngôn ngữ lập trình thật: biến, hàm, vòng lặp, danh sách và xử lý dữ liệu nhỏ.',
      project: 'Một chương trình hoàn chỉnh như trò chơi đoán số, máy tính điểm hoặc chatbot đơn giản.',
      life: 'Tính điểm trung bình, vẽ biểu đồ thời tiết, viết chatbot đơn giản; đây cũng là ngôn ngữ của AI và khoa học dữ liệu.',
      skills: ['Tư duy trừu tượng', 'Viết code sạch', 'Giải quyết vấn đề'] },
    { slug: 'vex-iq', term: 4, track: 'stem', tool: 'VEX IQ',
      title: 'Robot VEX IQ',
      outcome: 'Con lắp ráp robot, lập trình động cơ và cảm biến, cùng đội giải các thử thách robot.',
      project: 'Một robot hoàn thành thử thách của đội trong buổi trình diễn cuối khóa.',
      life: 'Hiểu robot trong nhà máy, kho hàng, bệnh viện; rèn chiến thuật và tinh thần đồng đội như một đội thi đấu.',
      skills: ['Kỹ thuật cơ khí', 'Chiến lược', 'Làm việc nhóm'] },
  ];
  const bySlug = Object.fromEntries(COURSES.map(c => [c.slug, c]));

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menuBtn');
  const navlinks = $('#navlinks');
  function closeMenu() {
    if (!menuBtn || !navlinks) return;
    navlinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }
  if (menuBtn && navlinks) {
    menuBtn.addEventListener('click', () => {
      const open = navlinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    navlinks.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  }

  /* ---------- Current page in nav ---------- */
  const page = document.body.dataset.page;
  $$('.nav a[data-page]').forEach(a => {
    if (a.dataset.page === page) a.setAttribute('aria-current', 'page');
  });
  if (!document.querySelector('[data-stage]')) {
    const header = $('.site-header');
    const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Course list ---------- */
  function courseCard(c) {
    return `<a class="course" href="khoa-hoc-chi-tiet.html?k=${c.slug}" data-track="${c.track}" data-term="${c.term}">
      <div class="course__meta"><span class="badge badge--navy">HK${c.term} · ${TERMS[c.term]}</span><span class="badge">${TRACKS[c.track]}</span></div>
      <span class="course__tool">${esc(c.tool)}</span>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.outcome)}</p>
      <span class="course__go">Xem chi tiết khóa học →</span>
    </a>`;
  }
  const list = $('#courseList');
  if (list) {
    list.innerHTML = COURSES.map(courseCard).join('');
    const buttons = $$('.filters button');
    const status = $('#courseCount');
    const apply = f => {
      let n = 0;
      $$('.course', list).forEach(el => {
        const show = f === 'all' || el.dataset.track === f;
        el.hidden = !show; if (show) n++;
      });
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === f)));
      if (status) status.textContent = `Đang hiển thị ${n} khóa học`;
    };
    buttons.forEach(b => b.addEventListener('click', () => apply(b.dataset.filter)));
    apply('all');
  }

  /* ---------- Course detail ---------- */
  const detail = $('#courseDetail');
  if (detail) {
    const slug = new URLSearchParams(location.search).get('k') || 'scratch';
    const c = bySlug[slug] || bySlug.scratch;
    const idx = COURSES.indexOf(c);
    const order = [...COURSES].sort((a, b) => a.term - b.term || 0);
    const sameTrack = COURSES.filter(x => x.track === c.track);
    const ti = sameTrack.indexOf(c);
    const prev = sameTrack[ti - 1], next = sameTrack[ti + 1];
    document.title = `${c.title} | Little Da Vinci Tech Academy`;
    $('#cdTitle').textContent = c.title;
    $('#cdCrumb').textContent = c.title;
    $('#cdLead').textContent = c.outcome;
    $('#cdBadges').innerHTML = `<span class="badge badge--navy">Học kỳ ${c.term} · ${TERMS[c.term]}</span><span class="badge">${TRACKS[c.track]}</span><span class="badge badge--lime">${esc(c.tool)}</span>`;
    $('#cdProject').textContent = c.project;
    $('#cdLife').textContent = c.life;
    $('#cdSkills').innerHTML = c.skills.map(s => `<li>${esc(s)}</li>`).join('');
    $('#cdTerm').textContent = `Học kỳ ${c.term} · ${TERMS[c.term]}`;
    $('#cdTrack').textContent = TRACKS[c.track];
    $('#cdRegister').href = `dang-ky.html?khoa=${c.slug}`;
    $('#cdPathNav').innerHTML =
      (prev ? `<a href="khoa-hoc-chi-tiet.html?k=${prev.slug}"><small>← Khóa trước (HK${prev.term})</small>${esc(prev.title)}</a>` : `<a href="khoa-hoc.html"><small>← Lộ trình</small>Xem toàn bộ 12 khóa học</a>`) +
      (next ? `<a href="khoa-hoc-chi-tiet.html?k=${next.slug}"><small>Khóa tiếp theo (HK${next.term}) →</small>${esc(next.title)}</a>` : `<a href="khoa-hoc.html"><small>Lộ trình →</small>Xem toàn bộ 12 khóa học</a>`);
    const related = COURSES.filter(x => x.term === c.term && x !== c);
    $('#cdRelated').innerHTML = related.map(courseCard).join('');
    void idx; void order;
  }

  /* ---------- Course <select> options ---------- */
  $$('select[data-courses]').forEach(sel => {
    const pre = new URLSearchParams(location.search).get('khoa');
    const groups = [1, 2, 3, 4].map(t =>
      `<optgroup label="Học kỳ ${t} · ${TERMS[t]}">` +
      COURSES.filter(c => c.term === t).map(c => `<option value="${c.slug}"${c.slug === pre ? ' selected' : ''}>${esc(c.title)}</option>`).join('') +
      `</optgroup>`).join('');
    sel.insertAdjacentHTML('beforeend', groups);
  });

  /* ---------- Preselect <select data-param="x"> from ?x= ---------- */
  $$('select[data-param]').forEach(sel => {
    const v = new URLSearchParams(location.search).get(sel.dataset.param);
    if (v && sel.querySelector(`option[value="${CSS.escape(v)}"]`)) sel.value = v;
  });

  /* ---------- Forms ---------- */
  const PHONE = /^(0|\+?84)(3|5|7|8|9)\d{8}$/;
  function validate(form) {
    let firstBad = null;
    $$('[required], [data-phone]', form).forEach(el => {
      const err = form.querySelector(`#${el.id}-err`);
      let msg = '';
      const v = (el.value || '').trim();
      if (el.type === 'checkbox') { if (el.required && !el.checked) msg = 'Vui lòng đồng ý để chúng tôi liên hệ lại.'; }
      else if (el.required && !v) msg = 'Vui lòng điền thông tin này.';
      else if (el.dataset.phone !== undefined && v && !PHONE.test(v.replace(/[\s.-]/g, ''))) msg = 'Số điện thoại chưa đúng, ví dụ: 0337 399 579.';
      else if (el.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) msg = 'Email chưa đúng định dạng.';
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
      if (msg && !firstBad) firstBad = el;
    });
    return firstBad;
  }
  $$('form[data-form]').forEach(form => {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = validate(form);
      if (bad) { bad.focus(); return; }
      // Prototype: no backend. Hook up here (Google Sheet / CRM / Zalo OA webhook).
      const ok = form.parentElement.querySelector('.form__success');
      if (ok) {
        form.hidden = true; ok.hidden = false;
        const name = (form.querySelector('[name="parent"]') || {}).value;
        const slot = ok.querySelector('[data-name]');
        if (slot && name) slot.textContent = name.trim();
        ok.setAttribute('tabindex', '-1'); ok.focus();
      }
    });
    form.addEventListener('input', e => {
      if (e.target.getAttribute('aria-invalid') === 'true') validate(form);
    });
  });

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  window.LDV = { closeMenu, COURSES, TRACKS, TERMS };
})();
