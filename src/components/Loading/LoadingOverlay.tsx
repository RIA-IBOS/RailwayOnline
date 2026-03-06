/**
 * 加载进度提示组件
 * 显示数据加载进度
 */

import { Check, X, Loader2 } from 'lucide-react';
import { useLoadingStore } from '@/store/loadingStore';
import AppCard from '@/components/ui/AppCard';

export function LoadingOverlay() {
  const { isLoading, stages, initialized } = useLoadingStore();

  if (!isLoading && initialized) {
    return null;
  }

  const completedCount = stages.filter(
    (s) => s.status === 'success' || s.status === 'error'
  ).length;
  const progress = stages.length > 0 ? (completedCount / stages.length) * 100 : 0;
  const activeStage = stages.find((stage) => stage.status === 'loading');
  const progressLabel = `${completedCount}/${stages.length || 0} 个阶段已完成`;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loading-overlay-title"
      aria-describedby="loading-overlay-description"
    >
      <AppCard className="w-[22rem] max-w-[92vw] p-6">
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          正在加载数据，{progressLabel}。{activeStage ? `当前阶段：${activeStage.label}` : ''}
        </div>

        <div className="mb-4 text-center">
          <h2 id="loading-overlay-title" className="text-lg font-semibold text-slate-900">
            RIA 铁路在线地图
          </h2>
          <p id="loading-overlay-description" className="mt-1 text-sm text-slate-500">
            正在加载数据，请稍候…
          </p>
        </div>

        <div
          className="mb-4 overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-labelledby="loading-overlay-title"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-valuetext={progressLabel}
        >
          <div
            className="h-2 rounded-full bg-blue-500 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="space-y-2" aria-live="polite" aria-atomic="false">
          {stages.map((stage) => (
            <div key={stage.name} className="flex items-center gap-2 text-sm">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                {stage.status === 'pending' && (
                  <div className="h-4 w-4 rounded-full border-2 border-slate-300" />
                )}
                {stage.status === 'loading' && (
                  <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                )}
                {stage.status === 'success' && (
                  <Check className="h-5 w-5 text-green-500" />
                )}
                {stage.status === 'error' && (
                  <X className="h-5 w-5 text-red-500" />
                )}
              </div>

              <span
                className={`flex-1 ${
                  stage.status === 'loading'
                    ? 'font-medium text-blue-600'
                    : stage.status === 'success'
                    ? 'text-green-600'
                    : stage.status === 'error'
                    ? 'text-red-600'
                    : 'text-slate-400'
                }`}
              >
                {stage.label}
              </span>

              <span className="text-xs text-slate-400">
                {stage.status === 'loading' && '加载中'}
                {stage.status === 'success' && '完成'}
                {stage.status === 'error' && (stage.message || '失败')}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          数据来自 GitHub，如加载较慢请耐心等待。
        </p>
      </AppCard>
    </div>
  );
}

export default LoadingOverlay;
