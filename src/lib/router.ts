"use client";

import { useRouter, useParams as useNextParams, useSearchParams as useNextSearchParams, usePathname } from "next/navigation";
import { useCallback, useMemo } from "react";

export function useNavigate() {
  const router = useRouter();
  return useCallback((to: string) => router.push(to), [router]);
}

export function useParams<T extends Record<string, string | string[]> = Record<string, string>>(): T {
  return useNextParams() as T;
}

export type SearchParamsInit = URLSearchParams | Record<string, string | number | boolean | undefined | null>;

export function useSearchParams(): [URLSearchParams, (next: SearchParamsInit, options?: { replace?: boolean }) => void] {
  const nextParams = useNextSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const params = useMemo(() => new URLSearchParams(nextParams.toString()), [nextParams]);
  const setParams = useCallback(
    (next: SearchParamsInit, options?: { replace?: boolean }) => {
      const params = next instanceof URLSearchParams ? next : new URLSearchParams(
        Object.entries(next)
          .filter(([, value]) => value !== undefined && value !== null && value !== "")
          .map(([key, value]) => [key, String(value)])
      );
      const query = params.toString();
      const href = query ? pathname + "?" + query : pathname;
      if (options?.replace) router.replace(href);
      else router.push(href);
    },
    [pathname, router]
  );
  return [params, setParams];
}

export { usePathname };
