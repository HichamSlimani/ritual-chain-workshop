import gsap from "gsap";

export function pulseElement(target: Element | null, color = "rgba(191,167,255,0.5)") {
  if (!target) return;
  gsap.fromTo(
    target,
    { boxShadow: `0 0 0 0 ${color}` },
    { boxShadow: `0 0 44px -8px ${color}`, duration: 0.45, yoyo: true, repeat: 1, ease: "power2.out" },
  );
}

export function rotateKey(target: Element | null) {
  if (!target) return;
  gsap.fromTo(target, { rotate: -18 }, { rotate: 28, duration: 0.7, ease: "back.out(1.7)" });
}

export function scanCompiler(target: Element | null) {
  if (!target) return;
  gsap.fromTo(target, { xPercent: -120, opacity: 0 }, { xPercent: 120, opacity: 1, duration: 1.1, ease: "power3.inOut" });
}
