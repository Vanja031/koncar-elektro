'use client';

import { useMemo, useTransition, type MouseEvent, type ReactNode } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Props = {
  page: number;
  totalPages: number;
  isFetching?: boolean;
  /** In-page change, used when the listing is filtered or sorted (no own URL). */
  onPageChange: (page: number) => void;
  /**
   * URL of each page of the plain listing. When set, pages are real `<a href>`
   * links so Google can reach products beyond page 1 (SEO T-07).
   */
  hrefFor?: (page: number) => string;
};

const boxClass = 'w-9 h-9 border rounded flex items-center justify-center text-sm font-medium';

/** Same path regardless of the trailing slash. */
const samePath = (a: string, b: string) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '');

export const CatalogPagination = ({
  page,
  totalPages,
  isFetching = false,
  onPageChange,
  hrefFor,
}: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const busy = isFetching || isPending;

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = new Set([1, totalPages, page, page - 1, page + 1]);
    return [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  }, [totalPages, page]);

  if (totalPages <= 1) return null;

  const renderPage = (target: number, className: string, content: ReactNode, label?: string) => {
    const current = target === page && !label;
    const disabled = target < 1 || target > totalPages;

    if (hrefFor && !disabled) {
      const href = hrefFor(target);
      const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
        // Let the browser handle "open in new tab" and similar.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        if (busy) return;
        // Filters were cleared on /page/n/: the URL already matches, only state differs.
        if (samePath(href, pathname)) onPageChange(target);
        else startTransition(() => router.push(href));
      };
      return (
        <NextLink
          href={href}
          prefetch={false}
          onClick={handleClick}
          className={className}
          aria-label={label}
          aria-current={current ? 'page' : undefined}
        >
          {content}
        </NextLink>
      );
    }

    return (
      <button
        type="button"
        disabled={disabled || busy}
        onClick={() => onPageChange(target)}
        className={`${className} disabled:pointer-events-none ${label ? 'disabled:opacity-40' : ''}`}
        aria-label={label}
        aria-current={current ? 'page' : undefined}
      >
        {content}
      </button>
    );
  };

  const arrowClass = `${boxClass} border-border hover:bg-secondary`;

  return (
    <nav
      className={`flex items-center justify-center gap-2 mt-10 flex-wrap transition-opacity ${
        isPending ? 'opacity-50' : ''
      }`}
      aria-label="Paginacija"
      aria-busy={isPending}
    >
      {renderPage(page - 1, arrowClass, <ChevronLeft className="w-4 h-4" />, 'Prethodna strana')}
      {pageNumbers.map((pageNum, index) => {
        const prev = pageNumbers[index - 1];
        const showEllipsis = prev != null && pageNum - prev > 1;
        return (
          <span key={pageNum} className="flex items-center gap-2">
            {showEllipsis && <span className="px-1 text-muted-foreground">…</span>}
            {renderPage(
              pageNum,
              `${boxClass} ${
                pageNum === page
                  ? 'bg-primary text-white border-primary'
                  : 'border-border hover:bg-secondary'
              }`,
              pageNum,
            )}
          </span>
        );
      })}
      {renderPage(page + 1, arrowClass, <ChevronRight className="w-4 h-4" />, 'Sledeća strana')}
    </nav>
  );
};
