import { X } from 'lucide-react';
import { type HTMLAttributes, type ReactNode, useId } from 'react';
import AppButton from './AppButton';
import AppCard from './AppCard';

export type AppPanelSize = 'compact' | 'regular' | 'detail' | 'wide' | 'full';

const PANEL_SIZE_CLASSNAME: Record<AppPanelSize, string> = {
  compact: 'w-full sm:w-[20rem] max-w-[92vw]',
  regular: 'w-full sm:w-[22rem] max-w-[92vw]',
  detail: 'w-full sm:w-[24rem] max-w-[92vw]',
  wide: 'w-full sm:w-[26rem] max-w-[94vw]',
  full: 'w-full max-w-[94vw]',
};

export const appPanelSectionClassName =
  'rounded-[22px] border border-slate-200 bg-slate-50 shadow-sm';

export const appPanelListRowClassName =
  'w-full rounded-2xl px-3 py-2 text-left transition-colors hover:bg-slate-100 active:bg-slate-200';

export const appPanelSecondaryButtonClassName =
  'bg-slate-100 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200';

export const appPanelPrimaryButtonClassName =
  'bg-blue-600 text-white shadow-sm hover:bg-blue-700';

export const appPanelBadgeClassName =
  'inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1 text-xs text-slate-600 ring-1 ring-slate-200';

interface AppPanelProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose?: () => void;
  size?: AppPanelSize;
  bodyClassName?: string;
  headerClassName?: string;
  headerAccessory?: ReactNode;
  closeLabel?: string;
  ariaLabel?: string;
  role?: 'dialog' | 'region';
  modal?: boolean;
  showGrabber?: boolean;
}

export function AppPanel({
  title,
  subtitle,
  icon,
  onClose,
  size = 'regular',
  bodyClassName = 'flex-1 min-h-0 p-4',
  headerClassName = '',
  headerAccessory,
  closeLabel = '关闭',
  ariaLabel,
  role = 'dialog',
  modal = false,
  showGrabber = true,
  className = '',
  children,
  ...rest
}: AppPanelProps) {
  const titleId = useId();
  const subtitleId = useId();

  return (
    <AppCard
      role={role}
      aria-modal={role === 'dialog' ? modal : undefined}
      aria-labelledby={ariaLabel ? undefined : titleId}
      aria-label={ariaLabel}
      aria-describedby={subtitle ? subtitleId : undefined}
      className={`relative overflow-hidden flex flex-col ${PANEL_SIZE_CLASSNAME[size]} ${className}`.trim()}
      {...rest}
    >
      {showGrabber && (
        <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center">
          <div className="h-1 w-10 rounded-full bg-slate-300" />
        </div>
      )}

      <div
        className={`relative flex items-start gap-3 border-b border-black/[0.06] px-4 ${showGrabber ? 'pt-5 pb-3' : 'py-3'} ${headerClassName}`.trim()}
      >
        {icon ? (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 shadow-sm ring-1 ring-slate-200">
            {icon}
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <div id={titleId} className="text-[15px] font-semibold tracking-[-0.01em] text-slate-900">
            {title}
          </div>
          {subtitle ? (
            <div id={subtitleId} className="mt-0.5 text-xs text-slate-500">
              {subtitle}
            </div>
          ) : null}
        </div>

        {headerAccessory ? <div className="shrink-0">{headerAccessory}</div> : null}

        {onClose ? (
          <AppButton
            onClick={onClose}
            aria-label={closeLabel}
            title={closeLabel}
            className={`h-9 w-9 shrink-0 p-0 ${appPanelSecondaryButtonClassName}`}
          >
            <X className="h-4 w-4" />
          </AppButton>
        ) : null}
      </div>

      <div className={bodyClassName}>{children}</div>
    </AppCard>
  );
}

export default AppPanel;
