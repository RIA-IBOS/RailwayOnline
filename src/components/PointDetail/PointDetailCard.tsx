/*
Unless explicitly acquired and licensed from Licensor under another license, the contents of this file are subject to the Reciprocal Public License ("RPL") Version 1.5, or subsequent versions as allowed by the RPL, and You may not copy or use this file in either source code or executable form, except in compliance with the terms and conditions of the RPL.

All software distributed under the RPL is provided strictly on an "AS IS" basis, WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, AND LICENSOR HEREBY DISCLAIMS ALL SUCH WARRANTIES, INCLUDING WITHOUT LIMITATION, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, QUIET ENJOYMENT, OR NON-INFRINGEMENT. See the RPL for specific language governing rights and limitations under the RPL.
*/

/**
 * 点位详情卡片组件
 * 展示选中站点或地标的详细信息及附近信息
 */

import { X, Train, Home } from 'lucide-react';
import type { ParsedStation, Coordinate, ParsedLine } from '@/types';
import type { ParsedLandmark, LandmarkCoord } from '@/lib/landmarkParser';
import AppButton from '@/components/ui/AppButton';
import AppCard from '@/components/ui/AppCard';

interface PointDetailCardProps {
  // 选中的点位（站点或地标）
  selectedPoint: {
    type: 'station' | 'landmark';
    name: string;
    coord: Coordinate;
    station?: ParsedStation;
    landmark?: ParsedLandmark;
  };
  // 附近的站点和地标
  nearbyStations: ParsedStation[];
  nearbyLandmarks: ParsedLandmark[];
  // 所有线路（用于点击跳转）
  lines?: ParsedLine[];
  onClose: () => void;
  onStationClick?: (station: ParsedStation) => void;
  onLandmarkClick?: (landmark: ParsedLandmark) => void;
  onLineClick?: (line: ParsedLine) => void;
}

// 计算两点间距离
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

  // 根据 lineId 或 line 名称查找线路数据
  const findLine = (lineIdOrName: string): ParsedLine | undefined => {
    // 先按 lineId 查找
    let line = lines?.find(l => l.lineId === lineIdOrName);
    // 如果找不到，按 line 名称查找
    if (!line) {
      line = lines?.find(l => l.line === lineIdOrName);
    }
    return line;
  };

  // 格式化线路显示名称
  const formatLineName = (lineIdOrName: string): string => {
    const line = findLine(lineIdOrName);
    if (line) {
      return line.bureau === 'RMP' ? line.line : `${line.bureau}-${line.line}`;
    }
    // 如果找不到线路，直接返回原名称（可能已经是中文名）
    return lineIdOrName;
  };

  return (
    <AppCard className="w-full sm:w-72 max-h-[60vh] flex flex-col">
      {/* 头部 */}
      <div
        className={`px-4 py-3 rounded-t-lg flex items-center justify-between ${
          isStation ? 'bg-blue-500' : 'bg-orange-500'
        }`}
      >
        <div className="text-white">
          <div className="flex items-center gap-2">
            {isStation ? (
              <Train className="w-4 h-4" />
            ) : (
              <Home className="w-4 h-4" />
            )}
            <h3 className="font-bold">
              {isStation ? selectedPoint.name : `#${selectedPoint.landmark?.id} ${selectedPoint.name}`}
            </h3>
          </div>
          <p className="text-xs opacity-90 mt-1">
            X: {Math.round(selectedPoint.coord.x)}, Z: {Math.round(selectedPoint.coord.z)}
          </p>
        </div>
        <AppButton
          onClick={onClose}
          className="text-white/80 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </AppButton>
      </div>

      {/* 详情内容 */}
      <div className="flex-1 overflow-y-auto">
        {/* 当前点位信息 */}
        <div className="px-4 py-3 border-b">
          {isStation && selectedPoint.station && (
            <div className="text-sm text-gray-600">
              <div className="font-medium text-gray-800 mb-1">所属线路</div>
              <div className="flex flex-wrap gap-1">
                {selectedPoint.station.lines.map((lineId, idx) => {
                  const line = findLine(lineId);
                  return (
                    <AppButton
                      key={idx}
                      className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs hover:bg-blue-200 transition-colors"
                      onClick={() => line && onLineClick?.(line)}
                    >
                      {formatLineName(lineId)}
                    </AppButton>
                  );
                })}
              </div>
            </div>
          )}
          {!isStation && selectedPoint.landmark && (
            <div className="text-sm text-gray-600">
              <div className="font-medium text-gray-800 mb-1">地标等级</div>
              <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs">
                {selectedPoint.landmark.grade}
              </span>
            </div>
          )}
        </div>

        {/* 附近站点 */}
        {nearbyStations.length > 0 && (
          <div className="px-4 py-3 border-b">
            <div className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1">
              <Train className="w-3 h-3" />
              附近站点
            </div>
            <div className="space-y-1">
              {nearbyStations.map((station, idx) => (
                <AppButton
                  key={idx}
                  className="w-full flex items-center justify-between py-1.5 px-2 hover:bg-gray-50 rounded text-left"
                  onClick={() => onStationClick?.(station)}
                >
                  <span className="text-sm text-gray-800 truncate">{station.name}</span>
                  <span className="text-xs text-gray-400 ml-2">
                    {Math.round(getDistance(selectedPoint.coord, station.coord))}m
                  </span>
                </AppButton>
              ))}
            </div>
          </div>
        )}

        {/* 附近地标 */}
        {nearbyLandmarks.length > 0 && (
          <div className="px-4 py-3">
            <div className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1">
              <Home className="w-3 h-3" />
              附近地标
            </div>
            <div className="space-y-1">
              {nearbyLandmarks.map((landmark, idx) => (
                <AppButton
                  key={idx}
                  className="w-full flex items-center justify-between py-1.5 px-2 hover:bg-gray-50 rounded text-left"
                  onClick={() => onLandmarkClick?.(landmark)}
                >
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-gray-800 truncate block">#{landmark.id} {landmark.name}</span>
                    <span className="text-xs text-gray-400">{landmark.grade}</span>
                  </div>
                  <span className="text-xs text-gray-400 ml-2">
                    {landmark.coord ? Math.round(getDistance(selectedPoint.coord, landmark.coord)) : '?'}m
                  </span>
                </AppButton>
              ))}
            </div>
          </div>
        )}

        {/* 无附近信息 */}
        {nearbyStations.length === 0 && nearbyLandmarks.length === 0 && (
          <div className="px-4 py-6 text-center text-sm text-gray-400">
            附近没有其他站点或地标
          </div>
        )}
      </div>
    </AppCard>
  );
}

export default PointDetailCard;
