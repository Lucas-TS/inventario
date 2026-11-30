(function () {
  const themeKey = "inventario-theme";
  const colorSchemeKey = "inventario-color-scheme";
  const colorSchemes = {
    blue: { name: "Azul", color: "#158cba" },
    red: { name: "Vermelho", color: "#c0392b" },
    green: { name: "Verde", color: "#27864a" },
    purple: { name: "Roxo", color: "#7046a8" },
  };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function converterParaHsl(cor) {
    let rgb;
    const hexMatch = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(cor);
    const hslMatch = /^hsl\(\s*([\d.]+)(?:deg)?\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)$/i.exec(cor);

    if (hexMatch) {
      let hex = hexMatch[1];
      if (hex.length === 3) {
        hex = hex.split("").map((digito) => digito + digito).join("");
      }
      rgb = [
        parseInt(hex.slice(0, 2), 16) / 255,
        parseInt(hex.slice(2, 4), 16) / 255,
        parseInt(hex.slice(4, 6), 16) / 255,
      ];
    } else if (hslMatch) {
      return {
        h: ((Number(hslMatch[1]) % 360) + 360) % 360,
        s: clamp(Number(hslMatch[2]) / 100, 0, 1),
        l: clamp(Number(hslMatch[3]) / 100, 0, 1),
      };
    } else {
      const rgbMatch = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(cor);
      if (!rgbMatch) return null;
      rgb = [
        clamp(Number(rgbMatch[1]) / 255, 0, 1),
        clamp(Number(rgbMatch[2]) / 255, 0, 1),
        clamp(Number(rgbMatch[3]) / 255, 0, 1),
      ];
    }

    const [r, g, b] = rgb;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (delta !== 0) {
      s = delta / (1 - Math.abs(2 * l - 1));
      switch (max) {
        case r:
          h = 60 * (((g - b) / delta) % 6);
          break;
        case g:
          h = 60 * ((b - r) / delta + 2);
          break;
        default:
          h = 60 * ((r - g) / delta + 4);
      }
    }

    return { h: (h + 360) % 360, s, l };
  }

  window.corPorTema = function (cor) {
    if (document.documentElement.dataset.theme !== "dark") return cor;

    const hsl = converterParaHsl(cor);
    if (!hsl) return cor;

    if (hsl.s < 0.08) {
      hsl.s = 0;
      hsl.l = clamp(hsl.l + 0.08, 0.35, 0.75);
    } else {
      hsl.s *= 0.68;
      hsl.l = clamp(0.42 + (hsl.l - 0.5) * 0.18, 0.32, 0.48);
    }

    return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s * 100)}%, ${Math.round(hsl.l * 100)}%)`;
  };

  let savedTheme = null;
  let savedColorScheme = null;

  try {
    savedTheme = localStorage.getItem(themeKey);
    savedColorScheme = localStorage.getItem(colorSchemeKey);
  } catch (error) {
    console.warn("Não foi possível carregar as preferências visuais.", error);
  }

  const initialTheme = savedTheme === "dark" ? "dark" : "light";
  const initialColorScheme = Object.hasOwn(colorSchemes, savedColorScheme)
    ? savedColorScheme
    : "blue";
  let selectedColorScheme = initialColorScheme;
  document.documentElement.dataset.theme = initialTheme;
  document.documentElement.dataset.colorTheme = initialColorScheme;

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme } }));
    const toggle = document.querySelector("[data-theme-toggle]");

    if (toggle) {
      const nextTheme = theme === "dark" ? "light" : "dark";
      const label = nextTheme === "dark" ? "Ativar tema escuro" : "Ativar tema claro";
      toggle.setAttribute("aria-label", label);
      toggle.setAttribute("title", label);
    }

    try {
      localStorage.setItem(themeKey, theme);
    } catch (error) {
      console.warn("Não foi possível salvar a preferência de tema.", error);
    }
  }

  function setColorScheme(colorScheme) {
    if (!Object.hasOwn(colorSchemes, colorScheme)) return;

    selectedColorScheme = colorScheme;
    document.documentElement.dataset.colorTheme = colorScheme;
    document.dispatchEvent(
      new CustomEvent("colorschemechange", { detail: { colorScheme: colorScheme } })
    );

    try {
      localStorage.setItem(colorSchemeKey, colorScheme);
    } catch (error) {
      console.warn("Não foi possível salvar a preferência de cores.", error);
    }
  }

  function closeColorSchemeMenu(restoreSelection = true) {
    const menu = document.querySelector(".color-scheme-menu");
    if (!menu) return;

    if (restoreSelection) {
      document.documentElement.dataset.colorTheme = selectedColorScheme;
    }

    menu.remove();
    document.querySelectorAll("[data-color-picker]").forEach((button) => {
      button.setAttribute("aria-expanded", "false");
    });
  }

  function openColorSchemeMenu(trigger) {
    if (document.querySelector(".color-scheme-menu")) {
      closeColorSchemeMenu(false);
      return;
    }

    const selectedScheme = document.documentElement.dataset.colorTheme;
    const menu = document.createElement("div");
    menu.className = "color-scheme-menu";
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", "Esquema de cores");
    menu.innerHTML = Object.entries(colorSchemes)
      .map(
        ([key, scheme]) => `
          <button type="button"
            class="color-scheme-choice${key === selectedScheme ? " selected" : ""}"
            data-color-scheme="${key}"
            style="--scheme-preview:${scheme.color}"
            aria-label="${scheme.name}"
            aria-pressed="${key === selectedScheme}"
            title="${scheme.name}">
            <span aria-hidden="true"></span>
          </button>
        `
      )
      .join("");

    const triggerRect = trigger.getBoundingClientRect();
    menu.style.bottom = `${window.innerHeight - triggerRect.top + 8}px`;
    menu.style.right = `${Math.max(8, window.innerWidth - triggerRect.right)}px`;

    menu.addEventListener("pointerover", (event) => {
      const choice = event.target.closest("[data-color-scheme]");
      if (choice) {
        document.documentElement.dataset.colorTheme = choice.dataset.colorScheme;
      }
    });
    menu.addEventListener("pointerleave", () => {
      document.documentElement.dataset.colorTheme = selectedColorScheme;
    });
    menu.addEventListener("focusin", (event) => {
      const choice = event.target.closest("[data-color-scheme]");
      if (choice) {
        document.documentElement.dataset.colorTheme = choice.dataset.colorScheme;
      }
    });
    menu.addEventListener("focusout", (event) => {
      if (!menu.contains(event.relatedTarget)) {
        document.documentElement.dataset.colorTheme = selectedColorScheme;
      }
    });
    menu.addEventListener("click", (event) => {
      const choice = event.target.closest("[data-color-scheme]");
      if (!choice) return;
      setColorScheme(choice.dataset.colorScheme);
      closeColorSchemeMenu(false);
    });
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeColorSchemeMenu(true);
        trigger.focus();
      }
    });

    document.body.appendChild(menu);
    trigger.setAttribute("aria-expanded", "true");

    requestAnimationFrame(() => {
      const activeChoice = menu.querySelector(".selected");
      activeChoice?.focus();
    });
  }

  function initializeThemeToggle() {
    const toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) {
      toggle.addEventListener("click", function (event) {
        event.preventDefault();
        setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      });
    }
    document.querySelectorAll("[data-color-picker]").forEach((button) => {
      button.setAttribute("aria-haspopup", "true");
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        openColorSchemeMenu(button);
      });
    });
    document.addEventListener("click", (event) => {
      if (
        !event.target.closest(".color-scheme-menu") &&
        !event.target.closest("[data-color-picker]")
      ) {
        closeColorSchemeMenu(true);
      }
    });
    setTheme(initialTheme);
    setColorScheme(initialColorScheme);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeThemeToggle, { once: true });
  } else {
    initializeThemeToggle();
  }
})();
