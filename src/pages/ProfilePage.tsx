import { useMemo, useState } from 'react';
import { ArrowRight, ChevronRight, Pencil, RotateCcw } from 'lucide-react';
import { DIMENSION_KEYS, type Profile, type TagId } from '../types';
import { DIMENSION_META, TAG_BY_ID } from '../data/tags';
import { CATEGORY_META, WEAPONS } from '../data/weapons';
import { rankWeightedStats } from '../lib/profile';
import { rankWeaponsForProfile } from '../lib/recommend';
import { RadarChart } from '../components/RadarChart';
import { TagEditor } from '../components/TagEditor';
import { TagIcon } from '../components/TagIcon';

interface ProfilePageProps {
  profile: Profile;
  onSaveTags: (tags: TagId[]) => void;
  onRetake: () => void;
}

export function ProfilePage({ profile, onSaveTags, onRetake }: ProfilePageProps) {
  const [editing, setEditing] = useState(false);

  const rankedStats = useMemo(() => rankWeightedStats(profile.tags), [profile.tags]);
  const topWeapons = useMemo(
    () => rankWeaponsForProfile(WEAPONS, profile.tags).slice(0, 3),
    [profile.tags],
  );
  const primaryTag = TAG_BY_ID[profile.tags[0]];
  const secondaryTags = profile.tags
    .slice(1)
    .map((tagId) => TAG_BY_ID[tagId].label)
    .join('、');
  const topDims = useMemo(
    () =>
      [...DIMENSION_KEYS]
        .sort((left, right) => profile.dims[right] - profile.dims[left])
        .slice(0, 2)
        .map((key) => DIMENSION_META[key].label),
    [profile.dims],
  );

  const summary = `你的打法以「${primaryTag.label}」为主${
    secondaryTags ? `，同时带有「${secondaryTags.split('、')[0]}」倾向` : ''
  }。问卷显示你在“${topDims[0]}”和“${topDims[1]}”上最突出；改枪方案会优先照顾这些习惯。`;
  const maxWeight = rankedStats[0]?.weight ?? 1;

  return (
    <main className="profile-page page-width">
      <section className="profile-hero">
        <div className="profile-copy">
          <span className="eyebrow">PROFILE READY / 画像完成</span>
          <h1>
            你是
            <br />
            <em>「{primaryTag.label}」</em>
            型玩家
          </h1>
          <p className="profile-summary">{summary}</p>
          <div className="profile-actions">
            <a className="btn btn-primary" href="#/weapons">
              去枪械库选枪
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}>
              <Pencil size={16} aria-hidden="true" />
              修改标签
            </button>
          </div>
          <p className="profile-meta">
            {profile.answers.length} 题问卷 · 本机分析 · 标签可以随时改
          </p>
        </div>

        <aside className="profile-radar-card" aria-label="六维打法倾向">
          <div className="panel-head compact">
            <div>
              <span className="eyebrow">PLAYSTYLE RADAR</span>
              <h2>六维打法倾向</h2>
            </div>
          </div>
          <RadarChart dims={profile.dims} />
          <p className="microcopy">雷达来自原始问卷答案；修改标签不会改写它。</p>
        </aside>
      </section>

      <section className="profile-grid">
        <div className="panel profile-tags-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">YOUR TAGS</span>
              <h2>你的作战标签</h2>
            </div>
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setEditing(true)}>
              <Pencil size={15} aria-hidden="true" />
              编辑标签
            </button>
          </div>

          <div className="profile-tag-list">
            {profile.tags.map((tagId, index) => {
              const tag = TAG_BY_ID[tagId];
              return (
                <article className={`profile-tag-card${index === 0 ? ' is-primary' : ''}`} key={tagId}>
                  <span className="profile-tag-icon">
                    <TagIcon tagId={tagId} size={22} />
                  </span>
                  <div>
                    <div className="profile-tag-title">
                      <h3>{tag.label}</h3>
                      <span>{index === 0 ? '主标签' : `标签 0${index + 1}`}</span>
                    </div>
                    <p>{tag.description}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="microcopy">
            标签最多 4 个。第一个标签会作为主标签展示；删掉它后，下一个会自动顶上。
          </p>
        </div>

        <div className="panel profile-weights-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">LOADOUT WEIGHTS</span>
              <h2>改枪权重</h2>
            </div>
            <span className="panel-note">总和 100%</span>
          </div>

          <div className="weight-list">
            {rankedStats.map((item, index) => (
              <div className={`weight-row${index < 3 ? ' is-top' : ''}`} key={item.key}>
                <div className="weight-head">
                  <span>{item.label}</span>
                  <b>{Math.round(item.weight * 100)}%</b>
                </div>
                <div className="weight-track" aria-hidden="true">
                  <span style={{ width: `${(item.weight / maxWeight) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          <p className="microcopy">
            这些权重由所选标签平均后归一化。改标签后，同一把枪的配件选择会重新计算。
          </p>
        </div>
      </section>

      <section className="panel profile-preview">
        <div className="panel-head">
          <div>
            <span className="eyebrow">TOP MATCHES</span>
            <h2>画像最对味的三把枪</h2>
          </div>
          <a className="inline-link" href="#/weapons">
            查看全部 {WEAPONS.length} 把
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>

        <div className="preview-weapons">
          {topWeapons.map(({ weapon, fitScore }) => (
            <a className="preview-weapon" href={`#/weapon/${weapon.id}`} key={weapon.id}>
              <span className="preview-code">{CATEGORY_META[weapon.category].code}</span>
              <span className="preview-weapon-copy">
                <strong>{weapon.name}</strong>
                <small>{weapon.tagline}</small>
              </span>
              <span className="preview-fit">
                <small>契合</small>
                <b>{Math.round(fitScore)}</b>
              </span>
              <ChevronRight size={17} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <div className="profile-bottom">
        <button type="button" className="btn btn-ghost btn-small" onClick={onRetake}>
          <RotateCcw size={15} aria-hidden="true" />
          重新做一遍问卷
        </button>
        <p>重测完成前仍会保留当前画像。</p>
      </div>

      {editing && (
        <TagEditor
          profile={profile}
          onClose={() => setEditing(false)}
          onSave={(tags) => {
            onSaveTags(tags);
            setEditing(false);
          }}
        />
      )}
    </main>
  );
}
