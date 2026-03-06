/*
Unless explicitly acquired and licensed from Licensor under another license, the contents of this file are subject to the Reciprocal Public License ("RPL") Version 1.5, or subsequent versions as allowed by the RPL, and You may not copy or use this file in either source code or executable form, except in compliance with the terms and conditions of the RPL.

All software distributed under the RPL is provided strictly on an "AS IS" basis, WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, AND LICENSOR HEREBY DISCLAIMS ALL SUCH WARRANTIES, INCLUDING WITHOUT LIMITATION, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, QUIET ENJOYMENT, OR NON-INFRINGEMENT. See the RPL for specific language governing rights and limitations under the RPL.
*/

import { DynmapProjection } from './DynmapProjection';
import { DynmapLatLngTileResult, DynmapTileLayer } from './DynmapTileLayer';

export interface MinecraftLocation {
  x: number;
  y: number;
  z: number;
}

/**
 * 计算某个 MC 坐标在指定 zoom 下对应的 Dynmap 瓦片（文件名/URL 规则与实际取瓦片一致）。
 */
export function mcToDynmapTile(
  projection: DynmapProjection,
  tileLayer: DynmapTileLayer,
  location: MinecraftLocation,
  zoom: number
): DynmapLatLngTileResult {
  const latLng = projection.locationToLatLng(location.x, location.y, location.z);
  return tileLayer.getDynmapTileForLatLng(latLng, zoom);
}
