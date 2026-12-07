import { createContext, useCallback, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { ScrollTrigger } from './gsap';
import { getLenis } from './scroll';

export type RouteMatch =
  | { page: 'home' }
  | { page: 'what-we-write' }
  | { page: 'scripts' }
  | { page: 'how-we-write' }
  | { page: 'work' }
  | { page: 'case-study'; slug: string }
  | { page: 'work-with-us' }
  | { page: 'faq' }
  | { page: 'start'; mode?: 'audit' | 'session' }
  | { page: '404' };

export function parseLocation(pathname: string, search: string): RouteMatch {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (clean === '/') return { page: 'home' };
  if (clean === '/what-we-write') return { page: 'what-we-write' };
  if (clean === '/scripts') return { page: 'scripts' };
  if (clean === '/how-we-write') return { page: 'how-we-write' };
  if (clean === '/work') return { page: 'work' };
  if (clean.startsWith('/work/')) {
    const slug = clean.slice('/work/'.length);
    if (slug && !slug.includes('/')) return { page: 'case-study', slug };
    return { page: '404' };
  }
  if (clean === '/work-with-us') return { page: 'work-with-us' };
  if (clean === '/faq') return { page: 'faq' };
  if (clean === '/start') {
    const mode = params.get('mode') === 'audit' ? 'audit' : 'session';
    return { page: 'start', mode };
  }
  return { page: '404' };
}

type RouterCtx = {
  pathname: string;
  search: string;
  route: RouteMatch;
  navigate: (to: string) => void;
};

const Ctx = createContext<RouterCtx | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const nextPath = url.pathname;
    const nextSearch = url.search;
    const nextHash = url.hash;

    if (nextPath === window.location.pathname && nextSearch === window.location.search && !nextHash) {
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(0, { duration: 1.2 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    window.history.pushState({}, '', nextPath + nextSearch + nextHash);
    setLoc({ pathname: nextPath, search: nextSearch });

    requestAnimationFrame(() => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
      const lenis = getLenis();
      if (nextHash) {
        const el = document.querySelector(nextHash) as HTMLElement | null;
        if (el) {
          if (lenis) lenis.scrollTo(el, { duration: 1.1 });
          else el.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        if (lenis) lenis.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      }
      window.setTimeout(() => ScrollTrigger.refresh(), 120);
    });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setLoc({ pathname: window.location.pathname, search: window.location.search });
      requestAnimationFrame(() => {
        ScrollTrigger.getAll().forEach((st) => st.kill());
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
        window.setTimeout(() => ScrollTrigger.refresh(), 120);
      });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const route = parseLocation(loc.pathname, loc.search);

  return (
    <Ctx.Provider value={{ pathname: loc.pathname, search: loc.search, route, navigate }}>
      {children}
    </Ctx.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

export function setPageMeta(title: string, description: string) {
  document.title = title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', description);
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
};

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate, pathname } = useRouter();
  const cleanTarget = to.split('?')[0].split('#')[0] || '/';
  const cleanCurrent = pathname.replace(/\/+$/, '') || '/';
  const isActive = cleanTarget === '/' ? cleanCurrent === '/' : cleanCurrent === cleanTarget || cleanCurrent.startsWith(cleanTarget + '/');

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (to.startsWith('http') || to.startsWith('mailto:')) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} aria-current={isActive ? 'page' : undefined} {...rest}>
      {children}
    </a>
  );
}
