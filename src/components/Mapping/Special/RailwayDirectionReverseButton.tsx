/*
Unless explicitly acquired and licensed from Licensor under another license, the contents of this file are subject to the Reciprocal Public License ("RPL") Version 1.5, or subsequent versions as allowed by the RPL, and You may not copy or use this file in either source code or executable form, except in compliance with the terms and conditions of the RPL.

All software distributed under the RPL is provided strictly on an "AS IS" basis, WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, AND LICENSOR HEREBY DISCLAIMS ALL SUCH WARRANTIES, INCLUDING WITHOUT LIMITATION, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, QUIET ENJOYMENT, OR NON-INFRINGEMENT. See the RPL for specific language governing rights and limitations under the RPL.
*/

import AppButton from '@/components/ui/AppButton';


type Props = {
  enabled: boolean;
  onReverse: () => void;
};

export default function RailwayDirectionReverseButton(props: Props) {
  const { enabled, onReverse } = props;

  return (
    <AppButton
      type="button"
      className={`px-2 py-1 text-xs rounded border ${
        enabled ? 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50' : 'opacity-50 cursor-not-allowed bg-white text-gray-800 border-gray-300'
      }`}
      disabled={!enabled}
      onClick={onReverse}
      title="方向反转"
    >
      方向反转
    </AppButton>
  );
}
