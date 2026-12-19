import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { AlertCircle, ArrowDown, ArrowUpRight, Check, Circle, ExternalLink, LoaderCircle, Search } from 'lucide-react';

export function PageHeading({ eyebrow, title, description, action }: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function CardHeading({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return (
    <div className="card-heading">
      <div>
        <h2>{title}</h2>
        {detail && <span>{detail}</span>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'blue' | 'green' | 'amber' | 'red' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Button({ children, variant = 'secondary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>;
}

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`input ${className}`} {...props} />;
}

export function Select({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`input select ${className}`} {...props}>{children}</select>;
}

export function ExternalAnchor({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}<ExternalLink size={13} aria-hidden="true" /></a>;
}

export function RelativeDate({ value }: { value: string }) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return <>Unknown date</>;
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (days < 1) return <>today</>;
  if (days === 1) return <>1 day ago</>;
  if (days < 30) return <>{days} days ago</>;
  if (days < 365) return <>{Math.floor(days / 30)} months ago</>;
  return <>{Math.floor(days / 365)} years ago</>;
}

export function LoadingState({ label = 'Loading repository data' }: { label?: string }) {
  return <div className="state-box" role="status"><LoaderCircle className="spin" size={20} />{label}</div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertCircle size={20} />
      <span>{message}</span>
      {onRetry && <Button onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state"><div className="empty-icon"><Search size={20} /></div><strong>{title}</strong><p>{description}</p></div>;
}

export function ProgressLine({ value, label }: { value: number; label: string }) {
  return <div className="progress-wrap" aria-label={`${label}: ${value}%`}><div className="progress-label"><span>{label}</span><strong>{value}%</strong></div><div className="progress-track"><div className="progress-value" style={{ width: `${value}%` }} /></div></div>;
}

export function CheckIcon({ checked }: { checked: boolean }) {
  return checked ? <Check size={15} aria-hidden="true" /> : <Circle size={15} aria-hidden="true" />;
}

export function Trend({ value }: { value: string }) {
  return <span className="trend"><ArrowUpRight size={13} />{value}</span>;
}

export function SortArrow({ descending = true }: { descending?: boolean }) {
  return descending ? <ArrowDown size={13} aria-hidden="true" /> : <ArrowUpRight size={13} aria-hidden="true" />;
}

export function Avatar({ src, name, size = 28 }: { src?: string; name: string; size?: number }) {
  return <img className="avatar" src={src || `https://github.com/${encodeURIComponent(name)}.png`} alt="" width={size} height={size} loading="lazy" />;
}
