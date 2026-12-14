// Neutral monitor-and-prompt glyph used wherever a brand logo would go.
export default function Mark({ size = 16, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.5" y="4" width="19" height="13" rx="2" />
      <path d="M7 8.5l2.5 2L7 12.5M12.5 13h4M9 21h6M12 17v4" />
    </svg>
  );
}
