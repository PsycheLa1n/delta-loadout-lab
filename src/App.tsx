import { useEffect, useState, type ReactNode } from 'react';
import { WEAPON_BY_ID } from './data/weapons';
import type { Profile, TagId } from './types';
import { createProfile, updateProfileTags } from './lib/profile';
import { clearQuizDraft, loadProfile, saveProfile } from './lib/storage';
import { routeKey, useAppRoute } from './lib/router';
import { TopBar } from './components/TopBar';
import { Footer } from './components/Footer';
import { QuizPage } from './pages/QuizPage';
import { ProfilePage } from './pages/ProfilePage';
import { WeaponsPage } from './pages/WeaponsPage';
import { WeaponDetailPage } from './pages/WeaponDetailPage';

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const route = useAppRoute(profile !== null);
  const currentRouteKey = routeKey(route);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [currentRouteKey]);

  const handleQuizComplete = (answers: Array<number | null>) => {
    const next = createProfile(answers);
    saveProfile(next);
    clearQuizDraft();
    // 先替换 hash，再用状态触发 hash 路由的同步，避免 hashchange 监听器
    // 还持有“无画像”的旧闭包而把用户送回问卷。
    window.history.replaceState(null, '', '#/profile');
    setProfile(next);
  };

  const handleSaveTags = (tags: TagId[]) => {
    if (!profile) return;
    const next = updateProfileTags(profile, tags);
    saveProfile(next);
    setProfile(next);
  };

  const handleRetake = () => {
    clearQuizDraft();
    window.location.hash = '#/quiz';
  };

  const active =
    route.name === 'profile'
      ? 'profile'
      : route.name === 'weapons' || route.name === 'weapon'
        ? 'weapons'
        : null;
  const minimal = route.name === 'quiz';

  let page: ReactNode;
  if (route.name === 'quiz' || !profile) {
    page = <QuizPage profile={profile} onComplete={handleQuizComplete} />;
  } else if (route.name === 'profile') {
    page = <ProfilePage profile={profile} onSaveTags={handleSaveTags} onRetake={handleRetake} />;
  } else if (route.name === 'weapon') {
    const weapon = WEAPON_BY_ID[route.id];
    page = weapon ? (
      <WeaponDetailPage weapon={weapon} profile={profile} />
    ) : (
      <WeaponsPage profile={profile} />
    );
  } else {
    page = <WeaponsPage profile={profile} />;
  }

  return (
    <div className={`app app-${route.name}`}>
      <TopBar profile={profile} active={active} minimal={minimal} />
      <div className="page-root" key={currentRouteKey}>
        {page}
      </div>
      {!minimal && <Footer />}
    </div>
  );
}
