import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../components/toast';
import { useAsyncEffect, useAsync } from '../../hooks/useAsync';
import { useFormErrors, type FormErrors } from '../../hooks/useFormErrors';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { validateActivityForm } from '../../utils/validators';
import { FieldError } from '../../components/ui';
import {
  getActivityDetail,
  updateActivity,
  deleteActivity,
  publishActivity,
} from '../../api/activity';
import { ActivityType, ActivityStatus, ActivityTypeOptions } from '../../types/activity';
import { toDateTimeLocal, toRFC3339 } from '../../utils/activityDateTime';
import {
  AdminDateTime,
  AdminHint,
  AdminInput,
  AdminLabel,
  AdminSelect,
  AdminTextarea,
} from '../../components/admin/adminField';
import { AdminButton, adminButtonClass } from '../../components/admin/adminButton';
import { AdminCheckbox } from '../../components/admin/adminCheckbox';
import { AdminChip } from '../../components/admin/adminChip';
import { adminUi } from '../../styles/adminUi';
import { useConfirm } from '../../hooks/useConfirm';
import {
  ACTIVITY_DEFAULT_MAX_SUBMISSIONS,
  ACTIVITY_DEFAULT_VOTES_PER_DAY,
  ACTIVITY_DESCRIPTION_MAX,
  ACTIVITY_TITLE_MAX,
} from '../../constants/activity';

const ACTIVITY_FIELDS = [
  'title', 'description', 'startTime', 'endTime', 'maxParticipants', 'maxSubmissions', 'votesPerDay',
] as const;

