const pSBC = (p: number, c0: string, c1?: string, l?: boolean): string | null => {
    let r, g, b, P, f, t, h, i = parseInt, m = Math.round, a: any = typeof (c1) == "string";
    if (typeof (p) != "number" || p < -1 || p > 1 || typeof (c0) != "string" || (c0[0] != 'r' && c0[0] != '#') || (c1 && !a)) return null;
    let pSBCr = (d: any) => {
        let n = d.length, x: any = {};
        if (n > 9) {
            [r, g, b, a] = d = d.split(","), n = d.length;
            if (n < 3 || n > 4) return null;
            x.r = i(r[3] == "a" ? r.slice(5) : r.slice(4)), x.g = i(g), x.b = i(b), x.a = a ? parseFloat(a) : -1
        } else {
            if (n == 8 || n == 6 || n < 4) return null;
            if (n < 6) d = "#" + d[1] + d[1] + d[2] + d[2] + d[3] + d[3] + (n > 4 ? d[4] + d[4] : "");
            d = i(d.slice(1), 16);
            if (n == 9 || n == 5) x.r = d >> 24 & 255, x.g = d >> 16 & 255, x.b = d >> 8 & 255, x.a = m((d & 255) / 0.255) / 1000;
            else x.r = d >> 16, x.g = d >> 8 & 255, x.b = d & 255, x.a = -1
        } return x
    };
    h = c0.length > 9, h = a ? c1?.length ?? 0 > 9 ? true : c1 == "c" ? !h : false : h, f = pSBCr(c0), P = p < 0, t = c1 && c1 != "c" ? pSBCr(c1) : P ? { r: 0, g: 0, b: 0, a: -1 } : { r: 255, g: 255, b: 255, a: -1 }, p = P ? p * -1 : p, P = 1 - p;
    if (!f || !t) return null;
    if (l) r = m(P * f.r + p * t.r), g = m(P * f.g + p * t.g), b = m(P * f.b + p * t.b);
    else r = m((P * f.r ** 2 + p * t.r ** 2) ** 0.5), g = m((P * f.g ** 2 + p * t.g ** 2) ** 0.5), b = m((P * f.b ** 2 + p * t.b ** 2) ** 0.5);
    a = f.a, t = t.a, f = a >= 0 || t >= 0, a = f ? a < 0 ? t : t < 0 ? a : a * P + t * p : 0;
    if (h) return "rgb" + (f ? "a(" : "(") + r + "," + g + "," + b + (f ? "," + m(a * 1000) / 1000 : "") + ")";
    else return "#" + (4294967296 + r * 16777216 + g * 65536 + b * 256 + (f ? m(a * 255) : 0)).toString(16).slice(1, f ? undefined : -2)
}

// Generates a 10-step palette from a base color
export const generateShades = (baseColor: string) => {
  if (!baseColor.startsWith('#') || (baseColor.length !== 4 && baseColor.length !== 7)) {
    // Return a default palette if color is invalid
    return { '50': '#f0f9ff', '100': '#e0f2fe', '200': '#bae6fd', '300': '#7dd3fc', '400': '#38bdf8', '500': '#0ea5e9', '600': '#0284c7', '700': '#0369a1', '800': '#075985', '900': '#0c4a6e'};
  }
  return {
    '50': pSBC(0.9, baseColor, undefined, true) || '#ffffff',
    '100': pSBC(0.75, baseColor, undefined, true) || '#ffffff',
    '200': pSBC(0.6, baseColor, undefined, true) || '#ffffff',
    '300': pSBC(0.4, baseColor, undefined, true) || '#ffffff',
    '400': pSBC(0.2, baseColor, undefined, true) || '#ffffff',
    '500': baseColor,
    '600': pSBC(-0.1, baseColor, undefined, true) || '#000000',
    '700': pSBC(-0.2, baseColor, undefined, true) || '#000000',
    '800': pSBC(-0.3, baseColor, undefined, true) || '#000000',
    '900': pSBC(-0.4, baseColor, undefined, true) || '#000000',
  };
};

