import React from 'react';

interface TaskStateEvent {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  action: string;
  note: string | null;
}

interface TaskProgressTimelineProps {
  status: string;
  stateHistory: TaskStateEvent[];
}

interface StepDef {
  key: string;
  title: string;
  rank: number;
  matchActions: string[];
  matchToStatus: string[];
}

const STEPS: StepDef[] = [
  {
    key: 'CREATED',
    title: 'Tạo công việc',
    rank: 0,
    matchActions: ['CREATED'],
    matchToStatus: ['PLANNED'],
  },
  {
    key: 'ASSIGNED',
    title: 'Phân công thực hiện',
    rank: 1,
    matchActions: ['ASSIGNED'],
    matchToStatus: ['ASSIGNED'],
  },
  {
    key: 'IN_PROGRESS',
    title: 'Đang thực hiện',
    rank: 2,
    matchActions: ['STARTED'],
    matchToStatus: ['IN_PROGRESS'],
  },
  {
    key: 'SUBMITTED',
    title: 'Nộp kết quả',
    rank: 3,
    matchActions: ['SUBMITTED'],
    matchToStatus: ['SUBMITTED_FOR_REVIEW'],
  },
  {
    key: 'COMPLETED',
    title: 'Mentor duyệt hoàn thành',
    rank: 4,
    matchActions: ['APPROVED', 'COMPLETED'],
    matchToStatus: ['COMPLETED'],
  },
];

function getStatusRank(status: string): number {
  switch (status) {
    case 'PLANNED':
      return 0;
    case 'ASSIGNED':
      return 1;
    case 'IN_PROGRESS':
    case 'CHANGES_REQUESTED':
      return 2;
    case 'SUBMITTED_FOR_REVIEW':
      return 3;
    case 'COMPLETED':
      return 4;
    default:
      return 0;
  }
}

function formatStepNote(stepKey: string, stateHistory: TaskStateEvent[], step: StepDef): string | null {
  const matched = [...stateHistory]
    .reverse()
    .find(
      (ev) =>
        step.matchActions.includes(ev.action) ||
        step.matchToStatus.includes(ev.toStatus),
    );
  const raw = matched?.note?.trim();
  if (!raw) return null;
  if (stepKey === 'ASSIGNED') {
    if (raw === 'INDIVIDUAL') return 'Giao cho thành viên';
    if (raw === 'TEAM') return 'Giao cho cả nhóm';
  }
  return raw;
}

export const TaskProgressTimeline: React.FC<TaskProgressTimelineProps> = ({
  status,
  stateHistory,
}) => {
  const currentRank = getStatusRank(status);
  const isCompleted = status === 'COMPLETED';
  const isChangesRequested = status === 'CHANGES_REQUESTED';

  return (
    <div className="task-timeline" aria-label="Tiến độ xử lý công việc">
      {STEPS.map((step, index) => {
        const isDone = isCompleted ? true : step.rank < currentRank;
        const isCurrent = !isCompleted && step.rank === currentRank;
        const isWarn = isCurrent && isChangesRequested;
        const stateClass = isDone
          ? 'is-done'
          : isWarn
            ? 'is-warn'
            : isCurrent
              ? 'is-current'
              : 'is-pending';
        const note = isDone || isCurrent ? formatStepNote(step.key, stateHistory, step) : null;
        const isLast = index === STEPS.length - 1;

        return (
          <div key={step.key} className={`timeline-step ${stateClass}`}>
            <div className="timeline-track" aria-hidden="true">
              <span className="timeline-dot">
                {isDone ? '✓' : isWarn ? '!' : index + 1}
              </span>
              {!isLast && <span className="timeline-line" />}
            </div>
            <div className="timeline-body">
              <div className="timeline-title">
                {isWarn ? 'Cần chỉnh sửa lại theo góp ý Mentor' : step.title}
              </div>
              {note && <div className="timeline-note">{note}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};
