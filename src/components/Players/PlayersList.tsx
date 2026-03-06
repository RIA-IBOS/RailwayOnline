/**
 * 玩家列表面板组件
 * 展示在线玩家列表，支持导航到玩家位置
 */

import { useState, useEffect, useCallback } from 'react';
import { MapPin, Navigation, RefreshCw, Users } from 'lucide-react';
import type { Player } from '@/types';
import { fetchPlayers } from '@/lib/playerApi';
import { getPlayerAvatarUrl } from '@/components/Map/PlayerLayer';
import AppButton from '@/components/ui/AppButton';
import AppPanel, {
  appPanelBadgeClassName,
  appPanelListRowClassName,
  appPanelSecondaryButtonClassName,
  appPanelSectionClassName,
} from '@/components/ui/AppPanel';

interface PlayersListProps {
  worldId: string;
  onClose: () => void;
  onPlayerSelect?: (player: Player) => void;
  onNavigateToPlayer?: (player: Player) => void;
}

export function PlayersList({
  worldId,
  onClose,
  onPlayerSelect,
  onNavigateToPlayer,
}: PlayersListProps) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPlayers = useCallback(async () => {
    const data = await fetchPlayers(worldId);
    setPlayers(data);
    setLoading(false);
  }, [worldId]);

  useEffect(() => {
    loadPlayers();
    const interval = setInterval(loadPlayers, 5000);
    return () => clearInterval(interval);
  }, [loadPlayers]);

  return (
    <AppPanel
      title="在线玩家"
      subtitle="动态刷新玩家位置与快速定位"
      icon={<Users className="h-4 w-4" />}
      size="detail"
      onClose={onClose}
      headerAccessory={<span className={appPanelBadgeClassName}>{players.length}</span>}
      bodyClassName="flex-1 min-h-0 overflow-y-auto p-4 space-y-3"
    >
      <div className={`${appPanelSectionClassName} flex items-center justify-between gap-3 p-3`}>
        <div className="text-sm text-slate-600">
          当前世界：<span className="font-medium text-slate-800">{worldId}</span>
        </div>
        <AppButton
          onClick={loadPlayers}
          disabled={loading}
          className={`h-9 w-9 p-0 ${appPanelSecondaryButtonClassName} ${loading ? 'animate-spin' : ''}`}
          title="刷新"
          aria-label="刷新玩家列表"
        >
          <RefreshCw className="h-4 w-4" />
        </AppButton>
      </div>

      <div className="space-y-2">
        {loading && players.length === 0 ? (
          <div className={`${appPanelSectionClassName} px-4 py-6 text-center text-sm text-slate-500`}>
            正在载入玩家列表…
          </div>
        ) : players.length === 0 ? (
          <div className={`${appPanelSectionClassName} px-4 py-6 text-center text-sm text-slate-500`}>
            当前没有在线玩家
          </div>
        ) : (
          players.map(player => (
            <PlayerItem
              key={player.name}
              player={player}
              worldId={worldId}
              onSelect={onPlayerSelect}
              onNavigate={onNavigateToPlayer}
            />
          ))
        )}
      </div>
    </AppPanel>
  );
}

interface PlayerItemProps {
  player: Player;
  worldId: string;
  onSelect?: (player: Player) => void;
  onNavigate?: (player: Player) => void;
}

function PlayerItem({ player, worldId, onSelect, onNavigate }: PlayerItemProps) {
  const avatarUrl = getPlayerAvatarUrl(player.name, 32, worldId);
  const healthPercent = (player.health / 20) * 100;

  return (
    <div className="rounded-[22px] border border-slate-200 bg-white p-2 shadow-sm">
      <div className="flex items-center gap-3">
        <AppButton
          onClick={() => onSelect?.(player)}
          className="h-10 w-10 shrink-0 p-0 hover:opacity-90"
          aria-label={`打开 ${player.name} 详情`}
        >
          <img
            src={avatarUrl}
            alt={player.name}
            className="h-10 w-10 rounded-full border-2 border-cyan-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2306b6d4"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>';
            }}
          />
        </AppButton>

        <div className="min-w-0 flex-1">
          <AppButton
            onClick={() => onSelect?.(player)}
            className="max-w-full justify-start px-0 py-0 text-sm font-medium text-slate-800 hover:text-cyan-600"
          >
            <span className="truncate">{player.name}</span>
          </AppButton>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full bg-red-500" style={{ width: `${healthPercent}%` }} />
            </div>
            <span className="text-[11px] text-slate-500">
              {Math.round(player.x)}, {Math.round(player.z)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <AppButton
            onClick={() => onSelect?.(player)}
            className={`${appPanelListRowClassName} h-9 w-9 p-0 text-slate-500 hover:text-cyan-600`}
            title="定位"
            aria-label={`定位到 ${player.name}`}
          >
            <MapPin className="h-4 w-4" />
          </AppButton>
          {onNavigate && (
            <AppButton
              onClick={() => onNavigate(player)}
              className={`${appPanelListRowClassName} h-9 w-9 p-0 text-slate-500 hover:text-blue-600`}
              title="导航"
              aria-label={`导航到 ${player.name}`}
            >
              <Navigation className="h-4 w-4" />
            </AppButton>
          )}
        </div>
      </div>
    </div>
  );
}

export default PlayersList;