export const isColorLight = (color: string): boolean => {
  try {
    if (!color.startsWith('#')) return false; 
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return yiq >= 128;
  } catch (e) {
    console.error("Invalid color format for brightness check:", color, e);
    return false;
  }
};

export const generateCustomThemeStyles = (primaryColor: string, backgroundColor: string): string => {
    const primaryShades = generateShades(primaryColor);
    const isBgLight = isColorLight(backgroundColor);

    // --- Generate Primary Color CSS ---
    let primaryCss = (Object.keys(primaryShades) as (keyof typeof primaryShades)[]).map(shade => `
        .bg-primary-${shade} { background-color: ${primaryShades[shade]}; }
        .text-primary-${shade} { color: ${primaryShades[shade]}; }
        .border-primary-${shade} { border-color: ${primaryShades[shade]}; }
        .focus\\:ring-primary-${shade}:focus { --tw-ring-color: ${primaryShades[shade]}; }
    `).join('');
    
    // Add specific primary color overrides
    primaryCss += `
        .text-primary-600 { color: ${primaryShades['600']}; }
        .hover\\:bg-primary-700:hover { background-color: ${primaryShades['700']}; }
        .bg-primary-100 { background-color: ${primaryShades['100']}; }
        .text-primary-700 { color: ${primaryShades['700']}; }
        .custom-theme.dark .dark\\:text-primary-400, .dark .text-primary-400 { color: ${primaryShades['400']}; }
        .custom-theme.dark .dark\\:text-primary-200, .dark .text-primary-200 { color: ${primaryShades['200']}; }
        .custom-theme.dark .dark\\:bg-primary-900\\/50, .dark .dark\\:bg-primary-900\\/50 { background-color: ${pSBC(-0.35, primaryColor, undefined, true)}80; }
        .custom-theme.dark .dark\\:hover\\:bg-primary-900:hover, .dark .dark\\:hover\\:bg-primary-900:hover { background-color: ${primaryShades['900']}; }
    `;

    // --- Generate Custom Background CSS ---
    const bgSurface = pSBC(isBgLight ? -0.02 : 0.05, backgroundColor, undefined, true) || backgroundColor;
    const bgHeader = pSBC(isBgLight ? -0.04 : 0.08, backgroundColor, undefined, true) || bgSurface;
    const bgSubtle = pSBC(isBgLight ? -0.05 : 0.1, backgroundColor, undefined, true) || bgHeader;
    const border = pSBC(isBgLight ? -0.1 : 0.2, backgroundColor, undefined, true) || '#ccc';
    
    const backgroundCss = `
      .custom-theme body, .custom-theme .bg-neutral-100, .custom-theme.dark .dark\\:bg-neutral-900 {
        background-color: ${backgroundColor} !important;
      }
      .custom-theme .bg-white, .custom-theme.dark .dark\\:bg-neutral-800,
      .custom-theme .bg-white\\/50, .custom-theme.dark .dark\\:bg-neutral-800\\/50 {
        background-color: ${bgSurface} !important;
      }
      .custom-theme .bg-neutral-50, .custom-theme.dark .dark\\:bg-neutral-700 {
        background-color: ${bgHeader} !important;
      }
      .custom-theme .hover\\:bg-neutral-50:hover, .custom-theme.dark .dark\\:hover\\:bg-neutral-700\\/50:hover,
      .custom-theme .bg-neutral-200, .custom-theme.dark .dark\\:bg-neutral-700 {
        background-color: ${bgSubtle} !important;
      }
      .custom-theme .border-neutral-200, .custom-theme.dark .dark\\:border-neutral-700,
      .custom-theme .border-b, .custom-theme .border-r, .custom-theme .border {
        border-color: ${border} !important;
      }
       .custom-theme input, .custom-theme textarea, .custom-theme select,
       .custom-theme .bg-white, .custom-theme.dark .dark\\:bg-neutral-800 {
        background-color: ${bgSurface} !important;
       }
    `;

    return primaryCss + backgroundCss;
}