export const ActivityEditPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { confirm, confirmDialog } = useConfirm();
  const { data: activity } = useAsyncEffect(
    () => getActivityDetail(parseInt(id!, 10)),
    [id],
    {
      onSuccess: (data) => {
        const next = {
          title: data.title,
          description: data.description,
          type: (data.type as ActivityType) || ActivityType.ONLINE_VOTE,
          cover: data.cover || '',
          banner: data.banner || '',
          startTime: toDateTimeLocal(data.startTime),
          endTime: toDateTimeLocal(data.endTime),
          maxParticipants: data.maxParticipants?.toString() || '',
          maxSubmissions: data.maxSubmissions?.toString() || String(ACTIVITY_DEFAULT_MAX_SUBMISSIONS),
          votesPerDay: data.votesPerDay?.toString() || String(ACTIVITY_DEFAULT_VOTES_PER_DAY),
          rules: data.rules || '',
          prizes: data.prizes || '',
          requireApproval: !!data.requireApproval,
        };
        baselineRef.current = JSON.stringify(next);
        setFormData(next);
        setStatus(data.status);
      },
      onError: (err: unknown) => {
        toast.error((err instanceof Error ? err.message : '') || '加载活动失败');
        navigate('/admin/activities');
      },
    },
  );
  const { loading, run } = useAsync();
  const { loading: deleting, run: runDelete } = useAsync();
  const { loading: publishing, run: runPublish } = useAsync();
  const [status, setStatus] = useState<number>(ActivityStatus.DRAFT);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: ActivityType.ONLINE_VOTE,
    cover: '',
    banner: '',
    startTime: '',
    endTime: '',
    maxParticipants: '',
    maxSubmissions: String(ACTIVITY_DEFAULT_MAX_SUBMISSIONS),
    votesPerDay: String(ACTIVITY_DEFAULT_VOTES_PER_DAY),
    rules: '',
    prizes: '',
    requireApproval: false,
  });
  const baselineRef = useRef<string | null>(null);
  const { errors, showErrors, clearError, formRef } = useFormErrors(ACTIVITY_FIELDS);
  const isDirty =
    baselineRef.current !== null && JSON.stringify(formData) !== baselineRef.current;
  const unsavedDialog = useUnsavedChanges(isDirty && !loading && !deleting && !publishing);

  const setField = <K extends keyof typeof formData>(key: K, value: (typeof formData)[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if ((ACTIVITY_FIELDS as readonly string[]).includes(key)) {
      clearError(key as (typeof ACTIVITY_FIELDS)[number]);
    }
  };

  const uploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'cover' | 'banner',
    successMsg: string,
    failMsg: string,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      const response = await fetch('/api/v1/upload', {
        method: 'POST',
        body: formDataUpload,
      });
      const result = await response.json();
      setFormData((prev) => ({ ...prev, [field]: result.data.url }));
      toast.success(successMsg);
    } catch {
      toast.error(failMsg);
    }
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) =>
    uploadImage(e, 'cover', '封面上传成功', '封面上传失败');

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) =>
    uploadImage(e, 'banner', '横幅上传成功', '横幅上传失败');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formErrors = validateActivityForm(formData, {
      titleMax: ACTIVITY_TITLE_MAX,
      descriptionMax: ACTIVITY_DESCRIPTION_MAX,
    }) as FormErrors<(typeof ACTIVITY_FIELDS)[number]>;
    if (Object.keys(formErrors).length > 0) {
      showErrors(formErrors);
      return;
    }

    await run(
      () =>
        updateActivity(parseInt(id!, 10), {
          title: formData.title.trim(),
          description: formData.description.trim(),
          cover: formData.cover || undefined,
          banner: formData.banner || undefined,
          startTime: toRFC3339(formData.startTime),
          endTime: toRFC3339(formData.endTime),
          maxParticipants: formData.maxParticipants ? parseInt(formData.maxParticipants, 10) : 0,
          maxSubmissions: formData.maxSubmissions
            ? parseInt(formData.maxSubmissions, 10)
            : ACTIVITY_DEFAULT_MAX_SUBMISSIONS,
          votesPerDay: formData.votesPerDay
            ? parseInt(formData.votesPerDay, 10)
            : ACTIVITY_DEFAULT_VOTES_PER_DAY,
          rules: formData.rules.trim() || undefined,
          prizes: formData.prizes.trim() || undefined,
          requireApproval: formData.requireApproval,
        }),
      () => {
        toast.success('活动更新成功');
        navigate('/admin/activities');
      },
      (err: unknown) => toast.error((err instanceof Error ? err.message : '') || '活动更新失败'),
    );
  };

  const handlePublish = () => {
    runPublish(
      () => publishActivity(parseInt(id!, 10)),
      () => {
        setStatus(ActivityStatus.PUBLISHED);
        toast.success('活动已发布');
      },
      (err: unknown) => toast.error((err instanceof Error ? err.message : '') || '发布失败'),
    );
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: '删除活动？',
      description: '此操作不可恢复。',
      confirmText: '删除',
    });
    if (!ok) return;

    runDelete(
      () => deleteActivity(parseInt(id!, 10)),
      () => {
        toast.success('活动删除成功');
        navigate('/admin/activities');
      },
      (err: unknown) => toast.error((err instanceof Error ? err.message : '') || '活动删除失败'),
    );
  };

  if (!activity) {
    return <div className="p-6 text-center">加载中…</div>;
  }

  const isDraft = status === ActivityStatus.DRAFT;

  return (
    <div className="bg-white rounded-md shadow-card animate-fadeIn p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className={adminUi.pageTitle}>编辑活动</h1>
          <AdminChip tone={isDraft ? 'neutral' : 'success'}>{isDraft ? '草稿' : '已发布'}</AdminChip>
        </div>
        <div className="flex gap-2">
          {isDraft && (
            <AdminButton type="button" variant="secondary" onClick={handlePublish} disabled={publishing} loading={publishing}>
              {publishing ? '发布中…' : '发布活动'}
            </AdminButton>
          )}
          <AdminButton type="button" variant="danger" onClick={handleDelete} disabled={deleting} loading={deleting}>
            {deleting ? '删除中…' : '删除活动'}
          </AdminButton>
        </div>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
        <div>
          <AdminLabel required>活动标题</AdminLabel>
          <AdminInput
            name="title"
            value={formData.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder="请输入活动标题…"
            maxLength={ACTIVITY_TITLE_MAX}
            disabled={!isDraft}
            invalid={!!errors.title}
            aria-describedby={errors.title ? 'edit-activity-title-error' : undefined}
          />
          <FieldError id="edit-activity-title-error">{errors.title}</FieldError>
        </div>

        <div>
          <AdminLabel>活动类型</AdminLabel>
          <AdminSelect name="type" value={formData.type} disabled>
            {ActivityTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </AdminSelect>
          <AdminHint>类型创建后不可修改</AdminHint>
        </div>

        <div>
          <AdminLabel required>活动描述</AdminLabel>
          <AdminTextarea
            name="description"
            value={formData.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="请输入活动描述…"
            rows={4}
            maxLength={ACTIVITY_DESCRIPTION_MAX}
            disabled={!isDraft}
            invalid={!!errors.description}
            aria-describedby={errors.description ? 'edit-activity-description-error' : undefined}
          />
          <FieldError id="edit-activity-description-error">{errors.description}</FieldError>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <AdminLabel>活动封面</AdminLabel>
            {formData.cover ? (
              <div className="relative inline-block">
                <img src={formData.cover} alt="封面" width={128} height={128} className="w-32 h-32 object-cover rounded-sm" />
                {isDraft && (
                  <AdminButton
                    type="button"
                    variant="danger"
                    size="sm"
                    aria-label="移除封面"
                    onClick={() => setFormData((prev) => ({ ...prev, cover: '' }))}
                    className="!absolute !top-0 !right-0 !h-6 !min-h-6 !w-6 !p-0 !rounded-full"
                  >
                    ×
                  </AdminButton>
                )}
              </div>
            ) : (
              isDraft && (
                <label className="flex items-center justify-center w-32 h-32 border-2 border-dashed border-border-light rounded-sm cursor-pointer hover:border-border">
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                  <span className="text-xs text-brown-muted">上传封面</span>
                </label>
              )
            )}
          </div>
          <div>
            <AdminLabel>详情横幅</AdminLabel>
            <AdminHint>可选；留空则详情页使用封面</AdminHint>
            {formData.banner ? (
              <div className="relative inline-block mt-1">
                <img src={formData.banner} alt="横幅" width={192} height={96} className="w-48 h-24 object-cover rounded-sm" />
                {isDraft && (
                  <AdminButton
                    type="button"
                    variant="danger"
                    size="sm"
                    aria-label="移除横幅"
                    onClick={() => setFormData((prev) => ({ ...prev, banner: '' }))}
                    className="!absolute !top-0 !right-0 !h-6 !min-h-6 !w-6 !p-0 !rounded-full"
                  >
                    ×
                  </AdminButton>
                )}
              </div>
            ) : (
              isDraft && (
                <label className="mt-1 flex items-center justify-center w-48 h-24 border-2 border-dashed border-border-light rounded-sm cursor-pointer hover:border-border">
                  <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
                  <span className="text-xs text-brown-muted">上传横幅</span>
                </label>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <AdminLabel required>开始时间</AdminLabel>
            <AdminDateTime
              aria-label="开始时间"
              value={formData.startTime}
              onChange={(value) => setField('startTime', value)}
              disabled={!isDraft}
              invalid={!!errors.startTime}
            />
            <FieldError id="edit-activity-start-error">{errors.startTime}</FieldError>
          </div>
          <div>
            <AdminLabel required>结束时间</AdminLabel>
            <AdminDateTime
              aria-label="结束时间"
              value={formData.endTime}
              onChange={(value) => setField('endTime', value)}
              disabled={!isDraft}
              invalid={!!errors.endTime}
            />
            <FieldError id="edit-activity-end-error">{errors.endTime}</FieldError>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <AdminLabel>最大参与人数</AdminLabel>
            <AdminInput
              type="number"
              value={formData.maxParticipants}
              onChange={(e) => setField('maxParticipants', e.target.value)}
              min={0}
              invalid={!!errors.maxParticipants}
              aria-describedby={errors.maxParticipants ? 'edit-activity-max-participants-error' : undefined}
            />
            <FieldError id="edit-activity-max-participants-error">{errors.maxParticipants}</FieldError>
          </div>
          <div>
            <AdminLabel>每人每日票数</AdminLabel>
            <AdminInput
              type="number"
              value={formData.votesPerDay}
              onChange={(e) => setField('votesPerDay', e.target.value)}
              min={1}
              max={50}
              invalid={!!errors.votesPerDay}
              aria-describedby={errors.votesPerDay ? 'edit-activity-votes-error' : undefined}
            />
            <FieldError id="edit-activity-votes-error">{errors.votesPerDay}</FieldError>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <AdminLabel>每人作品上限</AdminLabel>
            <AdminInput
              type="number"
              value={formData.maxSubmissions}
              onChange={(e) => setField('maxSubmissions', e.target.value)}
              min={1}
              max={10}
              invalid={!!errors.maxSubmissions}
              aria-describedby={errors.maxSubmissions ? 'edit-activity-max-submissions-error' : undefined}
            />
            <FieldError id="edit-activity-max-submissions-error">{errors.maxSubmissions}</FieldError>
          </div>
          <div className="flex items-end pb-2">
            <AdminCheckbox
              checked={formData.requireApproval}
              onChange={(checked) => setField('requireApproval', checked)}
            >
              报名需审核
            </AdminCheckbox>
          </div>
        </div>

        <div>
          <AdminLabel>活动规则</AdminLabel>
          <AdminTextarea
            value={formData.rules}
            onChange={(e) => setField('rules', e.target.value)}
            rows={3}
          />
        </div>

        <div>
          <AdminLabel>奖品设置</AdminLabel>
          <AdminTextarea
            value={formData.prizes}
            onChange={(e) => setField('prizes', e.target.value)}
            rows={3}
          />
        </div>

        <div className="flex flex-wrap gap-4">
          <AdminButton type="submit" variant="secondary" disabled={loading} loading={loading}>
            {loading ? '保存中…' : '保存修改'}
          </AdminButton>
          <Link to="/admin/activities" className={adminButtonClass({ variant: 'outline' })}>
            返回列表
          </Link>
        </div>
      </form>
      {confirmDialog}
      {unsavedDialog}
    </div>
  );
};
