import React, { useCallback, useEffect, useRef, useState } from 'react';

// Jedna neonová linka přes celou aplikaci (boční menu i hlavní panel) ve výšce spodku hlavičky stránky –
// stejně jako v Bráně: logo v menu a hlavička panelu jsou jeden celek, svislý předěl menu začíná až pod linkou.
// Po zobrazení (a po přepnutí sekce) po lince jednou proběhne světelný puls.
//
// Výšku linky určuje hlavička stránky: komponenta s hlavičkou dá na svůj prvek ref z useAppRuleAnchor().
// Ten zapíše spodní hranu hlavičky (vůči .vr-shell) do proměnné --vr-rule-top na <html> a přidá třídu
// vr-has-rule. Bez hlavičky (telefon, obrazovky bez hlavičky) se linka nekreslí a předěl menu jde přes celou výšku.

let anchors = 0;

/** Ref pro hlavičku stránky – linka aplikace vede po její spodní hraně. Callback ref: funguje i pro hlavičku,
 *  která se zobrazí později (po načtení účtu). */
export function useAppRuleAnchor<T extends HTMLElement>() {
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), []);
  return useCallback((el: T | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!el) return;
    const root = document.documentElement;
    let active = false;
    const measure = () => {
      const shell = el.closest('.vr-shell');
      // Skrytá hlavička (display: none – telefon) linku neurčuje
      const visible = !!shell && el.offsetParent !== null && el.offsetHeight > 0;
      if (visible) {
        const top = el.getBoundingClientRect().bottom - shell!.getBoundingClientRect().top;
        root.style.setProperty('--vr-rule-top', `${Math.round(top) - 1}px`);
      }
      if (visible !== active) {
        active = visible;
        anchors += visible ? 1 : -1;
        root.classList.toggle('vr-has-rule', anchors > 0);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    cleanup.current = () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      if (active) {
        anchors -= 1;
        root.classList.toggle('vr-has-rule', anchors > 0);
      }
    };
  }, []);
}

/** Linka přes aplikaci. Puls proběhne po zobrazení – App ji při přepnutí sekce vytvoří znovu (key). */
export const AppRule: React.FC = () => {
  const [run, setRun] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRun(true), 400);
    return () => clearTimeout(t);
  }, []);
  return <span aria-hidden="true" className={`vr-app-rule ${run ? 'vr-app-rule-run' : ''}`} />;
};
