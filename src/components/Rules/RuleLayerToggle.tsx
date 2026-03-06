/*
Unless explicitly acquired and licensed from Licensor under another license, the contents of this file are subject to the Reciprocal Public License ("RPL") Version 1.5, or subsequent versions as allowed by the RPL, and You may not copy or use this file in either source code or executable form, except in compliance with the terms and conditions of the RPL.

All software distributed under the RPL is provided strictly on an "AS IS" basis, WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, AND LICENSOR HEREBY DISCLAIMS ALL SUCH WARRANTIES, INCLUDING WITHOUT LIMITATION, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, QUIET ENJOYMENT, OR NON-INFRINGEMENT. See the RPL for specific language governing rights and limitations under the RPL.
*/

import { Layers } from 'lucide-react';
import ToolIconButton from '@/components/Toolbar/ToolIconButton';

type Props = {
  active: boolean;
  onToggle: () => void;
};

/**
 * 右侧工具按钮：规则驱动图层总开关
 * - 位置与 MeasuringModule / Mtools 保持一致（桌面端显示，移动端隐藏）
 */
export default function RuleLayerToggle(props: Props) {
  const { active, onToggle } = props;

  return (
    <div className="hidden sm:block absolute bottom-8 right-2 sm:top-4 sm:bottom-auto sm:right-[372px] z-[1001]">
      <div className="relative">
        <ToolIconButton
          label="规则图层"
          icon={<Layers className="w-5 h-5" />}
          active={active}
          tone="blue"
          onClick={onToggle}
        />
      </div>
    </div>
  );
}
