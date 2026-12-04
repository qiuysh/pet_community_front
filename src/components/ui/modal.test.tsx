import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from './modal';

describe('Modal', () => {
  it('renders title and body when open', () => {
    render(
      <Modal open title="确认" onClose={vi.fn()} footer={null}>
        内容区
      </Modal>
    );
    expect(screen.getByText('确认')).toBeInTheDocument();
    expect(screen.getByText('内容区')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    const { container } = render(
      <Modal open={false} title="隐藏" onClose={vi.fn()}>
        x
      </Modal>
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('calls onClose from default footer', () => {
    const onClose = vi.fn();
    render(
      <Modal open title="提示" onClose={onClose}>
        hi
      </Modal>
    );
    const closeButtons = screen.getAllByRole('button', { name: '关闭' });
    fireEvent.click(closeButtons[closeButtons.length - 1]);
    expect(onClose).toHaveBeenCalled();
  });

  it('后台弹层 portal 到 body 后仍自带 admin-scope（内部控件聚焦青竹）', () => {
    render(
      <Modal open title="后台确认" onClose={vi.fn()} tone="secondary" footer={null}>
        内容
      </Modal>
    );
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    // HeroUI 把 Backdrop/Dialog portal 到 body，跳出 AdminLayout 的 .admin-scope，
    // 故弹层自身必须带作用域，否则内部控件焦点环会回退到蜜桃。
    expect(dialog!.classList.contains('admin-scope')).toBe(true);
  });

  it('前台弹层不加 admin-scope（焦点环保持蜜桃）', () => {
    render(
      <Modal open title="前台确认" onClose={vi.fn()} footer={null}>
        内容
      </Modal>
    );
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog!.classList.contains('admin-scope')).toBe(false);
  });
});
