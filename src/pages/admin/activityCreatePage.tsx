import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ImagePlus } from 'lucide-react';
import { ICON_SIZE, iconStroke } from '../../styles/iconSize';
import { useToast } from '../../components/toast';
import { useAsync } from '../../hooks/useAsync';
import { useFormErrors, type FormErrors } from '../../hooks/useFormErrors';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { validateActivityForm } from '../../utils/validators';
import { FieldError } from '../../components/ui';
import { createActivity, publishActivity } from '../../api/activity';
import { ActivityType, ActivityTypeCreateOptions } from '../../types/activity';
import { toRFC3339 } from '../../utils/activityDateTime';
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
import { adminUi } from '../../styles/adminUi';
import {
  ACTIVITY_DEFAULT_MAX_SUBMISSIONS,
  ACTIVITY_DEFAULT_VOTES_PER_DAY,
  ACTIVITY_DESCRIPTION_MAX,
  ACTIVITY_TITLE_MAX,
} from '../../constants/activity';

const INITIAL_FORM = {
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
  publishNow: false,
};

const ACTIVITY_FIELDS = [
  'title', 'description', 'startTime', 'endTime', 'maxParticipants', 'maxSubmissions', 'votesPerDay',
] as const;

export const ActivityCreatePage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { loading, run } = useAsync();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const isDirty = useMemo(
    () => JSON.stringify(formData) !== JSON.stringify(INITIAL_FORM),
    [formData],
  );
  const unsavedDialog = useUnsavedChanges(isDirty && !loading);
  const { errors, showErrors, clearError, formRef } = useFormErrors(ACTIVITY_FIELDS);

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
      async () => {
        const created = await createActivity({
          title: formData.title.trim(),
          description: formData.description.trim(),
          type: formData.type,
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
        });
        if (formData.publishNow && created?.id) {
          await publishActivity(created.id);
        }
        return created;
      },
      () => {
        toast.success(formData.publishNow ? '活动创建并发布成功' : '活动草稿已保存');
        navigate('/admin/activities');
      },
      (err: unknown) => toast.error((err instanceof Error ? err.message : '') || '活动创建失败'),
    );
  };

  return (
    <div className="bg-white rounded-md shadow-card animate-fadeIn p-6">
      <div className="mb-6">
        <h1 className={adminUi.pageTitle}>创建活动</h1>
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
            invalid={!!errors.title}
            aria-describedby={errors.title ? 'activity-title-error' : undefined}
          />
          <FieldError id="activity-title-error">{errors.title}</FieldError>
        </div>

        <div>
          <AdminLabel required>活动类型</AdminLabel>
          <AdminSelect
            name="type"
            value={formData.type}
            onChange={(e) => setField('type', e.target.value as ActivityType)}
          >
            {ActivityTypeCreateOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </AdminSelect>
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
            invalid={!!errors.description}
            aria-describedby={errors.description ? 'activity-description-error' : undefined}
          />
          <FieldError id="activity-description-error">{errors.description}</FieldError>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <AdminLabel>活动封面</AdminLabel>
            {formData.cover ? (
              <div className="relative inline-block">
                <img src={formData.cover} alt="封面" width={128} height={128} className="w-32 h-32 object-cover rounded-sm" />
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
              </div>
            ) : (
              <label className="flex items-center justify-center w-32 h-32 border-2 border-dashed border-border-light rounded-sm cursor-pointer hover:border-border">
                <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                <div className="text-center text-brown-muted">
                  <ImagePlus
                    size={ICON_SIZE.feature}
                    strokeWidth={iconStroke(ICON_SIZE.feature)}
                    className="mx-auto mb-1"
                    aria-hidden="true"
                  />
                  <span className="text-xs">上传封面</span>
                </div>
              </label>
            )}
          </div>
          <div>
            <AdminLabel>详情横幅</AdminLabel>
            <AdminHint>可选；留空则详情页使用封面</AdminHint>
            {formData.banner ? (
              <div className="relative inline-block mt-1">
                <img src={formData.banner} alt="横幅" width={192} height={96} className="w-48 h-24 object-cover rounded-sm" />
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
              </div>
            ) : (
              <label className="mt-1 flex items-center justify-center w-48 h-24 border-2 border-dashed border-border-light rounded-sm cursor-pointer hover:border-border">
                <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
                <div className="text-center text-brown-muted">
                  <ImagePlus
                    size={ICON_SIZE.action}
                    strokeWidth={iconStroke(ICON_SIZE.action)}
                    className="mx-auto mb-1"
                    aria-hidden="true"
                  />
                  <span className="text-xs">上传横幅</span>
                </div>
              </label>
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
              invalid={!!errors.startTime}
            />
            <FieldError id="activity-start-error">{errors.startTime}</FieldError>
          </div>
          <div>
            <AdminLabel required>结束时间</AdminLabel>
            <AdminDateTime
              aria-label="结束时间"
              value={formData.endTime}
              onChange={(value) => setField('endTime', value)}
              invalid={!!errors.endTime}
            />
            <FieldError id="activity-end-error">{errors.endTime}</FieldError>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <AdminLabel>最大参与人数</AdminLabel>
            <AdminInput
              type="number"
              name="maxParticipants"
              value={formData.maxParticipants}
              onChange={(e) => setField('maxParticipants', e.target.value)}
              placeholder="0 表示不限…"
              min={0}
              invalid={!!errors.maxParticipants}
              aria-describedby={errors.maxParticipants ? 'activity-max-participants-error' : undefined}
            />
            <FieldError id="activity-max-participants-error">{errors.maxParticipants}</FieldError>
            <AdminHint>0 或不填表示不限</AdminHint>
          </div>
          <div>
            <AdminLabel>每人每日票数</AdminLabel>
            <AdminInput
              type="number"
              name="votesPerDay"
              value={formData.votesPerDay}
              onChange={(e) => setField('votesPerDay', e.target.value)}
              min={1}
              max={50}
              invalid={!!errors.votesPerDay}
              aria-describedby={errors.votesPerDay ? 'activity-votes-error' : undefined}
            />
            <FieldError id="activity-votes-error">{errors.votesPerDay}</FieldError>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <AdminLabel>每人作品上限</AdminLabel>
            <AdminInput
              type="number"
              name="maxSubmissions"
              value={formData.maxSubmissions}
              onChange={(e) => setField('maxSubmissions', e.target.value)}
              min={1}
              max={10}
              invalid={!!errors.maxSubmissions}
              aria-describedby={errors.maxSubmissions ? 'activity-max-submissions-error' : undefined}
            />
            <FieldError id="activity-max-submissions-error">{errors.maxSubmissions}</FieldError>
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
            name="rules"
            value={formData.rules}
            onChange={(e) => setField('rules', e.target.value)}
            placeholder="请输入活动规则…"
            rows={3}
          />
        </div>

        <div>
          <AdminLabel>奖品设置</AdminLabel>
          <AdminTextarea
            name="prizes"
            value={formData.prizes}
            onChange={(e) => setField('prizes', e.target.value)}
            placeholder="请输入奖品设置…"
            rows={3}
          />
        </div>

        <AdminCheckbox
          checked={formData.publishNow}
          onChange={(checked) => setField('publishNow', checked)}
        >
          创建后立即发布
        </AdminCheckbox>

        <div className="flex gap-4">
          <AdminButton type="submit" variant="secondary" disabled={loading} loading={loading}>
            {loading ? '提交中…' : '创建活动'}
          </AdminButton>
          <Link to="/admin/activities" className={adminButtonClass({ variant: 'outline' })}>
            取消
          </Link>
        </div>
      </form>
      {unsavedDialog}
    </div>
  );
};
