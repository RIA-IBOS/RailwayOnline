/**
 * 设置面板组件
 * 显示缓存状态、PWA 状态等信息
 */

import { useState, useEffect } from 'react';
import { RefreshCw, Trash2, Database, Smartphone, CheckCircle, AlertCircle, Loader2, Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

import { useDataStore } from '@/store/dataStore';
import { useLoadingStore } from '@/store/loadingStore';
import AppButton from '@/components/ui/AppButton';
import AppPanel, {
  appPanelBadgeClassName,
  appPanelPrimaryButtonClassName,
  appPanelSecondaryButtonClassName,
  appPanelSectionClassName,
} from '@/components/ui/AppPanel';

interface SettingsPanelProps {
  onClose: () => void;
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { cacheInfo, clearCache, forceRefresh, updateCacheInfo } = useDataStore();
  const { startLoading, updateStage, finishLoading } = useLoadingStore();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pwaStatus, setPwaStatus] = useState<{
    isInstalled: boolean;
    canInstall: boolean;
    swActive: boolean;
  }>({
    isInstalled: false,
    canInstall: false,
    swActive: false,
  });
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    const checkSW = async () => {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        setPwaStatus(prev => ({
          ...prev,
          swActive: !!registration?.active,
        }));
      }
    };
    checkSW();

    setPwaStatus(prev => ({
      ...prev,
      isInstalled,
    }));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setPwaStatus(prev => ({
        ...prev,
        canInstall: true,
      }));
    };

    const handleAppInstalled = () => {
      setPwaStatus(prev => ({
        ...prev,
        isInstalled: true,
        canInstall: false,
      }));
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    updateCacheInfo();

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [updateCacheInfo]);

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (timestamp: number | null): string => {
    if (!timestamp) return '从未';
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getNextUpdateText = (): string => {
    if (!cacheInfo.nextUpdate) return '需要更新';
    const now = Date.now();
    const diff = cacheInfo.nextUpdate - now;
    if (diff <= 0) return '已过期';
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    if (days > 0) return `${days} 天后`;
    return `${hours} 小时后`;
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);

    startLoading([
      { name: 'bureaus', label: '铁路局配置' },
      { name: 'zth-railway', label: '零洲铁路数据' },
      { name: 'zth-rmp', label: '零洲 RMP 数据' },
      { name: 'zth-landmark', label: '零洲地标数据' },
      { name: 'houtu-railway', label: '后土洲铁路数据' },
      { name: 'houtu-rmp', label: '后土洲 RMP 数据' },
      { name: 'houtu-landmark', label: '后土洲地标数据' },
      { name: 'naraku-railway', label: '奈落洲铁路数据' },
      { name: 'naraku-landmark', label: '奈落洲地标数据' },
      { name: 'eden-railway', label: '伊甸铁路数据' },
      { name: 'eden-landmark', label: '伊甸地标数据' },
    ]);

    await forceRefresh((stage, status) => {
      updateStage(stage, status);
    });

    setTimeout(() => {
      finishLoading();
      setIsRefreshing(false);
    }, 500);
  };

  const handleClearCache = () => {
    if (confirm('确定要清除所有缓存数据吗？下次打开时需要重新加载。')) {
      clearCache();
      updateCacheInfo();
    }
  };

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;

    setIsInstalling(true);
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setPwaStatus(prev => ({
          ...prev,
          isInstalled: true,
          canInstall: false,
        }));
      }
    } finally {
      setIsInstalling(false);
      setDeferredPrompt(null);
    }
  };

  return (
    <AppPanel
      title="设置"
      subtitle="缓存、PWA 与数据状态"
      size="regular"
      onClose={onClose}
      bodyClassName="flex-1 min-h-0 overflow-y-auto p-4 space-y-4"
    >
      <section className={`${appPanelSectionClassName} p-4 space-y-3`}>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Database className="h-4 w-4" />
          <span>数据缓存</span>
          <span className={`${appPanelBadgeClassName} ml-auto`}>
            {cacheInfo.isStale ? '待更新' : '已缓存'}
          </span>
        </div>

        <div className="space-y-2 text-sm">
          <StatRow label="状态">
            <span className={`inline-flex items-center gap-1 ${cacheInfo.isStale ? 'text-orange-600' : 'text-green-600'}`}>
              {cacheInfo.isStale ? <AlertCircle className="h-3.5 w-3.5" /> : <CheckCircle className="h-3.5 w-3.5" />}
              {cacheInfo.isStale ? '需要更新' : '已缓存'}
            </span>
          </StatRow>
          <StatRow label="更新时间">{formatDate(cacheInfo.lastUpdated)}</StatRow>
          <StatRow label="缓存大小">{formatSize(cacheInfo.size)}</StatRow>
          <StatRow label="下次更新">{getNextUpdateText()}</StatRow>
        </div>

        <div className="flex gap-2">
          <AppButton
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={`flex-1 px-3 py-2 text-sm ${appPanelPrimaryButtonClassName}`}
          >
            {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            <span>刷新数据</span>
          </AppButton>

          <AppButton
            onClick={handleClearCache}
            disabled={isRefreshing}
            className={`px-3 py-2 text-sm ${appPanelSecondaryButtonClassName}`}
          >
            <Trash2 className="h-4 w-4" />
            <span>清除</span>
          </AppButton>
        </div>
      </section>

      <section className={`${appPanelSectionClassName} p-4 space-y-3`}>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Smartphone className="h-4 w-4" />
          <span>PWA 状态</span>
        </div>

        <div className="space-y-2 text-sm">
          <StatRow label="安装状态">
            <span className={`inline-flex items-center gap-1 ${pwaStatus.isInstalled ? 'text-green-600' : 'text-slate-500'}`}>
              {pwaStatus.isInstalled ? <CheckCircle className="h-3.5 w-3.5" /> : null}
              {pwaStatus.isInstalled ? '已安装' : '未安装'}
            </span>
          </StatRow>
          <StatRow label="Service Worker">
            <span className={`inline-flex items-center gap-1 ${pwaStatus.swActive ? 'text-green-600' : 'text-slate-500'}`}>
              {pwaStatus.swActive ? <CheckCircle className="h-3.5 w-3.5" /> : null}
              {pwaStatus.swActive ? '活跃' : '未激活'}
            </span>
          </StatRow>
        </div>

        {pwaStatus.canInstall && !pwaStatus.isInstalled && (
          <AppButton
            onClick={handleInstallPWA}
            disabled={isInstalling}
            className={`w-full px-3 py-2 text-sm ${appPanelPrimaryButtonClassName}`}
          >
            {isInstalling ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span>安装到桌面</span>
          </AppButton>
        )}
      </section>

      <div className="px-1 text-center text-xs text-slate-500">
        数据默认每 7 天自动刷新，也可以在这里手动更新。
      </div>
    </AppPanel>
  );
}

function StatRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className="text-right text-slate-700">{children}</span>
    </div>
  );
}

export default SettingsPanel;
