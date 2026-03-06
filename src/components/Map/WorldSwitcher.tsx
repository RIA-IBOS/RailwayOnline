/*
Unless explicitly acquired and licensed from Licensor under another license, the contents of this file are subject to the Reciprocal Public License ("RPL") Version 1.5, or subsequent versions as allowed by the RPL, and You may not copy or use this file in either source code or executable form, except in compliance with the terms and conditions of the RPL.

All software distributed under the RPL is provided strictly on an "AS IS" basis, WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, AND LICENSOR HEREBY DISCLAIMS ALL SUCH WARRANTIES, INCLUDING WITHOUT LIMITATION, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, QUIET ENJOYMENT, OR NON-INFRINGEMENT. See the RPL for specific language governing rights and limitations under the RPL.
*/

/**
 * 世界切换器组件
 * 使用标签页样式在不同世界之间切换
 */

import { Globe } from 'lucide-react';
import AppButton from '@/components/ui/AppButton';

interface World {
  id: string;
  name: string;
  center: { x: number; y: number; z: number };
}

interface WorldSwitcherProps {
  worlds: World[];
  currentWorld: string;
  onWorldChange: (worldId: string) => void;
}

export function WorldSwitcher({
  worlds,
  currentWorld,
  onWorldChange,
}: WorldSwitcherProps) {
  return (
    <div className="flex items-center gap-1 mt-2">
      <Globe className="w-4 h-4 text-gray-400 mr-1" />
      {worlds.map(world => (
        <AppButton
          key={world.id}
          onClick={() => onWorldChange(world.id)}
          className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
            world.id === currentWorld
              ? 'bg-blue-500 text-white shadow-sm'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {world.name}
        </AppButton>
      ))}
    </div>
  );
}

export default WorldSwitcher;
