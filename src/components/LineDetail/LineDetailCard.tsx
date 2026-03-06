/**
 * 线路详情卡片组件
 * 展示选中线路的详细信息
 */

import type { ParsedLine } from '@/types';
import { Train } from 'lucide-react';
import { getLineLength } from '@/lib/railwayParser';
import AppButton from '@/components/ui/AppButton';
import AppPanel, {
  appPanelBadgeClassName,
  appPanelListRowClassName,
  appPanelSectionClassName,
} from '@/components/ui/AppPanel';

interface LineDetailCardProps {
  line: ParsedLine;
  onClose: () => void;
  onStationClick?: (Name: string, coord: { x: number; y: number; z: number }) => void;
}

export function LineDetailCard({ line, onClose, onStationClick }: LineDetailCardProps) {
  const totalLength = Math.round(getLineLength(line));
  const title = line.bureau === 'RMP' ? `线路 ${line.line}` : `${line.bureau}局${line.line}号线`;

  return (
    <AppPanel
      title={title}
      subtitle={`${line.stations.length} 站 · ${totalLength} 米`}
      icon={<Train className="h-4 w-4" style={{ color: line.color }} />}
      size="detail"
      onClose={onClose}
      headerAccessory={<span className={appPanelBadgeClassName}>线路详情</span>}
      bodyClassName="flex-1 min-h-0 overflow-y-auto p-4"
    >
      <div className={`${appPanelSectionClassName} p-2`}>
        <div className="relative">
          <div
            className="absolute bottom-4 left-4 top-4 w-1 rounded-full"
            style={{ backgroundColor: line.color }}
          />

          {line.stations.map((station, index) => {
            const isTerminal = index === 0 || index === line.stations.length - 1;
            return (
              <AppButton
                key={`${station.name}-${index}`}
                className={`${appPanelListRowClassName} relative flex items-center gap-3 py-2`}
                onClick={() => onStationClick?.(station.name, station.coord)}
                aria-label={`查看站点 ${station.name}`}
              >
                <div
                  className={`relative z-10 rounded-full border-2 ${isTerminal ? 'h-4 w-4' : 'h-3 w-3'}`}
                  style={{
                    backgroundColor: isTerminal ? line.color : '#fff',
                    borderColor: line.color,
                  }}
                />

                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-slate-800">{station.name}</div>
                  {station.isTransfer && (
                    <div className="truncate text-xs text-slate-500">
                      换乘：{station.lines.filter(l => l !== line.lineId).join(', ')}
                    </div>
                  )}
                </div>

                <div className="whitespace-nowrap text-xs text-slate-500">
                  {Math.round(station.coord.x)}, {Math.round(station.coord.z)}
                </div>
              </AppButton>
            );
          })}
        </div>
      </div>
    </AppPanel>
  );
}

export default LineDetailCard;
