import React from 'react';
import Link from 'next/link';
import Carte from '../../composants/Carte';
import Bouton from '../../composants/Bouton';
import BasculeTheme from '../../composants/BasculeTheme';

import { cookies } from 'next/headers';

export default async function EpargneDashboard() {
  const cookieStore = await cookies();
  const role = cookieStore.get('session_role')?.value || 'directeur';

  return (
    <main className="container animate-fade-in">
      <header 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '2rem',
          background: 'var(--bg-surface)',
          backdropFilter: 'blur(10px)',
          padding: '1rem 1.5rem',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/dashboard">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Module Épargne & Dépôts
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <BasculeTheme />
          {(role === 'directeur' || role === 'caissier') && (
            <Link href="/epargne/transaction">
              <Bouton variante="primary">+ Effectuer Dépôt/Retrait</Bouton>
            </Link>
          )}
          {(role === 'directeur' || role === 'agent_kyc') && (
            <Link href="/epargne/nouveau">
              <Bouton variante="primary">+ Nouveau Compte</Bouton>
            </Link>
          )}
        </div>
      </header>

      {(role === 'directeur' || role === 'agent_kyc') && (
        <ComptesList />
      )}

      {(role === 'directeur' || role === 'caissier') && (
        <TransactionsList />
      )}
    </main>
  );
}

// Composants extraits pour supporter la fonction async server component principale
import { ComptesList, TransactionsList } from './ClientComponents';
