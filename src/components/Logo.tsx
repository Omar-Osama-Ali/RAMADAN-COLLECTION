/** Provisional combination mark (crescent + lantern + wordmark). No approved logo artwork was supplied;
 *  see README. The wordmark is live text so it stays crisp and accessible. */
export function LogoIcon({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="logo__icon">
      <path d="M31 6.5A17.5 17.5 0 1 0 41.5 31 14 14 0 0 1 31 6.5Z" fill="var(--logo-moon)" />
      <path d="M33 14v-3m0 0a1.8 1.8 0 1 1 0-.01M29.3 17.5h7.4l1.6 3.2v8.3l-1.6 2.5H29.3L27.7 29v-8.3l1.6-3.2Z" fill="none" stroke="var(--logo-lantern)" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M33 21.5c1.7 1.6 1.7 4.4 0 6-1.7-1.6-1.7-4.4 0-6Z" fill="var(--logo-lantern)" />
    </svg>
  );
}
export function Logo() {
  return (
    <span className="logo">
      <LogoIcon />
      <span className="logo__word"><span>RAMADAN</span><span>COLLECTION</span></span>
    </span>
  );
}
