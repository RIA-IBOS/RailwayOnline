/**
 * 点位详情卡片组件
 * 展示选中站点或地标的详细信息及附近信息
 */

import { Train, Home } from 'lucide-react';
import type { ParsedStation, Coordinate, ParsedLine } from '@/types';
import type { ParsedLandmark, LandmarkCoord } from '@/lib/landmarkParser';
import AppButton from '@/components/ui/AppButton';
import AppPanel, {
  appPanelBadgeClassName,
  appPanelListRowClassName,
  appPanelSectionClassName,
} from '@/components/ui/AppPanel';

interface PointDetailCardProps {
  selectedPoint: {
    type: 'station' | 'landmark';
    name: string;
    coord: Coordinate;
    station?: ParsedStation;
    landmark?: ParsedLandmark;
  };
  nearbyStations: ParsedStation[];
  nearbyLandmarks: ParsedLandmark[];
  lines?: ParsedLine[];
  onClose: () => void;
  onStationClick?: (station: ParsedStation) => void;
  onLandmarkClick?: (landmark: ParsedLandmark) => void;
  onLineClick?: (line: ParsedLine) => void;
}

function getDistance(a: Coordinate, b: Coordinate | LandmarkCoord): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

export function PointDetailCard({
  selectedPoint,
  nearbyStations,
  nearbyLandmarks,
  lines,
  onClose,
  onStationClick,
  onLandmarkClick,
  onLineClick,
}: PointDetailCardProps) {
  const isStation = selectedPoint.type === 'station';

  const findLine = (lineIdOrName: string): ParsedLine | undefined => {
    let line = lines?.find(l => l.lineId === lineIdOrName);
    if (!line) {
      line = lines?.find(l => l.line === lineIdOrName);
    }
    return line;
  };

  const formatLineName = (lineIdOrName: string): string => {
    const line = findLine(lineIdOrName);
    if (line) {
      return line.bureau === 'RMP' ? line.line : `${line.bureau}-${line.line}`;
    }
    return lineIdOrName;
  };

  return (
    <AppPanel
      title={isStation ? selectedPoint.name : `#${selectedPoint.landmark?.id} ${selectedPoint.name}`}
      subtitle={`X: ${Math.round(selectedPoint.coord.x)}, Z: ${Math.round(selectedPoint.coord.z)}`}
      icon={isStation ? <Train className="h-4 w-4 text-blue-600" /> : <Home className="h-4 w-4 text-orange-600" />}
      size="detail"
      onClose={onClose}
      headerAccessory={<span className={appPanelBadgeClassName}>{isStation ? '站点' : '地标'}</span>}
      bodyClassName="flex-1 min-h-0 overflow-y-auto p-4 space-y-3"
    >
      <section className={`${appPanelSectionClassName} p-4`}>
        {isStation && selectedPoint.station ? (
          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-800">所属线路</div>
            <div className="flex flex-wrap gap-2">
              {selectedPoint.station.lines.map((lineId, idx) => {
                const line = findLine(lineId);
                return (
                  <AppButton
                    key={idx}
                    className="bg-blue-100 px-2.5 py-1 text-xs text-blue-700 hover:bg-blue-200"
                    onClick={() => line && onLineClick?.(line)}
                  >
                    {formatLineName(lineId)}
                  </AppButton>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-sm text-slate-600">
            <div className="font-medium text-slate-800">地标等级</div>
            <span className="inline-flex rounded-xl bg-orange-100 px-2.5 py-1 text-xs text-orange-700">
              {selectedPoint.landmark?.grade}
            </span>
          </div>
        )}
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
                  {Math.round(getDistance(selectedPoint.coord, station.coord))}m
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
                  {landmark.coord ? Math.round(getDistance(selectedPoint.coord, landmark.coord)) : '?'}m
                </span>
              </AppButton>
            ))}
          </div>
        </section>
      )}

      {nearbyStations.length === 0 && nearbyLandmarks.length === 0 && (
        <div className={`${appPanelSectionClassName} px-4 py-6 text-center text-sm text-slate-500`}>
          附近没有其他站点或地标
        </div>
      )}
    </AppPanel>
  );
}

export default PointDetailCard;
