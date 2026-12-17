"use client";

import { usePathname } from "next/navigation";
import { baseOf, type SiteBase } from "./site";

/** 今のページの入口（トップか、DX向けか） */
export function useBase(): SiteBase {
  return baseOf(usePathname() ?? "/");
}
