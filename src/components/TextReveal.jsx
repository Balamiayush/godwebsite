
"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCleanGSAP } from "@/shared/useCleanGSAP";

gsap.registerPlugin(SplitText, ScrollTrigger);

export default function TextReveal({
  children,
  animateOnScroll = true,
  delay = 0,
}) {
  const containerRef = useCleanGSAP(({ gsap, ScrollTrigger, scope }) => {
    const el = scope;

    if (!el) return;

    let splitInstances = [];
    let lines = [];
    let resizeObserver;

    const killPrevious = () => {
      splitInstances.forEach((s) => s.revert());
      splitInstances = [];
      lines = [];
      ScrollTrigger.refresh();
    };

    const create = async () => {
      killPrevious();
      await document.fonts.ready;

      const elements = el.hasAttribute("data-copy-wrapper")
        ? Array.from(el.children)
        : [el];

      elements.forEach((node) => {
        const split = SplitText.create(node, {
          type: "lines",
          mask: "lines",
        });

        split.lines.forEach((line) => {
          gsap.set(line, { display: "block", overflow: "hidden" });
        });

        splitInstances.push(split);
        lines.push(...split.lines);
      });

      gsap.set(lines, { yPercent: 100 });

      const tweenVars = {
        yPercent: 0,
        duration: 1,
        stagger: 0.08,
        ease: "power4.out",
        delay,
      };

      // Kill old triggers inside scope before creating new ones
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === el) t.kill();
      });

      if (animateOnScroll) {
        gsap.to(lines, {
          ...tweenVars,
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            once: false,
            invalidateOnRefresh: true,
          },
        });
      } else {
        gsap.to(lines, tweenVars);
      }

      ScrollTrigger.refresh();
    };

    create();

    // Debounced ResizeObserver (fixes loop + duplication bug)
    let resizeTimeout;

    resizeObserver = new ResizeObserver(() => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        create();
      }, 150);
    });

    resizeObserver.observe(el);

    return () => {
      resizeObserver?.disconnect();
      clearTimeout(resizeTimeout);

      killPrevious();

      splitInstances.forEach((s) => s.revert());
      splitInstances = [];

      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [animateOnScroll, delay]);

  if (React.Children.count(children) === 1) {
    return React.cloneElement(children, { ref: containerRef });
  }

  return <div ref={containerRef} data-copy-wrapper>{children}</div>;
}