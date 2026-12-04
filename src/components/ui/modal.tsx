import type { ReactNode } from 'react';
import { Modal as HeroModal } from '@heroui/react/modal';
import { Button } from './button';
import { useOverlayState } from './useOverlayState';
import { useMediaQuery } from '../../hooks/useMediaQuery';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** 点击遮罩是否关闭，默认 true */
  dismissable?: boolean;
  /**
   * 关闭按钮 focus ring 色调。默认 primary（蜜桃）；后台弹层用 secondary（青竹）。
   */
  tone?: 'primary' | 'secondary';
  /**
   * 弹出位置。默认按设备自适应：移动端贴底（Sheet 手感），桌面端居中。
   * 显式传入时以传入值为准。
   */
  placement?: 'auto' | 'top' | 'center' | 'bottom';
}

const sizeMap = {
  sm: 'sm' as const,
  md: 'md' as const,
  lg: 'lg' as const,
};

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  className = '',
  dismissable = true,
  tone = 'primary',
  placement,
}: ModalProps) {
  const state = useOverlayState({
    isOpen: open,
    onOpenChange: (next) => {
      if (!next) onClose();
    },
  });
  // 断点值须与 _variables.scss / global.scss 的 768px 保持一致
  const isMobile = useMediaQuery('(max-width: 768px)');
  const resolvedPlacement = placement ?? (isMobile ? 'bottom' : 'center');

  if (!open && !state.isOpen) {
    return null;
  }

  return (
    <HeroModal state={state}>
      {/* DialogTrigger 需要可按压子节点；受控场景用隐藏且不可聚焦的 trigger 满足要求。
          可聚焦元素不能带 aria-hidden，故用 tabIndex=-1 移出 Tab 序列而非 aria-hidden。 */}
      <HeroModal.Trigger className="sr-only" tabIndex={-1}>
        <span />
      </HeroModal.Trigger>
      <HeroModal.Backdrop isDismissable={dismissable} variant="blur">
        <HeroModal.Container size={sizeMap[size]} placement={resolvedPlacement}>
          <HeroModal.Dialog
            className={[
              'rounded-md shadow-medium bg-white overscroll-contain',
              // 弹层 portal 到 body，跳出外层 .admin-scope；后台弹层自带作用域，
              // 让内部控件（含 HeroUI 内建焦点环与全局 outline）统一青竹，前台不变。
              tone === 'secondary' ? 'admin-scope' : '',
              className,
            ].join(' ')}
          >
            <HeroModal.CloseTrigger
              aria-label="关闭"
              className={[
                // HeroUI 默认 text-muted 映射到本项目浅灰底色，X 几乎看不见
                '!bg-transparent !text-brown-secondary',
                'hover:!bg-soft hover:!text-brown',
                'data-[hovered=true]:!bg-soft data-[hovered=true]:!text-brown',
                'focus-visible:!ring-2',
                tone === 'secondary'
                  ? 'focus-visible:!ring-secondary/30'
                  : 'focus-visible:!ring-primary/30',
              ].join(' ')}
            />
            {title ? (
              <HeroModal.Header>
                <HeroModal.Heading className="page-section-title">
                  {title}
                </HeroModal.Heading>
              </HeroModal.Header>
            ) : null}
            <HeroModal.Body className="text-brown-secondary">{children}</HeroModal.Body>
            {footer !== undefined ? (
              <HeroModal.Footer>{footer}</HeroModal.Footer>
            ) : (
              <HeroModal.Footer>
                <Button variant="ghost" onClick={onClose}>
                  关闭
                </Button>
              </HeroModal.Footer>
            )}
          </HeroModal.Dialog>
        </HeroModal.Container>
      </HeroModal.Backdrop>
    </HeroModal>
  );
}
