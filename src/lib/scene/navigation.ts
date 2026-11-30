// ページを移るときの状態を、リンク（TransitionLink）・ページの切り替え（PageTransitions）・3D（ScrollScene）で共有する
import type { ShapeName } from "./keyframes";

type Listener = () => void;

export const navigation = {
  /** 今のページを閉じている途中か（この間に3Dは次のページの形へ動き始める） */
  leaving: false,
  /** 次のページで3Dがなる形（事例の詳細へ移るとき）。わからないときは null */
  nextShape: null as ShapeName | null,
};

const listeners = new Set<Listener>();
const emit = () => listeners.forEach((listener) => listener());

export function startLeaving(nextShape: ShapeName | null) {
  navigation.leaving = true;
  navigation.nextShape = nextShape;
  emit();
}

export function finishNavigation() {
  navigation.leaving = false;
  navigation.nextShape = null;
  emit();
}

export function onNavigationChange(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 末尾の / をそろえて、同じページかどうかを比べる */
export function samePath(a: string, b: string) {
  const trim = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
  return trim(a) === trim(b);
}
