import type { FeatureRecord } from './renderRules';

/**
 * 规则搜索池（供 SearchBar 使用）
 *
 * 设计目标：
 * - SearchBar 仅“读取快照”进行模糊检索；不订阅、不触发 React 状态，避免循环渲染/白屏。
 * - RuleDrivenLayer 在“预加载池”更新完成后写入快照（包含临时挂载启用的数据）。
 */

type RuleSearchSnapshot = {
  records: FeatureRecord[];
  updatedAt: number;
};

type RuleSearchPoolListener = (updatedAt: number) => void;

const POOL_BY_WORLD = new Map<string, RuleSearchSnapshot>();
const LISTENERS_BY_WORLD = new Map<string, Set<RuleSearchPoolListener>>();

export function setRuleSearchPool(worldId: string, records: FeatureRecord[]) {
  const key = String(worldId ?? '').trim();
  if (!key) return;

  const prev = POOL_BY_WORLD.get(key);
  const updatedAt = Math.max(Date.now(), (prev?.updatedAt ?? 0) + 1);
  POOL_BY_WORLD.set(key, {
    records: Array.isArray(records) ? records : [],
    updatedAt,
  });

  const listeners = LISTENERS_BY_WORLD.get(key);
  if (!listeners || listeners.size === 0) return;
  for (const listener of listeners) listener(updatedAt);
}

export function getRuleSearchPool(worldId: string): FeatureRecord[] {
  const key = String(worldId ?? '').trim();
  if (!key) return [];
  return POOL_BY_WORLD.get(key)?.records ?? [];
}

export function getRuleSearchPoolUpdatedAt(worldId: string): number {
  const key = String(worldId ?? '').trim();
  if (!key) return 0;
  return POOL_BY_WORLD.get(key)?.updatedAt ?? 0;
}

export function subscribeRuleSearchPool(worldId: string, listener: RuleSearchPoolListener): () => void {
  const key = String(worldId ?? '').trim();
  if (!key) return () => {};

  let listeners = LISTENERS_BY_WORLD.get(key);
  if (!listeners) {
    listeners = new Set();
    LISTENERS_BY_WORLD.set(key, listeners);
  }
  listeners.add(listener);

  return () => {
    const current = LISTENERS_BY_WORLD.get(key);
    if (!current) return;
    current.delete(listener);
    if (current.size === 0) LISTENERS_BY_WORLD.delete(key);
  };
}
