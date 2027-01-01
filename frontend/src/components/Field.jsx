import { useId, useState } from 'react';
import { Eye, EyeOff } from './icons';

// Input with the label inside. The label floats up when you click or type.
// Use as="select" or as="textarea" for those. type="password" gets a show/hide eye.
export default function Field({ label, icon: Icon, iconClassName = 'text-slate-400', as = 'input', type = 'text', className = '', children, id: providedId, ...props }) {
  const [show, setShow] = useState(false);
  const generatedId = useId();
  const id = providedId || generatedId;
  const Tag = as;

  if (type === 'checkbox') {
    return (
      <label htmlFor={id} className={`flex items-center gap-2 text-sm font-medium text-stone-600 dark:text-slate-300 ${className}`}>
        <Tag id={id} type="checkbox" {...props} className="h-4 w-4 accent-brand-500" />
        <span>{label}</span>
      </label>
    );
  }

  const pad = Icon ? 'pl-11' : 'pl-4';
  const left = Icon ? 'left-11' : 'left-4';
  const up = 'top-2 text-[11px]';
  const label_pos = as === 'select'
    ? up
    : 'top-4 text-sm peer-focus:top-2 peer-focus:text-[11px] peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11px]';

  return (
    <div className={`relative ${className}`}>
      {Icon && <Icon size={18} className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${iconClassName}`} />}
      <Tag
        {...props}
        id={id}
        type={as === 'input' ? (type === 'password' && show ? 'text' : type) : undefined}
        placeholder=" "
        className={`peer w-full rounded-xl border border-slate-200 bg-white pb-2 pt-6 ${pad} ${type === 'password' ? 'pr-11' : 'pr-4'} text-sm font-semibold text-navy-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700 dark:bg-navy-950 dark:text-white ${as === 'textarea' ? 'min-h-28' : 'h-14'}`}
      >
        {children}
      </Tag>
      <label htmlFor={id} className={`pointer-events-none absolute ${left} font-semibold text-slate-400 transition-all duration-200 peer-focus:text-brand-500 ${label_pos}`}>{label}</label>
      {type === 'password' && (
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-brand-500">
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
  );
}
