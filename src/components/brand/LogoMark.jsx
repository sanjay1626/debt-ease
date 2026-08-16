/**
 * The DebtEase mark, light-theme version. Renders the real brand icon
 * (public/favicon.png — the same file used for the browser tab icon) so the
 * nav, auth pages, and footer all show the exact same asset.
 *
 * The previous solid navy-chip version is preserved at
 * public/favicon-dark.svg for reuse once an actual dark-mode toggle exists —
 * this component only renders the light variant today, since that's the
 * app's only theme right now.
 */
export function LogoMark({ size = 32, className = "" }) {
  return (
    <img
      src="/favicon.png"
      width={size}
      height={size}
      alt="DebtEase"
      className={className}
    />
  );
}
