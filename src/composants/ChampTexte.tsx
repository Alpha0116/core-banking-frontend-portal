import React, { useState, useRef, useEffect } from 'react';

interface ChampTexteProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  erreur?: string;
}

export default function ChampTexte({ label, erreur, className, id, type, ...props }: ChampTexteProps) {
  const inputId = id || label.replace(/\s+/g, '-').toLowerCase();
  const isPassword = type === 'password';
  
  const [displayValue, setDisplayValue] = useState('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (props.value === '' || props.value === undefined) {
      setDisplayValue('');
    }
  }, [props.value]);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    const realVal = (props.value as string) || '';
    
    let newRealVal = realVal;
    
    if (newValue.length === realVal.length + 1) {
      const addedChar = newValue.slice(-1);
      newRealVal = realVal + addedChar;
      setDisplayValue('•'.repeat(realVal.length) + addedChar);
      
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setDisplayValue('•'.repeat(newRealVal.length));
      }, 800);
    } 
    else if (newValue.length < realVal.length) {
      newRealVal = realVal.slice(0, newValue.length);
      setDisplayValue('•'.repeat(newRealVal.length));
    }
    else if (!newValue.includes('•')) {
      newRealVal = newValue;
      setDisplayValue('•'.repeat(newRealVal.length));
    }

    if (props.onChange) {
      const syntheticEvent = {
        ...e,
        target: { ...e.target, value: newRealVal, id: inputId }
      };
      props.onChange(syntheticEvent as unknown as React.ChangeEvent<HTMLInputElement>);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
      <label htmlFor={inputId} style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 600 }}>
        {label}
      </label>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {isPassword ? (
          <input
            id={inputId}
            type="text"
            value={displayValue}
            onChange={handlePasswordChange}
            className={`form-input ${className || ''}`}
            style={{
              background: 'var(--bg-surface)',
              border: `1px solid ${erreur ? 'var(--danger-color)' : 'var(--border-color)'}`,
              color: 'var(--text-primary)',
              fontSize: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              outline: 'none',
              transition: 'var(--transition-normal)',
              width: '100%',
              fontFamily: 'monospace'
            }}
            placeholder={props.placeholder}
            required={props.required}
          />
        ) : (
          <input
            id={inputId}
            type={type}
            className={`form-input ${className || ''}`}
            style={{
              background: 'var(--bg-surface)',
              border: `1px solid ${erreur ? 'var(--danger-color)' : 'var(--border-color)'}`,
              color: 'var(--text-primary)',
              fontSize: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              outline: 'none',
              transition: 'var(--transition-normal)',
              width: '100%',
            }}
            {...props}
          />
        )}
      </div>
      {erreur && <span style={{ color: 'var(--danger-color)', fontSize: '0.75rem' }}>{erreur}</span>}
      <style>{`
        .form-input::placeholder {
          font-size: 0.95rem;
          color: var(--text-secondary);
          opacity: 0.7;
          font-family: inherit;
        }
        .form-input:focus {
          border-color: var(--primary-color) !important;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
        }
      `}</style>
    </div>
  );
}
