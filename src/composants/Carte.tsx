import React from 'react';

interface CarteProps {
  titre?: string;
  children: React.ReactNode;
  className?: string;
}

export default function Carte({ titre, children, className }: CarteProps) {
  return (
    <div className={`glass-panel p-6 ${className || ''}`}>
      {titre && <h2 className="heading-2">{titre}</h2>}
      <div className="carte-contenu">
        {children}
      </div>
    </div>
  );
}
