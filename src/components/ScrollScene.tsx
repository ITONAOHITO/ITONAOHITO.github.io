"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { onZap } from "@/lib/electric/effects";
import { BAND_COPIES, TITLE_CENTER, bandSize, drawBandTexture } from "@/lib/scene/bands";
import { debug, onDebugChange } from "@/lib/scene/debug";
import {
  BACKGROUND_VARS,
  SHAPES,
  damp,
  detailKeyframes,
  homeKeyframes,
  isShape,
  layoutFor,
  nearestTone,
  plainKeyframes,
  homeAnchors,
  poseFor,
  sectionProgress,
  stateAt,
  toneCss,
  toneTint,
  topTwo,
  type Anchor,
  type SceneState,
  type ShapeName,
} from "@/lib/scene/keyframes";
import { navigation, onNavigationChange } from "@/lib/scene/navigation";
import { clearOverride, onTideChange, rippleProgress, rippleRadius, setShownTone, tide } from "@/lib/scene/tide";

const cssVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/** トップページで、事例の帯のあとに並ぶセクション */
const AFTER_WORKS = ["designs", "profile", "approach", "skills", "contact"] as const;

/** 帯の中心から上下にこの割合（帯の枠の高さに対して）の間は、その事例の形のまま止めておく */
const BAND_HOLD = 0.15;

/**
 * 背面に固定した、虹色の金属のような3Dオブジェクト。レイアウトに置くので、ページを移っても消えずに動き続ける。
 * - トップページ：セクションごとに内容に合った形になる。実績では、事例ごとのガラスの帯（data-band の枠の位置）が
 *   立体の周りを回り、正面に来た帯の事例の形になる
 * - 事例の詳細ページ（data-scene-shape）：その事例の形で、見出しの右に置く
 * - ページを移るときは、次のページの形と位置へそのまま動いていく
 * - 長押しの波紋（Tide）が背景を塗り替えたら、その色に合わせる。波紋が立体のところを通ると、立体が揺れる
 * - 文字に稲妻が走ると、立体が一瞬光って震える
 * three.js はページの表示が終わってから読み込むので、最初の表示を遅くしない。
 */
