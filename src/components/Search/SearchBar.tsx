/*
Unless explicitly acquired and licensed from Licensor under another license, the contents of this file are subject to the Reciprocal Public License ("RPL") Version 1.5, or subsequent versions as allowed by the RPL, and You may not copy or use this file in either source code or executable form, except in compliance with the terms and conditions of the RPL.

All software distributed under the RPL is provided strictly on an "AS IS" basis, WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, AND LICENSOR HEREBY DISCLAIMS ALL SUCH WARRANTIES, INCLUDING WITHOUT LIMITATION, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, QUIET ENJOYMENT, OR NON-INFRINGEMENT. See the RPL for specific language governing rights and limitations under the RPL.
*/

/**
 * 搜索组件
 * 支持搜索站点、地标和线路
 */

import { useState, useEffect, useRef } from 'react';
import { Search as SearchIcon, Train, Home, Route } from 'lucide-react';
import type { ParsedStation, ParsedLine } from '@/types';
import type { ParsedLandmark } from '@/lib/landmarkParser';
import AppButton from '@/components/ui/AppButton';
import AppCard from '@/components/ui/AppCard';

interface SearchResult {
  type: 'station' | 'landmark' | 'line';
  name: string;
  coord: { x: number; y: number; z: number };
  extra?: string;  // 额外信息，如线路或等级
  lineData?: ParsedLine;  // 线路数据（当 type 为 line 时）
}

interface SearchBarProps {
  stations: ParsedStation[];
  landmarks: ParsedLandmark[];
  lines: ParsedLine[];
  onSelect: (result: SearchResult) => void;
  onLineSelect?: (line: ParsedLine) => void;  // 线路选中回调
}

export function SearchBar({ stations, landmarks, lines, onSelect, onLineSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 搜索逻辑
  useEffect(() => {
    if (query.length < 1) {
      setResults([]);
      return;
    }

    const searchQuery = query.toLowerCase();
    const matchedResults: SearchResult[] = [];

    // 搜索线路（优先显示）
    for (const line of lines) {
      const lineId = line.lineId;
      // RMP 线路直接显示 line 名称，其他显示为 "X局Y号线"
      const lineName = line.bureau === 'RMP'
        ? line.line
        : `${line.bureau}局${line.line}号线`;
      const lineNameAlt = `${line.bureau}-${line.line}`;

      if (
        lineId.toLowerCase().includes(searchQuery) ||
        lineName.toLowerCase().includes(searchQuery) ||
        lineNameAlt.toLowerCase().includes(searchQuery) ||
        line.bureau.toLowerCase().includes(searchQuery) ||
        line.line.toLowerCase().includes(searchQuery)
      ) {
        // 计算线路中点作为定位坐标
        const midIndex = Math.floor(line.stations.length / 2);
        const midStation = line.stations[midIndex] || line.stations[0];

        matchedResults.push({
          type: 'line',
          name: lineName,
          coord: midStation?.coord || { x: 0, y: 64, z: 0 },
          extra: `${line.stations.length} 站`,
          lineData: line,
        });
      }
    }

    // 搜索站点
    for (const station of stations) {
      if (station.name.toLowerCase().includes(searchQuery)) {
        matchedResults.push({
          type: 'station',
          name: station.name,
          coord: station.coord,
          extra: station.lines.join(', '),
        });
      }
    }

    // 搜索地标（支持名称和编号搜索）
    for (const landmark of landmarks) {
      if (!landmark.coord) continue;

      // 支持按编号搜索（如 #42 或 42）
      const idString = String(landmark.id);
      const idWithHash = `#${landmark.id}`;
      const nameMatch = landmark.name.toLowerCase().includes(searchQuery);
      const idMatch = searchQuery.startsWith('#')
        ? idWithHash.toLowerCase() === searchQuery || idWithHash.toLowerCase().startsWith(searchQuery)
        : idString === searchQuery || idString.startsWith(searchQuery);

      if (nameMatch || idMatch) {
        matchedResults.push({
          type: 'landmark',
          name: `#${landmark.id} ${landmark.name}`,
          coord: landmark.coord,
          extra: landmark.grade,
        });
      }
    }

    // 限制结果数量
    setResults(matchedResults.slice(0, 15));
  }, [query, stations, landmarks, lines]);

  // 点击外部关闭
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (result: SearchResult) => {
    // 如果是线路，调用线路选中回调
    if (result.type === 'line' && result.lineData && onLineSelect) {
      onLineSelect(result.lineData);
    }
    onSelect(result);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <AppCard className="flex items-center">
        <span className="pl-3 text-gray-400">
          <SearchIcon className="w-5 h-5" />
        </span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="搜索线路、站点或地标..."
          className="flex-1 w-full sm:w-64 px-3 py-2 text-sm outline-none rounded-r-2xl"
        />
      </AppCard>

      {/* 搜索结果下拉框 */}
      {isOpen && results.length > 0 && (
        <AppCard className="absolute top-full left-0 right-0 mt-1 max-h-80 overflow-y-auto z-50">
          {results.map((result, index) => (
            <AppButton
              key={`${result.type}-${result.name}-${index}`}
              className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2 border-b border-gray-100 last:border-b-0"
              onClick={() => handleSelect(result)}
            >
              {/* 图标 */}
              <span className={`w-6 h-6 rounded-full flex items-center justify-center ${
                result.type === 'station'
                  ? 'bg-blue-500 text-white'
                  : result.type === 'line'
                  ? 'bg-orange-500 text-white'
                  : 'bg-green-500 text-white'
              }`}>
                {result.type === 'station' && <Train className="w-3.5 h-3.5" />}
                {result.type === 'line' && <Route className="w-3.5 h-3.5" />}
                {result.type === 'landmark' && <Home className="w-3.5 h-3.5" />}
              </span>

              {/* 名称和额外信息 */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-800 truncate">
                  {result.name}
                </div>
                {result.extra && (
                  <div className="text-xs text-gray-500 truncate">
                    {result.extra}
                  </div>
                )}
              </div>

              {/* 坐标 */}
              <div className="text-xs text-gray-400">
                {Math.round(result.coord.x)}, {Math.round(result.coord.z)}
              </div>
            </AppButton>
          ))}
        </AppCard>
      )}

      {/* 无结果提示 */}
      {isOpen && query.length > 0 && results.length === 0 && (
        <AppCard className="absolute top-full left-0 right-0 mt-1 p-3 text-sm text-gray-500 z-50">
          未找到匹配结果
        </AppCard>
      )}
    </div>
  );
}

export default SearchBar;
