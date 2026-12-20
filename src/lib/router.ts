import { useEffect, useState } from 'react';
import { WEAPON_BY_ID } from '../data/weapons';

export type AppRoute =
  | { name: 'quiz' }
  | { name: 'profile' }
  | { name: 'weapons' }
  | { name: 'weapon'; id: string }
  | { name: 'root' };

export function parseHash(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, '').split('?')[0];
  const [first, second] = clean.split('/');
  if (first === 'quiz') return { name: 'quiz' };
  if (first === 'profile') return { name: 'profile' };
  if (first === 'weapons') return { name: 'weapons' };
  if (first === 'weapon' && second && WEAPON_BY_ID[second]) {
    return { name: 'weapon', id: second };
  }
  return { name: 'root' };
}

export function resolveRoute(route: AppRoute, hasProfile: boolean): AppRoute {
  if (!hasProfile && route.name !== 'quiz') return { name: 'quiz' };
  if (route.name === 'root') return { name: hasProfile ? 'weapons' : 'quiz' };
  if (route.name === 'weapon' && !WEAPON_BY_ID[route.id]) {
    return { name: hasProfile ? 'weapons' : 'quiz' };
  }
  return route;
}

export function routeToHash(route: AppRoute): string {
  if (route.name === 'quiz') return '#/quiz';
  if (route.name === 'profile') return '#/profile';
  if (route.name === 'weapons') return '#/weapons';
  if (route.name === 'weapon') return `#/weapon/${route.id}`;
  return '#/';
}

export function routeKey(route: AppRoute): string {
  return route.name === 'weapon' ? `weapon-${route.id}` : route.name;
}

export function useAppRoute(hasProfile: boolean): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() => {
    const initial = typeof window === 'undefined' ? { name: 'root' as const } : parseHash(window.location.hash);
    return resolveRoute(initial, hasProfile);
  });

  useEffect(() => {
    const sync = () => {
      const parsed = parseHash(window.location.hash);
      const resolved = resolveRoute(parsed, hasProfile);
      setRoute(resolved);
      const targetHash = routeToHash(resolved);
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    };

    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [hasProfile]);

  return route;
}
