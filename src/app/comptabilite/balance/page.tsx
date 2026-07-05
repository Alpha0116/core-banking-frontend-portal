"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

interface LigneBalance {
  compte: string;
  debit: number;
  credit: number;
  solde: number;
}

export default function BalanceGenerale() {
  const [balances, setBalances] = useState<LigneBalance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalances();
  }, []);

  const fetchBalances = async () => {
    try {
      const res = await fetch('/api/proxy/comptabilite/balance');
      if (res.ok) {
        const data = await res.json();
        setBalances(data);
      }
    } catch (error) {
      console.error("Erreur de récupération de la balance", error);
    } finally {
      setLoading(false);
    }
  };

  const totalDebit = balances.reduce((sum, b) => sum + b.debit, 0);
  const totalCredit = balances.reduce((sum, b) => sum + b.credit, 0);
  const totalSolde = balances.reduce((sum, b) => sum + b.solde, 0);

  return (
    <main className="container animate-fade-in" style={{ maxWidth: '1000px' }}>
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
          <Link href="/comptabilite">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Balance Générale
          </h1>
        </div>
        <BasculeTheme />
      </header>

      <Carte titre="Balance des Comptes">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Calcul de la balance générale...
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '1rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem' }}>N° Compte</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Total Débit</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Total Crédit</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Solde</th>
                </tr>
              </thead>
              <tbody>
                {balances.map(b => (
                  <tr key={b.compte} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--primary-color)' }}>{b.compte}</td>
                    <td style={{ padding: '1rem', textAlign: 'right', color: 'var(--text-primary)' }}>
                      {b.debit.toLocaleString('fr-FR')} FCFA
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right', color: 'var(--text-primary)' }}>
                      {b.credit.toLocaleString('fr-FR')} FCFA
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', color: b.solde > 0 ? 'var(--text-primary)' : (b.solde < 0 ? 'var(--text-secondary)' : 'inherit') }}>
                      {Math.abs(b.solde).toLocaleString('fr-FR')} FCFA {b.solde > 0 ? '(Débiteur)' : (b.solde < 0 ? '(Créditeur)' : '')}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot style={{ background: 'var(--bg-card)', fontWeight: 'bold', fontSize: '1.1rem' }}>
                <tr>
                  <td style={{ padding: '1rem', borderTop: '2px solid var(--border-color)' }}>TOTAUX (Équilibre)</td>
                  <td style={{ padding: '1rem', textAlign: 'right', borderTop: '2px solid var(--border-color)', color: 'var(--text-primary)' }}>
                    {totalDebit.toLocaleString('fr-FR')} FCFA
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', borderTop: '2px solid var(--border-color)', color: 'var(--text-primary)' }}>
                    {totalCredit.toLocaleString('fr-FR')} FCFA
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', borderTop: '2px solid var(--border-color)', color: Math.abs(totalSolde) < 0.01 ? 'var(--success-color)' : 'var(--danger-color)' }}>
                    {Math.abs(totalSolde) < 0.01 ? 'ÉQUILIBRÉ ✅' : 'DÉSÉQUILIBRÉ ❌'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Carte>
    </main>
  );
}
