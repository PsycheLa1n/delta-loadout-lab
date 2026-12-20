import { ArrowLeft, ChevronRight, Crosshair, ScanLine } from 'lucide-react';
import { TAG_BY_ID } from '../data/tags';
import type { Profile } from '../types';
import { Logo } from './Logo';

interface TopBarProps {
  profile: Profile | null;
  active: 'weapons' | 'profile' | null;
  minimal?: boolean;
}

export function TopBar({ profile, active, minimal = false }: TopBarProps) {
  const brandHref = profile ? (minimal ? '#/profile' : '#/weapons') : '#/quiz';
  const primaryTag = profile?.tags[0] ? TAG_BY_ID[profile.tags[0]]?.label : null;

  return (
    <header className={`topbar${minimal ? ' topbar-minimal' : ''}`}>
      <div className="topbar-inner">
        <a className="brand" href={brandHref} aria-label="改枪实验室首页">
          <Logo />
          <span className="brand-text">
            <strong>改枪实验室</strong>
            <small>DELTA LOADOUT LAB</small>
          </span>
        </a>

        {minimal ? (
          <div className="topbar-minimal-right">
            <span className="unofficial-pill">非官方玩家工具</span>
            {profile && (
              <a className="topbar-back" href="#/profile">
                <ArrowLeft size={15} aria-hidden="true" />
                返回画像
              </a>
            )}
          </div>
        ) : (
          <>
            <nav className="top-nav" aria-label="主导航">
              <a
                href="#/weapons"
                className={active === 'weapons' ? 'active' : undefined}
                aria-current={active === 'weapons' ? 'page' : undefined}
              >
                <Crosshair size={16} strokeWidth={1.8} aria-hidden="true" />
                <span className="nav-label">枪械库</span>
              </a>
              <a
                href="#/profile"
                className={active === 'profile' ? 'active' : undefined}
                aria-current={active === 'profile' ? 'page' : undefined}
              >
                <ScanLine size={16} strokeWidth={1.8} aria-hidden="true" />
                <span className="nav-label">我的画像</span>
              </a>
            </nav>

            <div className="topbar-right">
              {profile ? (
                <a className="profile-chip" href="#/profile" aria-label={`查看我的画像：${primaryTag ?? '玩家'}`}>
                  <span className="profile-dot" aria-hidden="true" />
                  <span className="profile-chip-text">{primaryTag ?? '我的画像'}</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </a>
              ) : (
                <a className="profile-chip" href="#/quiz">
                  开始分析
                  <ChevronRight size={15} aria-hidden="true" />
                </a>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
