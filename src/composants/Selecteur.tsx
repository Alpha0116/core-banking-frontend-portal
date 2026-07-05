import React from 'react';

interface Option {
  valeur: string;
  label: string;
}

interface SelecteurProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Option[];
  erreur?: string;
}

export default function Selecteur({ label, options, erreur, className, id, ...props }: SelecteurProps) {
  const selectId = id || label.replace(/\s+/g, '-').toLowerCase();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
      <label htmlFor={selectId} style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 600 }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <select
          id={selectId}
          className={`form-select ${className || ''}`}
          style={{
            background: 'var(--bg-surface)',
            border: `1px solid ${erreur ? 'var(--danger-color)' : 'var(--border-color)'}`,
            color: 'var(--text-primary)',
            fontSize: '1rem',
            padding: '0.75rem 2.5rem 0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            outline: 'none',
            transition: 'var(--transition-normal)',
            width: '100%',
            appearance: 'none',
            cursor: 'pointer'
          }}
          {...props}
        >
          <option value="" disabled style={{ color: 'var(--text-secondary)' }}>
            Sélectionnez une option
          </option>
          {options.map((opt) => (
            <option key={opt.valeur} value={opt.valeur} style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
              {opt.label}
            </option>
          ))}
        </select>
        <div style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 1.5L6 6.5L11 1.5" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
      {erreur && <span style={{ color: 'var(--danger-color)', fontSize: '0.75rem' }}>{erreur}</span>}
      <style>{`
        .form-select:focus {
          border-color: var(--primary-color) !important;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
        }
      `}</style>
    </div>
  );
}
