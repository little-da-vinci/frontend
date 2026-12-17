import { experimental_AstroContainer } from 'astro/container';
import { renderAdminToastOobHtml, type AdminToastState, type UserRecord } from '@/features/users';
import { htmlResponse } from '@/pkg/http';
import AdminUsersPanel from './AdminUsersPanel.astro';
import AdminUserRow from './AdminUserRow.astro';

let containerPromise: Promise<experimental_AstroContainer> | null = null;

function getContainer(): Promise<experimental_AstroContainer> {
  if (!containerPromise) {
    containerPromise = experimental_AstroContainer.create();
  }
  return containerPromise;
}

export async function renderAdminPanelResponse(params: {
  request: Request;
  status?: number;
  toast?: AdminToastState | null;
  generatedInviteUrl?: string | null;
}): Promise<Response> {
  const { request, status = 200, toast = null, generatedInviteUrl = null } = params;
  const container = await getContainer();
  const html = await container.renderToString(AdminUsersPanel, {
    request,
    props: { toast, generatedInviteUrl },
  });
  return htmlResponse(html, status);
}

export async function renderSetRoleErrorResponse(params: {
  request: Request;
  status: number;
  errorText: string;
  user: UserRecord | null;
  actorUserId: string;
}): Promise<Response> {
  const { request, status, errorText, user, actorUserId } = params;
  let rowHtml = '';
  if (user) {
    const container = await getContainer();
    rowHtml = await container.renderToString(AdminUserRow, {
      request,
      props: { user, isSelf: user.id === actorUserId, oob: true },
    });
  }
  const toastHtml = renderAdminToastOobHtml({ text: errorText, isError: true });
  return htmlResponse(`${toastHtml}${rowHtml}`, status, { 'HX-Reswap': 'none' });
}
