"use client";

import { useEffect, useRef, useState } from "react";
import "./section-navigation.css";

const sections = [
  { id: "top", label: "首页" },
  { id: "commerce", label: "视频作品" },
  { id: "agents", label: "智能体开发" },
  { id: "work", label: "制作方法" },
  { id: "ability", label: "专业能力" },
  { id: "about", label: "关于我" },
  { id: "contact", label: "面试联系" },
];

export default function SectionNavigation() {
  const [active, setActive] = useState("top");
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const targets = sections.flatMap(({ id }) => {
      const element = document.getElementById(id);
      return element ? [element] : [];
    });
    const updateActive = () => {
      const marker = Math.max(112, window.innerHeight * 0.26);
      const lastSection = targets.findLast(element => element.getBoundingClientRect().top <= marker);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? "contact" : lastSection?.id ?? "top");
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setExpanded(false);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [expanded]);

  return (
    <nav
      className="section-navigation"
      aria-label="页面板块导航"
      data-expanded={expanded}
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}
    >
      <button
        className="section-navigation__toggle"
        type="button"
        aria-expanded={expanded}
        aria-controls="section-navigation-links"
        aria-label={expanded ? "关闭页面导航" : "打开页面导航"}
        ref={toggle}
        onClick={() => setExpanded((value) => !value)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d={expanded ? "M5 5l14 14M19 5L5 19" : "M3 6h18M3 12h18M3 18h18"} />
        </svg>
      </button>
      <ol className="section-navigation__links" id="section-navigation-links">
        {sections.map(({ id, label }, index) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-label={label}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setExpanded(false)}
            >
              <span className="section-navigation__label">{label}</span>
              <span className="section-navigation__index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
