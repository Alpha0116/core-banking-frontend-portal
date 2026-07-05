import React from 'react';
import styles from './Bouton.module.css';

interface BoutonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primary' | 'secondary' | 'danger';
  children: React.ReactNode;
}

export default function Bouton({ variante = 'primary', children, className, ...props }: BoutonProps) {
  return (
    <button 
      className={`${styles.btn} ${styles[variante]} ${className || ''}`} 
      {...props}
    >
      {children}
    </button>
  );
}
