export function initCourseFilter(): void {
  const list = document.getElementById('courseList');
  if (!list || list.dataset.filterInit === 'true') return;
  list.dataset.filterInit = 'true';

  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.filters button[data-filter]'));
  const status = document.getElementById('courseCount');
  const courses = Array.from(list.querySelectorAll<HTMLElement>('.course[data-track]'));

  const apply = (filter: string) => {
    let visibleCount = 0;
    courses.forEach((el) => {
      const show = filter === 'all' || el.dataset.track === filter;
      el.hidden = !show;
      if (show) visibleCount += 1;
    });
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    if (status) status.textContent = `Đang hiển thị ${String(visibleCount)} khóa học`;
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      apply(btn.dataset.filter || 'all');
    });
  });

  apply('all');
}
