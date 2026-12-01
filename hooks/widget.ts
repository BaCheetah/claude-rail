// Widgets are pure: they draw from plain data and never touch $.
// register.tsx loads the data into $.state and hands it to each widget's render function.

export const fmtTokens = (n: number): string =>
  n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${n}`
