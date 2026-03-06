import type { HTMLAttributes, ReactNode } from 'react';

type AppCardProps = HTMLAttributes<HTMLDivElement> & {
  className?: string;
  children: ReactNode;
};

export default function AppCard({ className = '', children, ...rest }: AppCardProps) {
  const base =
    'rounded-[26px] border border-slate-200 bg-white text-slate-900 shadow-[0_24px_60px_rgba(15,23,42,0.12)]';

  return (
    <div className={`${base} ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}
