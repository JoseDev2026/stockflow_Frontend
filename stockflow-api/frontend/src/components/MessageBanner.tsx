type MessageBannerProps = {
  kind: 'error' | 'success' | 'info';
  title?: string;
  children: string;
};

export default function MessageBanner({ kind, title, children }: MessageBannerProps) {
  return (
    <div className={`message-banner message-banner--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {title ? <strong>{title}</strong> : null}
      <span>{children}</span>
    </div>
  );
}