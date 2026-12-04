import { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { ICON_SIZE, iconStroke } from '../../styles/iconSize';
import { useAdminSettings } from '../../hooks/useAdminSettings';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { UpdateSiteConfigRequest, UpdateAuditConfigRequest } from '../../types/admin';
import { AdminInput, AdminLabel, AdminTextarea } from '../../components/admin/adminField';
import { AdminButton } from '../../components/admin/adminButton';
import { AdminTabs } from '../../components/admin/adminTabs';
import { AdminSwitch } from '../../components/admin/adminSwitch';
import { AdminPageHeader } from '../../components/admin/adminFilterToolbar';
import { FieldError } from '../../components/ui';
import { adminUi } from '../../styles/adminUi';
import { useAdminTabQuery } from '../../hooks/useAdminTabQuery';
import { useFormErrors, type FormErrors } from '../../hooks/useFormErrors';
import { validators, validateForm } from '../../utils/validators';
import { applySiteConfig } from '../../stores/siteConfigStore';

const SITE_FIELDS = ['siteName', 'siteLogo', 'siteDescription', 'siteICP'] as const;

type TabType = 'site' | 'audit';
const SETTINGS_TABS = ['site', 'audit'] as const;

export function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useAdminTabQuery<TabType>('site', SETTINGS_TABS);
  const [isSaving, setIsSaving] = useState(false);
  const [siteForm, setSiteForm] = useState<UpdateSiteConfigRequest>({
    siteName: '',
    siteLogo: '',
    siteDescription: '',
    siteICP: '',
  });
  const [auditForm, setAuditForm] = useState<UpdateAuditConfigRequest>({
    autoAuditEnabled: false,
    sensitiveFilterEnabled: false,
  });
  const { errors, showErrors, clearError, formRef } = useFormErrors(SITE_FIELDS);

  const {
    siteConfig,
    auditConfig,
    loading,
    error,
    fetchSiteConfig,
    handleUpdateSiteConfig,
    fetchAuditConfig,
    handleUpdateAuditConfig,
    setError,
  } = useAdminSettings();

  useEffect(() => {
    if (activeTab === 'site') {
      fetchSiteConfig();
    } else if (activeTab === 'audit') {
      fetchAuditConfig();
    }
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  useEffect(() => {
    if (siteConfig) {
      setSiteForm({
        siteName: siteConfig.siteName || '',
        siteLogo: siteConfig.siteLogo || '',
        siteDescription: siteConfig.siteDescription || '',
        siteICP: siteConfig.siteICP || '',
      });
    }
  }, [siteConfig]);

  useEffect(() => {
    if (auditConfig) {
      setAuditForm({
        autoAuditEnabled: auditConfig.autoAuditEnabled,
        sensitiveFilterEnabled: auditConfig.sensitiveFilterEnabled,
      });
    }
  }, [auditConfig]);

  const siteDirty = useMemo(() => {
    if (!siteConfig) return false;
    return (
      siteForm.siteName !== (siteConfig.siteName || '') ||
      siteForm.siteLogo !== (siteConfig.siteLogo || '') ||
      siteForm.siteDescription !== (siteConfig.siteDescription || '') ||
      siteForm.siteICP !== (siteConfig.siteICP || '')
    );
  }, [siteConfig, siteForm]);

  const auditDirty = useMemo(() => {
    if (!auditConfig) return false;
    return (
      auditForm.autoAuditEnabled !== auditConfig.autoAuditEnabled ||
      auditForm.sensitiveFilterEnabled !== auditConfig.sensitiveFilterEnabled
    );
  }, [auditConfig, auditForm]);

  const unsavedDialog = useUnsavedChanges(
    ((activeTab === 'site' && siteDirty) || (activeTab === 'audit' && auditDirty)) && !isSaving && !loading,
  );

  const handleSiteSubmit = async () => {
    const rules = {
      siteName: [validators.required('请输入网站名称'), validators.maxLength(100, '网站名称最多100个字符')],
      siteLogo: [validators.url('网站LOGO必须是有效的 http/https 地址')],
      siteDescription: [validators.maxLength(500, '网站描述最多500个字符')],
      siteICP: [validators.maxLength(50, 'ICP备案号最多50个字符')],
    };
    const formErrors = validateForm(siteForm, rules) as FormErrors<(typeof SITE_FIELDS)[number]>;
    if (Object.keys(formErrors).length > 0) {
      showErrors(formErrors);
      return;
    }

    setIsSaving(true);
    const success = await handleUpdateSiteConfig(siteForm);
    setIsSaving(false);
    if (success) {
      // 同步全局站点配置：页签标题 / Header / 侧栏站点名立即刷新，无需重载
      applySiteConfig(siteForm);
      setError('网站配置更新成功');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleAuditSubmit = async () => {
    setIsSaving(true);
    const success = await handleUpdateAuditConfig(auditForm);
    setIsSaving(false);
    if (success) {
      setError('审核配置更新成功');
      setTimeout(() => setError(null), 3000);
    }
  };

  return (
    <div className={adminUi.page}>
      {unsavedDialog}
      <AdminPageHeader
        title="站点配置"
        description="配置站点信息与内容审核规则"
        tabs={
          <AdminTabs
            aria-label="系统设置分区"
            items={[
              { key: 'site', label: '网站配置' },
              { key: 'audit', label: '审核配置' },
            ]}
            selectedKey={activeTab}
            onSelectionChange={(key) => setActiveTab(key as TabType)}
          />
        }
      />

      {error && (
        <div
          className={`mb-6 mx-6 px-4 py-3 rounded-md text-sm ${
            error.includes('成功')
              ? 'bg-success/10 border border-success/20 text-success-text'
              : 'bg-error/10 border border-error/20 text-error-text'
          }`}
          role="status"
          aria-live="polite"
        >
          {error}
        </div>
      )}

      <div className="px-6 py-6">
        {activeTab === 'site' && (
          <form
            ref={formRef}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void handleSiteSubmit();
            }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <AdminLabel htmlFor="site-name" required>网站名称</AdminLabel>
                <AdminInput
                  id="site-name"
                  name="siteName"
                  type="text"
                  value={siteForm.siteName}
                  onChange={(e) => {
                    setSiteForm({ ...siteForm, siteName: e.target.value });
                    clearError('siteName');
                  }}
                  placeholder="请输入网站名称…"
                  autoComplete="off"
                  invalid={!!errors.siteName}
                  aria-describedby={errors.siteName ? 'site-name-error' : undefined}
                />
                <FieldError id="site-name-error">{errors.siteName}</FieldError>
              </div>
              <div>
                <AdminLabel htmlFor="site-logo">网站LOGO URL</AdminLabel>
                <AdminInput
                  id="site-logo"
                  name="siteLogo"
                  type="url"
                  value={siteForm.siteLogo}
                  onChange={(e) => {
                    setSiteForm({ ...siteForm, siteLogo: e.target.value });
                    clearError('siteLogo');
                  }}
                  placeholder="https://example.com/logo.png…"
                  autoComplete="off"
                  invalid={!!errors.siteLogo}
                  aria-describedby={errors.siteLogo ? 'site-logo-error' : undefined}
                />
                <FieldError id="site-logo-error">{errors.siteLogo}</FieldError>
              </div>
              <div className="md:col-span-2">
                <AdminLabel htmlFor="site-description">网站描述</AdminLabel>
                <AdminTextarea
                  id="site-description"
                  name="siteDescription"
                  value={siteForm.siteDescription}
                  onChange={(e) => {
                    setSiteForm({ ...siteForm, siteDescription: e.target.value });
                    clearError('siteDescription');
                  }}
                  rows={3}
                  placeholder="请输入网站描述…"
                  invalid={!!errors.siteDescription}
                  aria-describedby={errors.siteDescription ? 'site-description-error' : undefined}
                />
                <FieldError id="site-description-error">{errors.siteDescription}</FieldError>
              </div>
              <div>
                <AdminLabel htmlFor="site-icp">ICP备案号</AdminLabel>
                <AdminInput
                  id="site-icp"
                  name="siteICP"
                  type="text"
                  value={siteForm.siteICP}
                  onChange={(e) => {
                    setSiteForm({ ...siteForm, siteICP: e.target.value });
                    clearError('siteICP');
                  }}
                  placeholder="请输入ICP备案号…"
                  autoComplete="off"
                  spellCheck={false}
                  invalid={!!errors.siteICP}
                  aria-describedby={errors.siteICP ? 'site-icp-error' : undefined}
                />
                <FieldError id="site-icp-error">{errors.siteICP}</FieldError>
              </div>
            </div>

            <div className="flex justify-end">
              <AdminButton
                type="submit"
                variant="secondary"
                disabled={isSaving || loading}
                loading={isSaving}
              >
                {isSaving ? '保存中…' : '保存配置'}
              </AdminButton>
            </div>
          </form>
        )}

        {activeTab === 'audit' && (
          <div className="space-y-6">
            <div className="bg-soft rounded-md p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-md bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck
                      size={ICON_SIZE.nav}
                      strokeWidth={iconStroke(ICON_SIZE.nav)}
                      className="text-secondary-dark"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h2 className={adminUi.sectionTitle}>自动审核</h2>
                    <p className="text-sm text-brown-muted mt-1">开启后，用户发布的内容将自动通过审核</p>
                  </div>
                </div>
                <AdminSwitch
                  aria-label="自动审核"
                  checked={auditForm.autoAuditEnabled}
                  onChange={(autoAuditEnabled) => setAuditForm({ ...auditForm, autoAuditEnabled })}
                />
              </div>
            </div>

            <div className="bg-soft rounded-md p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-md bg-warning/10 flex items-center justify-center flex-shrink-0">
                    <AlertTriangle
                      size={ICON_SIZE.nav}
                      strokeWidth={iconStroke(ICON_SIZE.nav)}
                      className="text-warning-text"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h2 className={adminUi.sectionTitle}>敏感词过滤</h2>
                    <p className="text-sm text-brown-muted mt-1">开启后，用户发布的内容将进行敏感词过滤</p>
                  </div>
                </div>
                <AdminSwitch
                  aria-label="敏感词过滤"
                  checked={auditForm.sensitiveFilterEnabled}
                  onChange={(sensitiveFilterEnabled) => setAuditForm({ ...auditForm, sensitiveFilterEnabled })}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <AdminButton
                type="button"
                variant="secondary"
                onClick={handleAuditSubmit}
                disabled={isSaving || loading}
                loading={isSaving}
              >
                {isSaving ? '保存中…' : '保存配置'}
              </AdminButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
