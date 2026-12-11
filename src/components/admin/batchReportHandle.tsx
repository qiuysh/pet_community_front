import { useState } from 'react';
import { ReportHandleActionOptions, type ReportHandleAction } from '../../types/admin';
import { batchHandleAdminReports } from '../../api/admin';
import { showErrorToast, showSuccessToast } from '../../utils/toastManager';
import { useAsync } from '../../hooks/useAsync';
import { Modal } from '../ui';
import { AdminButton } from './adminButton';
import { AdminFilterRadio } from './adminFilterRadio';
import { AdminLabel, AdminTextarea } from './adminField';

interface BatchReportHandleProps {
  selectedIds: number[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function BatchReportHandle({ selectedIds, onSuccess, onCancel }: BatchReportHandleProps) {
  const [action, setAction] = useState<ReportHandleAction>('approve');
  const [result, setResult] = useState('');
  const { loading, run } = useAsync();

  const handleSubmit = () => {
    run(
      () =>
        batchHandleAdminReports({
          ids: selectedIds,
          action,
          result: result.trim() || undefined,
        }),
      () => {
        const label = ReportHandleActionOptions.find((a) => a.value === action)?.label ?? '处理';
        showSuccessToast(`已${label.replace('全部', '')} ${selectedIds.length} 条举报`);
        onSuccess();
      },
      (err) => showErrorToast((err as Error).message || '批量处理失败'),
    );
  };

  return (
    <Modal
      open
      onClose={onCancel}
      title="批量处理举报"
      tone="secondary"
      footer={
        <div className="flex w-full items-center gap-3">
          <AdminButton type="button" variant="outline" className="flex-1" onClick={onCancel}>
            取消
          </AdminButton>
          <AdminButton
            type="button"
            variant="secondary"
            className="flex-1"
            disabled={loading}
            loading={loading}
            onClick={handleSubmit}
          >
            {loading ? '处理中…' : '确认批量处理'}
          </AdminButton>
        </div>
      }
    >
      <p className="text-sm text-brown-muted mb-4">已选择 {selectedIds.length} 条记录</p>

      <div className="mb-4">
        <AdminLabel className="mb-2">处理操作</AdminLabel>
        <AdminFilterRadio
          aria-label="批量处理操作"
          items={ReportHandleActionOptions.map((item) => ({ key: item.value, label: item.label }))}
          value={action}
          onChange={(key) => setAction(key as ReportHandleAction)}
        />
        <p className="text-xs text-brown-muted mt-2">
          {ReportHandleActionOptions.find((a) => a.value === action)?.desc}
        </p>
      </div>

      <div className="mb-2">
        <AdminLabel htmlFor="batch-report-result">处理说明（可选）</AdminLabel>
        <AdminTextarea
          id="batch-report-result"
          name="result"
          value={result}
          onChange={(e) => setResult(e.target.value)}
          placeholder="统一处理说明…"
          rows={3}
          maxLength={200}
        />
      </div>
    </Modal>
  );
}
