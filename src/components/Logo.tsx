export function Logo() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none">
        <path
          d="M20 3 36.5 12.5v15L20 37 3.5 27.5v-15L20 3Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path d="M20 9.5 29.5 26h-19L20 9.5Z" fill="currentColor" />
        <circle cx="20" cy="20.3" r="2.1" fill="var(--bg-deep)" />
      </svg>
    </span>
  );
}
