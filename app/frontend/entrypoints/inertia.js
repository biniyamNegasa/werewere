import { createInertiaApp } from "@inertiajs/react";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { Toaster } from "@/components/ui/sonner";

const pages = import.meta.glob("../pages/**/*.jsx");

createInertiaApp({
  resolve: async (name) => {
    const loader = pages[`../pages/${name}.jsx`];
    if (!loader) {
      console.error(`Missing Inertia page component: '${name}.jsx'`);
      return undefined;
    }
    return loader();
  },

  setup({ el, App, props }) {
    if (el) {
      createRoot(el).render(
        createElement(
          ThemeProvider,
          null,
          createElement(App, props),
          createElement(Toaster, { position: "top-right", richColors: true }),
        ),
      );
    } else {
      console.error(
        "Missing root element.\n\n" +
          "If you see this error, it probably means you load Inertia.js on non-Inertia pages.\n" +
          'Consider moving <%= vite_javascript_tag "inertia" %> to the Inertia-specific layout instead.',
      );
    }
  },
});
