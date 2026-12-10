import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ICON_SIZE, iconStroke } from '../../styles/iconSize';
import { AdminButton } from './adminButton';

const chevronProps = {
  size: ICON_SIZE.inline,
  strokeWidth: iconStroke(ICON_SIZE.inline),
  'aria-hidden': true as const,
};

interface PaginationProps {
  /** 当前页码（从 1 开始） */
  currentPage: number;
  /** 总记录数 */
  total: number;
  /** 每页条数 */
  pageSize: number;
  /** 翻页回调，参数为目标页码 */
  onPageChange: (page: number) => void;
}

/**
 * 后台通用分页：与列表工具栏同款 AdminButton。
 */
export function Pagination({ currentPage, total, pageSize, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize);

  const pageNumbers = useMemo<number[]>(() => {
    if (totalPages <= 0) return [];
    if (totalPages === 1) return [1];
    const len = Math.min(totalPages, 5);
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      if (totalPages <= 5) {
        result.push(i + 1);
      } else if (currentPage <= 3) {
        result.push(i + 1);
      } else if (currentPage >= totalPages - 2) {
        result.push(totalPages - 4 + i);
      } else {
        result.push(currentPage - 2 + i);
      }
    }
    return result;
  }, [currentPage, totalPages]);

  if (total <= 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, total);

  return (
    <div className="px-6 py-4 border-t border-border-light">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-brown-secondary tabular-nums">
          显示第 <span className="font-medium text-brown">{start}</span> 到{' '}
          <span className="font-medium text-brown">{end}</span> 条，共{' '}
          <span className="font-medium text-brown">{total.toLocaleString()}</span> 条
        </div>
        <nav className="inline-flex items-center gap-1" aria-label="分页">
          <AdminButton
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            aria-label="上一页"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            className="min-w-9 px-2"
          >
            <ChevronLeft {...chevronProps} />
          </AdminButton>

          {/* 移动端：紧凑「当前 / 总页」 */}
          <p
            className="min-w-[4.5rem] rounded-sm bg-soft px-3 py-1.5 text-center text-sm tabular-nums text-brown-secondary sm:hidden"
            aria-live="polite"
          >
            <span className="font-semibold text-secondary-dark">{currentPage}</span>
            <span className="mx-1 text-brown-light">/</span>
            <span>{totalPages}</span>
          </p>

          {/* 桌面端：页码按钮 */}
          <div className="hidden items-center gap-1 sm:inline-flex" role="list">
            {pageNumbers.map((pageNum) => (
              <AdminButton
                key={pageNum}
                type="button"
                variant={pageNum === currentPage ? 'secondary' : 'outline'}
                size="sm"
                aria-label={`第 ${pageNum} 页`}
                aria-current={pageNum === currentPage ? 'page' : undefined}
                onClick={() => onPageChange(pageNum)}
                className="min-w-9 px-3 tabular-nums"
              >
                {pageNum}
              </AdminButton>
            ))}
          </div>

          <AdminButton
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            aria-label="下一页"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            className="min-w-9 px-2"
          >
            <ChevronRight {...chevronProps} />
          </AdminButton>
        </nav>
      </div>
    </div>
  );
}
