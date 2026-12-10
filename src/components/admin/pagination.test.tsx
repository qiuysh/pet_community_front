import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Pagination } from './pagination';

describe('后台分页 Pagination', () => {
  it('无数据时不渲染', () => {
    const { container } = render(
      <Pagination currentPage={1} total={0} pageSize={20} onPageChange={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('单页有数据时仍显示分页条与总数', () => {
    const { container } = render(
      <Pagination currentPage={1} total={5} pageSize={20} onPageChange={vi.fn()} />,
    );
    expect(screen.getByRole('navigation', { name: '分页' })).toBeInTheDocument();
    expect(container.textContent).toContain('共 5 条');
    expect(screen.getByRole('button', { name: '第 1 页' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '上一页' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '下一页' })).toBeDisabled();
  });

  it('多页时翻页回调正确', () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={1} total={25} pageSize={20} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: '下一页' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
