import { useState, useEffect } from 'react';
import type { Advertisement, AdPosition, CreateAdRequest, UpdateAdRequest } from '../../types/advertisement';
import { AdLocationMap } from '../../types/advertisement';
import { showErrorToast, showSuccessToast } from '../../utils/toastManager';
import { createAd, updateAd, getAdPositionList } from '../../api/admin';
import { useAsync, useAsyncEffect } from '../../hooks/useAsync';
import { useFormErrors, type FormErrors } from '../../hooks/useFormErrors';
import { validators, validateForm, type ValidationRule } from '../../utils/validators';
import { FieldError } from '../ui';
import { AdminButton } from './adminButton';
import { AdminDateTime, AdminHint, AdminInput, AdminLabel, AdminSelect } from './adminField';
import { adminUi } from '../../styles/adminUi';

interface AdFormProps {
  ad?: Advertisement | null;
  onSubmit?: () => void;
  onCancel?: () => void;
}

type AdFormField = 'title' | 'imageUrl' | 'linkUrl' | 'positionId' | 'startTime' | 'endTime';

export function AdForm({ ad, onSubmit, onCancel }: AdFormProps) {
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [positionId, setPositionId] = useState<number>(0);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const { loading, run } = useAsync();
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const { errors, showErrors, clearError, formRef } = useFormErrors([
    'title',
    'imageUrl',
    'linkUrl',
    'positionId',
    'startTime',
    'endTime',
  ] as const);

  useAsyncEffect(() => getAdPositionList({ page: 1, page_size: 100 }), [], {
    onSuccess: (res) => {
      const list = res.list ?? [];
      // 仅可选启用中的广告位；若全部被误禁用则仍展示并标注，避免下拉空白
      const enabled = list.filter((p) => p.status === 1);
      setPositions(enabled.length > 0 ? enabled : list);
    },
    onError: (err) => showErrorToast((err as Error).message || '获取广告位列表失败'),
  });

  useEffect(() => {
    if (ad) {
      setTitle(ad.title);
      setImageUrl(ad.imageUrl);
      setLinkUrl(ad.linkUrl);
      setPositionId(ad.positionId);
      setStartTime(ad.startTime.substring(0, 16));
      setEndTime(ad.endTime.substring(0, 16));
    }
  }, [ad]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const rules: Record<string, ValidationRule[]> = {
      title: [validators.required('请输入广告标题'), validators.maxLength(50, '广告标题最多50个字符')],
      imageUrl: [validators.required('请输入广告图片URL'), validators.url('广告图片URL格式不正确')],
      linkUrl: [validators.url('跳转链接URL格式不正确')],
      positionId: [{ validator: (v: number) => v > 0, message: '请选择广告位' }],
      startTime: [validators.required('请选择开始时间')],
      endTime: [validators.required('请选择结束时间')],
    };
    const next = validateForm(
      { title, imageUrl, linkUrl, positionId, startTime, endTime },
      rules,
    ) as FormErrors<AdFormField>;
    if (startTime && endTime && endTime <= startTime) {
      next.endTime = '结束时间不能早于开始时间';
    }

    if (Object.keys(next).length > 0) {
      showErrors(next);
      return;
    }

    run(
      async () => {
        if (ad) {
          const data: UpdateAdRequest = {
            title,
            imageUrl,
            linkUrl,
            positionId,
            startTime: startTime + ':00',
            endTime: endTime + ':00',
          };
          await updateAd(ad.id, data);
        } else {
          const data: CreateAdRequest = {
            title,
            imageUrl,
            linkUrl,
            positionId,
            startTime: startTime + ':00',
            endTime: endTime + ':00',
          };
          await createAd(data);
        }
      },
      () => {
        showSuccessToast(ad ? '广告更新成功' : '广告创建成功');
        onSubmit?.();
      },
      (err) => showErrorToast((err as Error).message || '操作失败'),
    );
  };

  return (
    <div className={`${adminUi.panel} p-6`}>
      <h2 className="page-content-title mb-6">{ad ? '编辑广告' : '创建广告'}</h2>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <AdminLabel htmlFor="ad-title" required>
              广告标题
            </AdminLabel>
            <AdminInput
              id="ad-title"
              name="title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError('title');
              }}
              maxLength={50}
              placeholder="请输入广告标题…"
              autoComplete="off"
              invalid={!!errors.title}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'ad-title-error' : undefined}
            />
            <FieldError id="ad-title-error">{errors.title}</FieldError>
          </div>

          <div>
            <AdminLabel htmlFor="ad-position" required>
              广告位
            </AdminLabel>
            <AdminSelect
              id="ad-position"
              name="positionId"
              aria-label="广告位"
              value={positionId ? String(positionId) : ''}
              onChange={(e) => {
                setPositionId(Number(e.target.value) || 0);
                clearError('positionId');
              }}
              invalid={!!errors.positionId}
              aria-describedby={errors.positionId ? 'ad-position-error' : undefined}
            >
              <option value="">请选择广告位</option>
              {positions.map((p) => (
                <option key={p.id} value={String(p.id)} disabled={p.status !== 1}>
                  {p.name}（{AdLocationMap[p.location as keyof typeof AdLocationMap] || p.location}
                  {p.status !== 1 ? ' · 已禁用' : ''}）
                </option>
              ))}
            </AdminSelect>
            <FieldError id="ad-position-error">{errors.positionId}</FieldError>
            {positions.length === 0 && (
              <AdminHint>暂无广告位，请先在「广告位」中创建并启用</AdminHint>
            )}
            {positions.length > 0 && positions.every((p) => p.status !== 1) && (
              <AdminHint>广告位均已禁用，请先在「广告位」中重新启用</AdminHint>
            )}
          </div>
        </div>

        <div>
          <AdminLabel htmlFor="ad-image-url" required>
            广告图片URL
          </AdminLabel>
          <AdminInput
            id="ad-image-url"
            name="imageUrl"
            type="url"
            value={imageUrl}
            onChange={(e) => {
              setImageUrl(e.target.value);
              clearError('imageUrl');
            }}
            placeholder="请输入广告图片URL…"
            autoComplete="off"
            spellCheck={false}
            invalid={!!errors.imageUrl}
            aria-invalid={!!errors.imageUrl}
            aria-describedby={errors.imageUrl ? 'ad-image-url-error' : undefined}
          />
          <FieldError id="ad-image-url-error">{errors.imageUrl}</FieldError>
          {imageUrl && (
            <div className="mt-3">
              <img
                src={imageUrl}
                alt="广告预览"
                width={320}
                height={128}
                className="max-w-xs max-h-32 object-contain rounded-md border border-border"
              />
            </div>
          )}
        </div>

        <div>
          <AdminLabel htmlFor="ad-link-url">跳转链接URL</AdminLabel>
          <AdminInput
            id="ad-link-url"
            name="linkUrl"
            type="url"
            value={linkUrl}
            onChange={(e) => {
              setLinkUrl(e.target.value);
              clearError('linkUrl');
            }}
            placeholder="请输入跳转链接URL（可选）…"
            autoComplete="off"
            spellCheck={false}
            invalid={!!errors.linkUrl}
            aria-describedby={errors.linkUrl ? 'ad-link-url-error' : undefined}
          />
          <FieldError id="ad-link-url-error">{errors.linkUrl}</FieldError>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <AdminLabel htmlFor="ad-start-time" required>
              开始时间
            </AdminLabel>
            <AdminDateTime
              id="ad-start-time"
              aria-label="开始时间"
              value={startTime}
              onChange={(v) => {
                setStartTime(v);
                clearError('startTime');
              }}
              invalid={!!errors.startTime}
            />
            <FieldError id="ad-start-time-error">{errors.startTime}</FieldError>
          </div>
          <div>
            <AdminLabel htmlFor="ad-end-time" required>
              结束时间
            </AdminLabel>
            <AdminDateTime
              id="ad-end-time"
              aria-label="结束时间"
              value={endTime}
              onChange={(v) => {
                setEndTime(v);
                clearError('endTime');
              }}
              invalid={!!errors.endTime}
            />
            <FieldError id="ad-end-time-error">{errors.endTime}</FieldError>
            <AdminHint>结束时间需晚于开始时间</AdminHint>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <AdminButton type="submit" variant="secondary" disabled={loading} loading={loading}>
            {loading ? '处理中…' : ad ? '保存修改' : '创建广告'}
          </AdminButton>
          <AdminButton type="button" variant="outline" onClick={onCancel}>
            取消
          </AdminButton>
        </div>
      </form>
    </div>
  );
}
