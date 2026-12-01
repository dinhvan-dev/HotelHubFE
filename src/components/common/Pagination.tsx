import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/classNames';

export interface PaginationProps {
  currentPage: number; // 0-indexed (khớp với Spring Boot Pageable)
  totalPages: number;
  totalElements?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalElements,
  pageSize = 20,
  onPageChange,
  className = '',
}) => {
  if (totalPages <= 1 && (!totalElements || totalElements <= pageSize)) {
    return null;
  }

  // Chuyển sang 1-indexed để hiển thị UI
  const displayPage = currentPage + 1;

  // Tính toán khoảng hiển thị "Hiển thị X - Y trên tổng Z"
  const startItem = totalElements ? currentPage * pageSize + 1 : undefined;
  const endItem = totalElements ? Math.min((currentPage + 1) * pageSize, totalElements) : undefined;

  // Thuật toán hiển thị số trang với dấu ...
  const generatePageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (displayPage > 3) pages.push('...');

      const start = Math.max(2, displayPage - 1);
      const end = Math.min(totalPages - 1, displayPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (displayPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-2 select-none',
        className
      )}
    >
      {totalElements !== undefined && (
        <div className="text-xs text-slate-500">
          Hiển thị <span className="font-semibold text-slate-700">{startItem}</span> -{' '}
          <span className="font-semibold text-slate-700">{endItem}</span> trên tổng số{' '}
          <span className="font-semibold text-slate-700">{totalElements}</span> kết quả
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(0, currentPage - 1))}
          disabled={currentPage <= 0}
          className="px-2.5 py-1.5"
          aria-label="Trang trước"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-1">
          {generatePageNumbers().map((p, idx) => {
            if (p === '...') {
              return (
                <span key={`ellipsis-${idx}`} className="px-2 text-slate-400 text-xs">
                  ...
                </span>
              );
            }

            const pageNum = Number(p);
            const isActive = pageNum === displayPage;

            return (
              <button
                key={`page-${p}`}
                onClick={() => onPageChange(pageNum - 1)}
                className={cn(
                  'w-8 h-8 rounded-lg text-xs font-semibold transition-all flex items-center justify-center cursor-pointer',
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                )}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
          disabled={currentPage >= totalPages - 1}
          className="px-2.5 py-1.5"
          aria-label="Trang tiếp theo"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
