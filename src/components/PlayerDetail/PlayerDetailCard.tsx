/**
 * 玩家详情卡片组件
 * 展示选中玩家的详细信息及附近信息
 */

import { User, Heart, Shield } from 'lucide-react';
import type { Player, ParsedStation } from '@/types';
import type { ParsedLandmark } from '@/lib/landmarkParser';
import AppButton from '@/components/ui/AppButton';
import AppPanel, {
  appPanelBadgeClassName,
  appPanelListRowClassName,
  appPanelSectionClassName,
} from '@/components/ui/AppPanel';

interface PlayerDetailCardProps {
  player: Player;
  nearbyStations: ParsedStation[];
  nearbyLandmarks: ParsedLandmark[];
  onClose: () => void;
  onStationClick?: (station: ParsedStation) => void;
  onLandmarkClick?: (landmark: ParsedLandmark) => void;
}

function getDistance(a: { x: number; z: number }, b: { x: number; z: number }): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

export function PlayerDetailCard({
  player,
  nearbyStations,
  nearbyLandmarks,
  onClose,
  onStationClick,
  onLandmarkClick,
}: PlayerDetailCardProps) {
  const playerCoord = { x: player.x, z: player.z };
  const healthPercent = (player.health / 20) * 100;
  const healthColor = healthPercent > 50 ? 'bg-red-500' : healthPercent > 25 ? 'bg-yellow-500' : 'bg-red-700';
  const armorPercent = (player.armor / 20) * 100;

  return (
    <AppPanel
      title={player.name}
      subtitle={`X: ${Math.round(player.x)}, Y: ${Math.round(player.y)}, Z: ${Math.round(player.z)}`}
      icon={<User className="h-4 w-4 text-cyan-600" />}
      size="detail"
      onClose={onClose}
      headerAccessory={<span className={appPanelBadgeClassName}>玩家</span>}
      bodyClassName="flex-1 min-h-0 overflow-y-auto p-4 space-y-3"
    >
      <section className={`${appPanelSectionClassName} p-4 space-y-4`}>
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-600">
            <Heart className="h-4 w-4 text-red-500" />
            <span>生命值</span>
            <span className="ml-auto font-medium text-slate-800">{player.health.toFixed(0)} / 20</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className={`h-full ${healthColor} transition-all`} style={{ width: `${healthPercent}%` }} />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-600">
            <Shield className="h-4 w-4 text-blue-500" />
            <span>护甲值</span>
            <span className="ml-auto font-medium text-slate-800">{player.armor} / 20</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-blue-500 transition-all" style={{ width: `${armorPercent}%` }} />
          </div>
        </div>
      </section>

      {nearbyStations.length > 0 && (
        <section className={`${appPanelSectionClassName} p-2`}>
          <div className="px-2 pb-2 pt-1 text-xs font-medium text-slate-500">附近站点</div>
          <div className="space-y-1">
            {nearbyStations.map((station, idx) => (
              <AppButton
                key={idx}
                className={`${appPanelListRowClassName} flex items-center justify-between`}
                onClick={() => onStationClick?.(station)}
              >
                <span className="truncate text-sm text-slate-800">{station.name}</span>
                <span className="ml-2 text-xs text-slate-500">
                  {Math.round(getDistance(playerCoord, station.coord))}m
                </span>
              </AppButton>
            ))}
          </div>
        </section>
      )}

      {nearbyLandmarks.length > 0 && (
        <section className={`${appPanelSectionClassName} p-2`}>
          <div className="px-2 pb-2 pt-1 text-xs font-medium text-slate-500">附近地标</div>
          <div className="space-y-1">
            {nearbyLandmarks.map((landmark, idx) => (
              <AppButton
                key={idx}
                className={`${appPanelListRowClassName} flex items-center justify-between`}
                onClick={() => onLandmarkClick?.(landmark)}
              >
                <div className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm text-slate-800">#{landmark.id} {landmark.name}</span>
                  <span className="text-xs text-slate-500">{landmark.grade}</span>
                </div>
                <span className="ml-2 text-xs text-slate-500">
                  {landmark.coord ? Math.round(getDistance(playerCoord, landmark.coord)) : '?'}m
                </span>
              </AppButton>
            ))}
          </div>
        </section>
      )}

      {nearbyStations.length === 0 && nearbyLandmarks.length === 0 && (
        <div className={`${appPanelSectionClassName} px-4 py-6 text-center text-sm text-slate-500`}>
          附近没有站点或地标
        </div>
      )}
    </AppPanel>
  );
}

export default PlayerDetailCard;
