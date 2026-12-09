import type { SystemId } from '../../types/anatomy';
import { getSystemById } from '../../data/anatomyRepository';
import { SystemIcon } from './SystemIcon';

interface SystemBadgeProps {
  systemId: SystemId;
  label?: string;
  showIcon?: boolean;
  variant?: 'light' | 'dark';
}

export function SystemBadge({
  systemId,
  label,
  showIcon = false,
  variant = 'light',
}: SystemBadgeProps) {
  const sys = getSystemById(systemId);
  const displayLabel = label || sys?.name || systemId;
  const dotColor = sys?.color || '#1976D2';

  if (variant === 'dark') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white">
        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
        {showIcon && sys && <SystemIcon iconName={sys.iconName} className="h-3 w-3 text-[#93C5FD]" />}
        <span>{displayLabel}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1976D2]/20 bg-[#E8F2FC]/75 px-2.5 py-1 text-[11px] font-semibold text-[#101C2C]">
      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
      {showIcon && sys && <SystemIcon iconName={sys.iconName} className="h-3 w-3 text-[#1976D2]" />}
      <span>{displayLabel}</span>
    </span>
  );
}
