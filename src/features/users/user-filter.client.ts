import { bindOnAdminPanelReady } from './admin-panel.client';

function setupUserFilter(panel: HTMLElement): void {
  const searchInput = panel.querySelector<HTMLInputElement>('#user-search-input');
  const statusEl = panel.querySelector('#user-status-filter');
  const statusFilter = statusEl instanceof HTMLSelectElement ? statusEl : null;
  const rows = Array.from(panel.querySelectorAll<HTMLElement>('[data-user-row]'));

  const applyFilter = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const status = statusFilter?.value || 'all';
    rows.forEach((row) => {
      const text = row.getAttribute('data-search') || '';
      const rowStatus = row.getAttribute('data-status') || '';
      const matchesSearch = !q || text.includes(q);
      const matchesStatus = status === 'all' || rowStatus === status;
      row.classList.toggle('hidden', !(matchesSearch && matchesStatus));
    });
  };

  if (searchInput && searchInput.dataset.bound !== 'true') {
    searchInput.dataset.bound = 'true';
    searchInput.addEventListener('input', applyFilter);
  }
  if (statusFilter && statusFilter.dataset.bound !== 'true') {
    statusFilter.dataset.bound = 'true';
    statusFilter.addEventListener('change', applyFilter);
  }
}

export const initUserFilter = bindOnAdminPanelReady(setupUserFilter);
