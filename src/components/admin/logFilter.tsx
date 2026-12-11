import { useEffect, useState } from 'react';
import { AdminDateTime, AdminInput, AdminSelect } from './adminField';
import { AdminFilterBar, AdminFilterField } from './adminFilterToolbar';
import {
  ADMIN_LOG_ACTION_TYPE_OPTIONS,
  ADMIN_LOG_TARGET_TYPE_OPTIONS,
} from '../../constants/dictionaries';

interface LogFilterProps {
  logType: string;
  userId: string;
  actionType: string;
  targetType: string;
  startTime: string;
  endTime: string;
  /** 回车确认后提交用户 ID 搜索 */
  onUserIdChange: (value: string) => void;
  onActionTypeChange: (value: string) => void;
  onTargetTypeChange: (value: string) => void;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
}

export function LogFilter({
  logType,
  userId,
  actionType,
  targetType,
  startTime,
  endTime,
  onUserIdChange,
  onActionTypeChange,
  onTargetTypeChange,
  onStartTimeChange,
  onEndTimeChange,
}: LogFilterProps) {
  const [userIdInput, setUserIdInput] = useState(userId);
  const showUserId = logType === 'behavior' || logType === 'security';
  const showActionType = logType === 'behavior' || logType === 'operation';
  const showTargetType = logType === 'behavior';

  useEffect(() => {
    setUserIdInput(userId);
  }, [userId]);

  return (
    <AdminFilterBar>
      {showUserId && (
        <AdminFilterField label="用户 ID" htmlFor="log-filter-user-id">
          <AdminInput
            id="log-filter-user-id"
            name="userId"
            inputMode="numeric"
            value={userIdInput}
            onChange={(e) => setUserIdInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onUserIdChange(userIdInput)}
            placeholder="输入用户 ID…"
            spellCheck={false}
            autoComplete="off"
          />
        </AdminFilterField>
      )}

      {showActionType && (
        <AdminFilterField label="操作类型" htmlFor="log-filter-action-type">
          <AdminSelect
            id="log-filter-action-type"
            name="actionType"
            value={actionType}
            onChange={(e) => onActionTypeChange(e.target.value)}
          >
            {ADMIN_LOG_ACTION_TYPE_OPTIONS.map((option) => (
              <option key={option.value || 'all-action'} value={option.value}>
                {option.label}
              </option>
            ))}
          </AdminSelect>
        </AdminFilterField>
      )}

      <div className="col-span-full grid min-w-0 grid-cols-2 gap-3 sm:col-span-2">
        <AdminFilterField label="开始时间" htmlFor="log-filter-start-time">
          <AdminDateTime
            id="log-filter-start-time"
            aria-label="开始时间"
            granularity="day"
            size="sm"
            value={startTime}
            onChange={onStartTimeChange}
          />
        </AdminFilterField>
        <AdminFilterField label="结束时间" htmlFor="log-filter-end-time">
          <AdminDateTime
            id="log-filter-end-time"
            aria-label="结束时间"
            granularity="day"
            size="sm"
            value={endTime}
            onChange={onEndTimeChange}
          />
        </AdminFilterField>
      </div>

      {showTargetType && (
        <AdminFilterField label="目标类型" htmlFor="log-filter-target-type">
          <AdminSelect
            id="log-filter-target-type"
            name="targetType"
            value={targetType}
            onChange={(e) => onTargetTypeChange(e.target.value)}
          >
            {ADMIN_LOG_TARGET_TYPE_OPTIONS.map((option) => (
              <option key={option.value || 'all-target'} value={option.value}>
                {option.label}
              </option>
            ))}
          </AdminSelect>
        </AdminFilterField>
      )}
    </AdminFilterBar>
  );
}
