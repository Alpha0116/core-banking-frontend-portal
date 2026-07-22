"use client";

import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
  visible: boolean;
}

export default function Toast({ message, type, onClose, visible }: ToastProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  if (!visible) return null;

  const bgColors = {
    success: 'var(--success-color, #10b981)',
    error: 'var(--danger-color, #ef4444)',
    info: 'var(--primary-color, #3b82f6)'
  };

  const icons = {
    success: '✅',
    error: '⚠️',
    info: 'ℹ️'
  };

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 9999,
      background: 'var(--bg-surface, #ffffff)',
      backdropFilter: 'blur(10px)',
      border: `2px solid ${bgColors[type]}`,
      borderRadius: 'var(--radius-lg, 12px)',
      padding: '2rem',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '1rem',
      minWidth: '400px',
      maxWidth: '80%',
      textAlign: 'center',
      animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    }}>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes popIn {
          0% { transform: translate(-50%, -40%) scale(0.8); opacity: 0; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
      `}} />
      <div style={{ fontSize: '3rem' }}>
        {icons[type]}
      </div>
      <h3 style={{ 
        margin: 0, 
        color: 'var(--text-main, #000)',
        fontSize: '1.25rem',
        fontWeight: 'bold'
      }}>
        {type === 'error' ? 'Opération Refusée' : type === 'success' ? 'Opération Réussie' : 'Information'}
      </h3>
      <p style={{ 
        margin: 0, 
        color: 'var(--text-subtle, #666)',
        fontSize: '1rem',
        lineHeight: 1.5
      }}>
        {message}
      </p>
      <button 
        onClick={onClose}
        style={{
          marginTop: '1rem',
          padding: '0.75rem 2rem',
          background: bgColors[type],
          color: '#fff',
          border: 'none',
          borderRadius: 'var(--radius-sm, 6px)',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        Fermer
      </button>
    </div>
  );
}
