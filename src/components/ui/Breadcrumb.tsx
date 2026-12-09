import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#586A80]">
        <li>
          <Link
            to="/beranda"
            className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 hover:bg-white hover:text-[#1976D2] transition-colors focus-visible:outline-2 focus-visible:outline-[#1976D2]"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Beranda</span>
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="rounded-md px-1.5 py-1 hover:bg-white hover:text-[#1976D2] transition-colors focus-visible:outline-2 focus-visible:outline-[#1976D2]"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="font-medium text-[#253448] px-1.5 py-1" aria-current="page">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
