export function XitterMark({ className = "" }: { className?: string }) {
  return (
    <svg className={`xitter-mark ${className}`} viewBox="0 0 64 64" aria-label="Xitter" role="img">
      <path d="M12 10h12.2L35 24.2 47.1 10H53L38 28.1 53.5 54H41.2L30.1 38.4 16.7 54H11l15.9-19.5L12 10Zm10.2 5.2 22 33.6h5.6l-22-33.6h-5.6Z" fill="currentColor" />
    </svg>
  );
}