export function ScrollScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const onRoute = useRef<() => void>(() => {});

  // ページが変わったら、新しいページの枠や形を読み直す
  useEffect(() => {
    onRoute.current();
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const THREE = await import("@/lib/scene/three");
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return; // WebGLが使えない環境では何も表示しない（内容はページの文字で読める）
      }
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
      camera.position.set(0, 0, 7);
      // カメラから距離7の面で、画面の高さが何単位になるか（px と3Dの単位の換算に使う）
      const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;

      const uniforms = {
        uTime: { value: 0 },
        uShapeA: { value: 2 },
        uShapeB: { value: 2 },
        uMix: { value: 0 },
        uNoise: { value: 0 },
        uIrid: { value: 0.6 },
        uTint: { value: new THREE.Vector3(0.8, 0.84, 0.97) },
        uHue: { value: 0 },
      };
      const material = new THREE.ShaderMaterial({
        vertexShader: THREE.vertexShader,
        fragmentShader: THREE.fragmentShader,
        uniforms,
        side: THREE.DoubleSide,
      });
      // uv の格子から形を作るので、頂点の位置は使わない
      const geometry = new THREE.PlaneGeometry(1, 1, 280, 120);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      // ---- 実績の帯 ---------------------------------------------------------
      // 文字は見出しと同じフォントで描くので、フォントの読み込みを待つ（失敗したら代わりのフォントで描く）
      const fonts = {
        display: cssVar("--font-display", "Impact, sans-serif"),
        mono: cssVar("--font-mono", "monospace"),
        jp: getComputedStyle(document.body).fontFamily,
      };
      await Promise.race([
        Promise.all([
          document.fonts.load(`400 100px ${fonts.display}`),
          document.fonts.load(`500 15px ${fonts.mono}`),
          // 日本語のフォントは文字の範囲ごとに分かれているので、帯に描く事例名の文字を指定して読み込む
          document.fonts.load(
            `600 22px ${fonts.jp}`,
            [...document.querySelectorAll<HTMLElement>("[data-band-title]")].map((el) => el.dataset.bandTitle).join(""),
          ),
        ]).catch(() => undefined),
        new Promise((resolve) => window.setTimeout(resolve, 1500)),
      ]);
      if (disposed) {
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        return;
      }

      // 半径1・高さ1の筒を、帯ごとの大きさに伸ばして使う（形は全部の帯で共通）
      const bandGeometry = new THREE.CylinderGeometry(1, 1, 1, 128, 1, true);
      const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

      type Band = ReturnType<typeof createBand>;
      // 帯は事例ごとに1回だけ作り、トップページに戻ってきたら使い回す
      const bandsBySlug = new Map<string, NonNullable<Band>>();
      let bands: NonNullable<Band>[] = [];
      let bandFade = 0; // ページを移るときに帯をふわっと消す・出す

      function createBand(slot: HTMLElement, index: number) {
        const d = slot.dataset;
        const image = drawBandTexture(
          {
            no: Number(d.bandNo),
            titleEn: d.bandTitleEn ?? "",
            title: d.bandTitle ?? "",
            meta: d.bandMeta ?? "",
            tags: (d.bandTags ?? "").split("|").filter(Boolean),
          },
          fonts,
        );
        if (!image) return null;
        const texture = new THREE.CanvasTexture(image);
        texture.wrapS = THREE.RepeatWrapping;
        texture.anisotropy = maxAnisotropy;
        const bandUniforms = {
          uText: { value: texture },
          uCopies: { value: BAND_COPIES },
          uAlpha: { value: 1 },
          uFocus: { value: 0 },
          uTime: uniforms.uTime,
        };
        const bandMaterial = new THREE.ShaderMaterial({
          vertexShader: THREE.bandVertexShader,
          fragmentShader: THREE.bandFragmentShader,
          uniforms: bandUniforms,
          side: THREE.DoubleSide, // 透明なので、奥（内側）→ 手前（外側）の順に2回に分けて描かれる
          transparent: true,
          depthWrite: false,
        });
        const bandMesh = new THREE.Mesh(bandGeometry, bandMaterial);
        bandMesh.frustumCulled = false;
        bandMesh.renderOrder = 2;
        bandMesh.visible = false;
        scene.add(bandMesh);
        return {
          slot,
          link: slot.querySelector("a"),
          shape: (isShape(d.bandShape) ? d.bandShape : "sphere") as ShapeName,
          mesh: bandMesh,
          material: bandMaterial,
          texture,
          uniforms: bandUniforms,
          // 事例名が正面に来る向きから始め、帯ごとに逆向きに回す
          angle: -2 * Math.PI * (TITLE_CENTER / BAND_COPIES),
          direction: index % 2 === 0 ? 1 : -1,
          focus: 0,
          focusTarget: 0,
          top: 0,
          height: 0,
        };
      }

      // 帯のリンクにマウスやフォーカスが乗ったら、その帯の回転をゆるめる
      let unbindFocus = () => {};
      const root = document.documentElement;

      /** 今のページにある帯の枠を探して、帯と結びつける */
      const bind = () => {
        unbindFocus();
        const slots = [...document.querySelectorAll<HTMLElement>("[data-band]")];
        bands = slots.flatMap((slot, i) => {
          const slug = slot.dataset.bandSlug ?? String(i);
          let band = bandsBySlug.get(slug) ?? null;
          if (!band) {
            band = createBand(slot, i);
            if (!band) return [];
            bandsBySlug.set(slug, band);
          }
          band.slot = slot;
          band.link = slot.querySelector("a");
          band.focusTarget = 0;
          return [band];
        });
        for (const band of bandsBySlug.values()) if (!bands.includes(band)) band.mesh.visible = false;
        root.classList.toggle("has-bands", bands.length > 0);

        const offs = bands.map((band) => {
          const on = () => (band.focusTarget = 1);
          const off = () => (band.focusTarget = 0);
          const link = band.link;
          link?.addEventListener("pointerenter", on);
          link?.addEventListener("pointerleave", off);
          link?.addEventListener("focus", on);
          link?.addEventListener("blur", off);
          return () => {
            link?.removeEventListener("pointerenter", on);
            link?.removeEventListener("pointerleave", off);
            link?.removeEventListener("focus", on);
            link?.removeEventListener("blur", off);
          };
        });
        unbindFocus = () => offs.forEach((off) => off());
      };

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

      let width = 0;
      let height = 0;
      let frames: SceneState[] = plainKeyframes();
      let anchors: Anchor[] = [0];
      // ページの先頭からの位置。offsetTop を足し合わせて測り、transform を無視する
      // （読み込み直後やページの切り替えで .page が下から上がってくる最中に測っても、位置がずれないように）
      const docTop = (el: Element) => {
        let y = 0;
        for (let node = el as HTMLElement | null; node; node = node.offsetParent as HTMLElement | null)
          y += node.offsetTop;
        return y;
      };
      const centerOf = (id: string, fallback: number) => {
        const el = document.getElementById(id);
        return el ? docTop(el) + el.getBoundingClientRect().height / 2 : fallback;
      };

      /** 画面の大きさと、今のページの基準の位置・状態の並びを測り直す */
      const measure = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        const layout = layoutFor(width, height);

        for (const band of bands) {
          band.top = docTop(band.slot);
          band.height = band.slot.offsetHeight;
        }
        const detail = document.querySelector<HTMLElement>("[data-scene-shape]");
        if (bands.length > 0) {
          frames = homeKeyframes(
            layout,
            bands.map((b) => b.shape),
          );
          // セクションの見出し（なければセクションの上端）と、セクションの下端
          const section = (id: string) => {
            const el = document.getElementById(id);
            const head = el?.querySelector(".section-head, .contact__eyebrow");
            const top = el ? docTop(el) : 0;
            const titleTop = head ? docTop(head) : top;
            const bottom = el ? top + el.getBoundingClientRect().height : top;
            const headCenter = head ? titleTop + head.getBoundingClientRect().height / 2 : titleTop;
            return { titleTop, bottom, headCenter, center: (top + bottom) / 2 };
          };
          const hero = section("top");
          const works = section("works");
          anchors = homeAnchors({
            viewport: height,
            hero: { center: centerOf("top", height / 2), bottom: hero.bottom },
            works,
            // 帯が画面の中央付近にある間は、その事例の形のまま止めておく（形が変わり切ってから次の帯へ移る）
            bands: bands.map((b) => ({ center: b.top + b.height / 2, hold: b.height * BAND_HOLD })),
            sections: AFTER_WORKS.filter((id) => id !== "contact").map(section),
            contact: section("contact"),
            pageEnd: document.documentElement.scrollHeight - height / 2,
          });
        } else if (detail) {
          const shape = detail.dataset.sceneShape;
          frames = detailKeyframes(layout, isShape(shape) ? shape : "knot");
          // 最初の画面では見出しの右、1画面ほど読み進めると右下へ
          anchors = [height / 2, height * 1.4];
        } else {
          frames = plainKeyframes();
          anchors = [0];
        }
      };

      let progress = 0;
      const targetState = (): SceneState => {
        // ページを閉じている途中は、次のページの形と位置へ先に動き始める
        if (navigation.leaving && navigation.nextShape) {
          return detailKeyframes(layoutFor(width, height), navigation.nextShape)[0];
        }
        progress = sectionProgress(anchors, window.scrollY + height / 2);
        return stateAt(progress, frames);
      };

      bind();
      measure();
      let current: SceneState = targetState();
      let rotation = 0;
      let intro = 0; // 読み込み直後にふわっと出す
      let zap = 0; // 稲妻が落ちたときの光（すぐに消える）
      let wobble = 0; // 波紋が立体を通るときの揺れ
      // 波紋で塗り替えた色をどれだけ混ぜるか（0〜1）。スクロールして離れると 0 へ戻す
      let tideMix = 0;
      let tideTarget: typeof tide.override = null;
      let tideReleased = false; // 一度離れたら、戻ってきても塗り替えた色にはしない
      let fps = 60;
      let lastScroll = window.scrollY;
      let spin = 0; // スクロールの速さに合わせて、帯の回転を一時的に速くする
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      let last = performance.now();
      let frame = 0;
      let running = false;

      // 背景のグラデーションの色（CSSの変数）。変わったときだけ書き換える
      const colorVars = BACKGROUND_VARS;
      const lastColors = new Map<string, string>();
      const applyColors = (colors: number[]) => {
        for (const [name, key] of colorVars) {
          const value = toneCss(colors, key);
          if (lastColors.get(name) === value) continue;
          lastColors.set(name, value);
          root.style.setProperty(name, value);
        }
      };

      const render = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        const still = reduceMotion.matches;
        const k = 1 - Math.exp(-6 * dt);
        // ページを移るときは、少しゆっくり動かして、つながりが見えるようにする
        current = still ? targetState() : damp(current, targetState(), dt, navigation.leaving ? 3.2 : 5);
        fps += (1 / Math.max(dt, 1e-3) - fps) * 0.05;
        zap = still ? 0 : zap * Math.exp(-5 * dt);
        pointer.x += (pointer.tx - pointer.x) * k;
        pointer.y += (pointer.ty - pointer.y) * k;
        intro = still ? 1 : Math.min(1, intro + dt / 1.2);
        // 波紋が立体の中心を通るときに揺らす（輪の位置と、立体までの距離の差が小さいほど強く）
        const centerX = ((current.x + 1) / 2) * width;
        const centerY = ((1 - current.y) / 2) * height;
        let wave = 0;
        for (const ripple of tide.ripples) {
          if (now < ripple.start) continue;
          const gap = rippleRadius(ripple, now) - Math.hypot(ripple.x - centerX, ripple.y - centerY);
          wave += ripple.amp * Math.exp(-((gap / 150) ** 2)) * (1 - rippleProgress(ripple, now));
        }
        wobble = still ? 0 : wobble + (Math.min(wave, 1.2) - wobble) * (1 - Math.exp(-10 * dt));
        const energy = wobble + zap;
        if (!still) {
          rotation += dt * (0.22 + energy * 0.9);
          uniforms.uTime.value += dt * (1 + energy * 2.5);
        }

        const visibleWidth = visibleHeight * camera.aspect;
        const fit = Math.min(1, camera.aspect) * 1.25;
        const pop = 1 + wobble * 0.07 + zap * 0.05 + (1 - intro) * -0.15;
        mesh.position.set((current.x * visibleWidth) / 2, (current.y * visibleHeight) / 2, 0);
        mesh.scale.setScalar(current.scale * fit * pop);
        // 形に合わせた向き：立体はぐるぐる回し、板のような形は正面を向けたまま揺らす
        const pose = poseFor(current.weights);
        const turn = Math.atan2(Math.sin(rotation), Math.cos(rotation)); // -π〜π にそろえる
        const sway = Math.sin(rotation * 1.6) * 0.5;
        mesh.rotation.set(
          pose.x + current.tilt * 0.35 * pose.spin + pointer.y * 0.25,
          pose.spin * (turn + current.tilt) + (1 - pose.spin) * sway + pointer.x * 0.35,
          pose.z +
            current.tilt * 0.15 * pose.spin +
            pose.roll * Math.atan2(Math.sin(rotation * 1.5), Math.cos(rotation * 1.5)),
        );
        const shapes = topTwo(current.weights);
        uniforms.uShapeA.value = shapes.a;
        uniforms.uShapeB.value = shapes.b;
        uniforms.uMix.value = shapes.mix;
        uniforms.uNoise.value = current.noise + wobble * 0.38 + zap * 0.22;
        uniforms.uIrid.value = 0.6 + zap * 0.5;

        // 波紋で塗り替えた色：塗り替えた瞬間は、その色をそのまま使う（波紋の円と継ぎ目を出さない）。
        // 塗り替えた場所から画面の半分ほどスクロールしたら、セクションの色へゆっくり戻す
        const override = tide.override;
        if (override !== tideTarget) {
          if (override) {
            tideMix = 1;
            tideReleased = false;
          }
          tideTarget = override;
        }
        let colors = current.colors;
        let hue = current.hue;
        if (tideTarget) {
          if (Math.abs(window.scrollY - tideTarget.scrollY) > height * 0.5) tideReleased = true;
          tideMix = tideReleased ? (still ? 0 : tideMix * Math.exp(-2.6 * dt)) : 1;
          if (tideMix < 0.004) {
            tideMix = 0;
            tideTarget = null;
            clearOverride();
          } else {
            const to = tideTarget;
            colors = colors.map((c, i) => c + (to.colors[i] - c) * tideMix);
            hue = hue + (to.hue - hue) * tideMix;
          }
        }
        // スクロールに合わせて、背景と立体の色合いを変える
        uniforms.uTint.value.set(...toneTint(colors));
        uniforms.uHue.value = hue;
        applyColors(colors);
        setShownTone(nearestTone(colors));

        // 帯：ページ上の枠と同じ位置に置き、立体の周りを回す
        const scrollY = window.scrollY;
        const speed = Math.abs(scrollY - lastScroll) / Math.max(dt, 1 / 120);
        lastScroll = scrollY;
        spin += (Math.min(speed / 1200, 2) - spin) * (1 - Math.exp(-4 * dt));
        const fadeTarget = navigation.leaving || bands.length === 0 ? 0 : 1;
        bandFade = still ? fadeTarget : bandFade + (fadeTarget - bandFade) * (1 - Math.exp(-8 * dt));
        const unitsPerPx = visibleHeight / height;
        for (const band of bands) {
          const centerOnScreen = band.top + band.height / 2 - scrollY;
          const visible = bandFade > 0.01 && Math.abs(centerOnScreen - height / 2) < height / 2 + band.height;
          band.mesh.visible = visible;
          if (!visible) continue;
          band.focus = still ? band.focusTarget : band.focus + (band.focusTarget - band.focus) * k;
          if (!still) band.angle += dt * band.direction * (0.16 + spin * 0.9) * (1 - band.focus * 0.85);
          const size = bandSize(band.height);
          band.mesh.position.set(0, (height / 2 - centerOnScreen) * unitsPerPx, 0);
          band.mesh.scale.set(size.radius * unitsPerPx, size.height * unitsPerPx, size.radius * unitsPerPx);
          band.mesh.rotation.set(0, band.angle, 0);
          band.uniforms.uFocus.value = band.focus;
          band.uniforms.uAlpha.value = bandFade;
        }

        material.wireframe = debug.on;
        renderer.render(scene, camera);
        const eased = intro * intro * (3 - 2 * intro);
        canvas.style.opacity = (current.opacity * eased).toFixed(3);

        if (debug.on) {
          const stats = debug.stats;
          stats.fps = fps;
          stats.progress = progress;
          stats.shapeA = SHAPES[shapes.a];
          stats.shapeB = SHAPES[shapes.b];
          stats.mix = shapes.mix;
          stats.tone = tide.shown + (tideTarget ? ` (wave ${tideMix.toFixed(2)})` : "");
          stats.ripples = tide.ripples.length;
          // ワイヤーフレームのときは、三角形ではなく線の数になる
          stats.triangles = renderer.info.render.triangles + renderer.info.render.lines;
          stats.calls = renderer.info.render.calls;
          stats.dpr = renderer.getPixelRatio();
        }

        if (running && !still) frame = requestAnimationFrame(render);
        else running = false;
      };

      const play = () => {
        if (running || document.hidden) return;
        running = true;
        last = performance.now();
        frame = requestAnimationFrame(render);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(frame);
      };
      // 動きを減らす設定のときは、スクロールしたときだけ描き直す
      const onScroll = () => (reduceMotion.matches ? requestAnimationFrame(render) : play());
      const onResize = () => {
        measure();
        onScroll();
      };
      const onVisibility = () => (document.hidden ? stop() : onScroll());
      const onPointer = (e: PointerEvent) => {
        if (!finePointer.matches) return;
        pointer.tx = (e.clientX / width) * 2 - 1;
        pointer.ty = (e.clientY / height) * 2 - 1;
      };
      onRoute.current = () => {
        bind();
        measure();
        onScroll();
      };

      const resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(document.body);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      reduceMotion.addEventListener("change", onScroll);
      const offTide = onTideChange(onScroll);
      const offDebug = onDebugChange(onScroll);
      const offZap = onZap((strength) => {
        zap = Math.min(1.5, zap + strength);
        onScroll();
      });
      const offNavigation = onNavigationChange(onScroll);
      onScroll();

      cleanup = () => {
        stop();
        offTide();
        offDebug();
        offZap();
        offNavigation();
        unbindFocus();
        onRoute.current = () => {};
        resizeObserver.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", onVisibility);
        reduceMotion.removeEventListener("change", onScroll);
        root.classList.remove("has-bands");
        for (const [name] of colorVars) root.style.removeProperty(name);
        geometry.dispose();
        material.dispose();
        bandGeometry.dispose();
        for (const band of bandsBySlug.values()) {
          band.material.dispose();
          band.texture.dispose();
        }
        renderer.dispose();
      };
    };

    // ページの表示を優先し、手が空いてから読み込む
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => void start());

    return () => {
      disposed = true;
      cancelIdle(handle);
      cleanup();
    };
  }, []);

  return <canvas ref={canvasRef} className="scene" aria-hidden="true" />;
}
