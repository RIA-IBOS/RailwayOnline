import type { FeatureRecord } from '../renderRules';
import { RULE_BUTTON_DEFS, type RuleButtonCriteria, type RuleButtonDef } from './buttonRuleConfig';

function normalize(v: any): string {
  return String(v ?? '').trim();
}

function getTags(fi: any): any {
  return fi?.tags ?? fi?.Tags ?? {};
}

type KindTriplet = { kind: string; skind: string; skind2: string };

function readFirst(fi: any, tags: any, keys: string[]): string {
  for (const key of keys) {
    const value = normalize(fi?.[key] ?? tags?.[key]);
    if (value) return value;
  }
  return '';
}

/**
 * 统一抽取 Kind/SKind/SKind2：
 * - 按几何类型优先取 Point/PLine/PGon 专属字段
 * - 再回退到 Building/Floor 字段
 * - 最后回退到通用 Kind/SKind/SKind2
 */
function extractKindTriplet(r: FeatureRecord): KindTriplet {
  const fi: any = r?.featureInfo ?? {};
  const tags: any = getTags(fi);

  const kindKeysByType: Record<FeatureRecord['type'], string[]> = {
    Points: ['PointKind', 'Kind'],
    Polyline: ['PLineKind', 'Kind'],
    Polygon: ['PGonKind', 'BuildingKind', 'FloorKind', 'Kind'],
  };

  const skindKeysByType: Record<FeatureRecord['type'], string[]> = {
    Points: ['PointSKind', 'SKind'],
    Polyline: ['PLineSKind', 'SKind'],
    Polygon: ['PGonSKind', 'BuildingSKind', 'FloorSKind', 'SKind'],
  };

  const skind2KeysByType: Record<FeatureRecord['type'], string[]> = {
    Points: ['PointSKind2', 'SKind2'],
    Polyline: ['PLineSKind2', 'SKind2'],
    Polygon: ['PGonSKind2', 'SKind2'],
  };

  return {
    kind: readFirst(fi, tags, kindKeysByType[r.type] ?? ['Kind']),
    skind: readFirst(fi, tags, skindKeysByType[r.type] ?? ['SKind']),
    skind2: readFirst(fi, tags, skind2KeysByType[r.type] ?? ['SKind2']),
  };
}

function matchCriteria(r: FeatureRecord, criteria: RuleButtonCriteria): boolean {
  const fi: any = r?.featureInfo ?? {};
  const cls = normalize(r?.meta?.Class ?? fi?.Class);

  if (criteria.Class && criteria.Class.length > 0) {
    if (!criteria.Class.includes(cls)) return false;
  }

  const kk = extractKindTriplet(r);

  if (criteria.Kind && criteria.Kind.length > 0) {
    if (!criteria.Kind.includes(kk.kind)) return false;
  }
  if (criteria.SKind && criteria.SKind.length > 0) {
    if (!criteria.SKind.includes(kk.skind)) return false;
  }
  if (criteria.SKind2 && criteria.SKind2.length > 0) {
    if (!criteria.SKind2.includes(kk.skind2)) return false;
  }
  return true;
}

function matchButtonDef(r: FeatureRecord, def: RuleButtonDef): boolean {
  const groups: RuleButtonCriteria[] = [];
  if (def.criteria) groups.push(def.criteria);
  if (Array.isArray(def.criteriaAny)) groups.push(...def.criteriaAny);
  if (groups.length === 0) return false;
  return groups.some((criteria) => matchCriteria(r, criteria));
}

/**
 * 根据“分组开关”对预加载池进行筛选。
 * - activeButtonIds 为空 => 返回空数组（即不加载任何规则要素）
 * - 支持多个按钮并集（OR）
 * - 交叉命中不会重复（因为最终是一次 filter，而非 concat）
 */
export function filterRecordsByRuleButtons(all: FeatureRecord[], activeButtonIds: string[]): FeatureRecord[] {
  const active = new Set((activeButtonIds ?? []).map((x) => String(x).trim()).filter(Boolean));
  if (active.size === 0) return [];

  const defs = RULE_BUTTON_DEFS.filter((d) => active.has(d.id));
  if (defs.length === 0) return [];

  return all.filter((r) => defs.some((d) => matchButtonDef(r, d)));
}

/**
 * 反查：给定一个 record，返回它会命中的按钮 id（用于 SearchBar 选择后自动打开对应图层按钮）。
 */
export function getMatchingRuleButtonIds(r: FeatureRecord): string[] {
  const out: string[] = [];
  for (const d of RULE_BUTTON_DEFS) {
    if (matchButtonDef(r, d)) out.push(d.id);
  }
  return out;
}
