export interface TaskStatusDisplay {
  label: string;
  badgeClass: string;
}

export function formatTaskStatus(status: string): TaskStatusDisplay {
  switch (status) {
    case 'PLANNED':
      return { label: 'Chờ phân công', badgeClass: 'badge-neutral' };
    case 'ASSIGNED':
      return { label: 'Đã giao việc', badgeClass: 'badge-info' };
    case 'IN_PROGRESS':
      return { label: 'Đang thực hiện', badgeClass: 'badge-warn' };
    case 'SUBMITTED_FOR_REVIEW':
      return { label: 'Chờ Mentor duyệt', badgeClass: 'badge-info' };
    case 'CHANGES_REQUESTED':
      return { label: 'Cần chỉnh sửa', badgeClass: 'badge-danger' };
    case 'COMPLETED':
      return { label: 'Đã hoàn thành', badgeClass: 'badge-success' };
    default:
      return { label: status, badgeClass: 'badge-neutral' };
  }
}

export function formatDeadline(dueAt: string | null | undefined, status: string): {
  text: string;
  overdue: boolean;
} {
  if (!dueAt) {
    return { text: 'Chưa đặt hạn chót', overdue: false };
  }
  const date = new Date(dueAt);
  if (Number.isNaN(date.getTime())) {
    return { text: dueAt, overdue: false };
  }
  const overdue = status !== 'COMPLETED' && date.getTime() < Date.now();
  return {
    text: date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    overdue,
  };
}

export function getLatestChangeRequestNote(
  stateHistory: Array<{ toStatus: string; note: string | null }>,
): string | null {
  for (let i = stateHistory.length - 1; i >= 0; i -= 1) {
    const item = stateHistory[i];
    if (item.toStatus === 'CHANGES_REQUESTED' && item.note?.trim()) {
      return item.note.trim();
    }
  }
  return null;
}

const LINK_PREFIX = 'Link sản phẩm: ';

export function composeSubmissionContent(deliverableUrl: string, description: string): string {
  const cleanUrl = deliverableUrl.trim();
  const cleanDesc = description.trim();
  if (!cleanUrl) return cleanDesc;
  return `${LINK_PREFIX}${cleanUrl}\n\n${cleanDesc}`;
}

export function parseSubmissionContent(raw: string): {
  deliverableUrl: string | null;
  description: string;
} {
  const trimmed = raw.trim();
  if (trimmed.startsWith(LINK_PREFIX)) {
    const firstNewline = trimmed.indexOf('\n');
    if (firstNewline === -1) {
      return {
        deliverableUrl: trimmed.slice(LINK_PREFIX.length).trim(),
        description: '',
      };
    }
    return {
      deliverableUrl: trimmed.slice(LINK_PREFIX.length, firstNewline).trim(),
      description: trimmed.slice(firstNewline).trim(),
    };
  }
  return { deliverableUrl: null, description: trimmed };
}

export function formatTaskHistoryEvent(event: {
  fromStatus?: string | null;
  toStatus: string;
  action: string;
  note?: string | null;
}): string {
  const actionMap: Record<string, string> = {
    CREATED: 'Tạo công việc mới',
    ASSIGNED: 'Phân công thực hiện',
    STARTED: 'Bắt đầu thực hiện',
    SUBMITTED: 'Nộp kết quả công việc',
    APPROVED: 'Mentor duyệt hoàn thành',
    COMPLETED: 'Mentor duyệt hoàn thành',
    CHANGES_REQUESTED: 'Mentor yêu cầu chỉnh sửa',
    CANCELLED: 'Đã hủy công việc',
  };
  const label =
    actionMap[event.action] ||
    actionMap[event.toStatus] ||
    formatTaskStatus(event.toStatus).label;

  const rawNote = event.note?.trim();
  if (!rawNote) return label;
  if (rawNote === 'INDIVIDUAL') return `${label} (Giao cá nhân)`;
  if (rawNote === 'TEAM') return `${label} (Giao cả nhóm)`;
  return `${label}: ${rawNote}`;
}
