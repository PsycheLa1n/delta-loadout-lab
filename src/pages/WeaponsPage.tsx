import { useMemo, useState } from 'react';
import { Info, Search, X } from 'lucide-react';
import { CATEGORY_META, CATEGORY_ORDER, WEAPONS } from '../data/weapons';
import { TAG_BY_ID } from '../data/tags';
import { rankWeightedStats } from '../lib/profile';
import { rankWeaponsForProfile } from '../lib/recommend';
import type { Profile, WeaponCategory } from '../types';
import { TagIcon } from '../components/TagIcon';
import { WeaponCard } from '../components/WeaponCard';

interface WeaponsPageProps {
  profile: Profile;
}

type CategoryFilter = 'all' | WeaponCategory;

function normalizeQuery(value: string): string {
  return value.toLowerCase().replace(/[\s\-_·]/g, '');
}

export function WeaponsPage({ profile }: WeaponsPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const recommendations = useMemo(
    () => rankWeaponsForProfile(WEAPONS, profile.tags),
    [profile.tags],
  );
  const focus = useMemo(
    () => rankWeightedStats(profile.tags).slice(0, 3),
    [profile.tags],
  );
  const focusStats = focus.map((item) => item.key);
  const focusLabels = focus.map((item) => item.label);

  const normalizedQuery = normalizeQuery(query.trim());
  const filtered = recommendations.filter(({ weapon }) => {
    if (category !== 'all' && weapon.category !== category) return false;
    if (!normalizedQuery) return true;
    const haystack = normalizeQuery(
      `${weapon.name} ${weapon.tagline} ${weapon.role} ${CATEGORY_META[weapon.category].label}`,
    );
    return haystack.includes(normalizedQuery);
  });

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
  };

  return (
    <main className="weapons-page page-width">
      <section className="weapons-hero">
        <div className="weapons-hero-copy">
          <span className="eyebrow">LOADOUT DATABASE / {WEAPONS.length} WEAPONS</span>
          <h1>
            选一把枪，
            <br />
            <em>按你的打法改。</em>
          </h1>
          <p>
            点开任意一把枪，会按你的标签重新计算满配、均衡、省钱三档方案，并把每套方案的优点、缺点和代价写清楚。
          </p>
        </div>

        <aside className="profile-strip panel" aria-label="当前画像">
          <div className="profile-strip-head">
            <span>当前画像</span>
            <a href="#/profile">调整</a>
          </div>
          <div className="profile-strip-tags">
            {profile.tags.map((tagId) => (
              <span className="tag-chip" key={tagId}>
                <TagIcon tagId={tagId} size={14} />
                {TAG_BY_ID[tagId].label}
              </span>
            ))}
          </div>
          <div className="profile-strip-focus">
            <span>优先属性</span>
            <p>{focusLabels.join(' / ')}</p>
          </div>
        </aside>
      </section>

      <section className="weapon-browser" aria-label="枪械列表">
        <div className="browser-toolbar">
          <div className="search-box">
            <Search size={18} aria-hidden="true" />
            <label className="sr-only" htmlFor="weapon-search">
              搜索枪械
            </label>
            <input
              id="weapon-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索枪械，例如 M4A1、冲锋枪、中距离"
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setQuery('')}
                aria-label="清空搜索"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="category-filter" role="group" aria-label="按枪械类型筛选">
            <button
              type="button"
              className={category === 'all' ? 'active' : undefined}
              aria-pressed={category === 'all'}
              onClick={() => setCategory('all')}
            >
              全部
            </button>
            {CATEGORY_ORDER.map((categoryId) => (
              <button
                type="button"
                key={categoryId}
                className={category === categoryId ? 'active' : undefined}
                aria-pressed={category === categoryId}
                onClick={() => setCategory(categoryId)}
              >
                {CATEGORY_META[categoryId].label}
              </button>
            ))}
          </div>
        </div>

        <div className="browser-meta">
          <span>
            共 <b>{filtered.length}</b> 把枪
          </span>
          <span>已按你的画像契合度排序</span>
        </div>

        {filtered.length > 0 ? (
          <div className="weapon-grid">
            {filtered.map((recommendation) => (
              <WeaponCard
                key={recommendation.weapon.id}
                recommendation={recommendation}
                focusStats={focusStats}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state panel">
            <Search size={30} strokeWidth={1.4} aria-hidden="true" />
            <h2>没有找到匹配的枪械</h2>
            <p>换一个关键词，或者清空筛选再看全部枪械。</p>
            <button type="button" className="btn btn-primary btn-small" onClick={clearFilters}>
              清空搜索与筛选
            </button>
          </div>
        )}
      </section>

      <section className="browser-note panel">
        <span className="browser-note-icon">
          <Info size={19} aria-hidden="true" />
        </span>
        <div>
          <h2>每把枪都有三档，但每一档都有代价</h2>
          <p>
            高性能和高性价比通常不能同时拥有：满配方案把预算压在你的主属性上，省钱方案则只保留最划算的配件。
            点进去就能看到每套方案具体少了什么、贵在哪里。
          </p>
        </div>
      </section>
    </main>
  );
}
