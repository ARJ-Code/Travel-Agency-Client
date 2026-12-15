// adds the jest-dom matchers (toBeInTheDocument, toHaveTextContent...) to expect
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import i18n from "./i18n";

afterEach(() => cleanup());

// the texts of the tests are the English ones
await i18n.changeLanguage("en");

// jsdom has no matchMedia, which antd and useIsMobile read
if (!window.matchMedia)
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });

// nor ResizeObserver, which antd uses to measure some components
if (!window.ResizeObserver)
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
