"use client";

import React, { useEffect, useState } from 'react';
import Carte from '../../composants/Carte';

export function ComptesList() {
  const [comptes, setComptes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [recherche, setRecherche] = useState('');
  const visibleCount = 5;

  useEffect(() => {
    fetch('/api/proxy/epargne/comptes')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setComptes(data);
        else setComptes([]);
        setLoading(false);
      })
      .catch(() => { setComptes([]); setLoading(false); });
  }, []);

  const comptesFiltres = comptes.filter(c => {
    const term = recherche.toLowerCase();
    return (
      (c.numero_compte && c.numero_compte.toLowerCase().includes(term)) ||
      (c.client_nom && c.client_nom.toLowerCase().includes(term)) ||
      (c.type_compte && c.type_compte.toLowerCase().includes(term)) ||
      (c.statut && c.statut.toLowerCase().includes(term))
    );
  });

  return (
    <Carte titre="Liste des Comptes">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Rechercher par n°, client, type..." 
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
            }}
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-surface)',
              color: 'var(--text-primary)'
            }}
          />
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {comptesFiltres.length} compte(s) trouvé(s)
          </div>
        </div>

        {loading ? (
          <p>Chargement des comptes...</p>
        ) : (
          <div style={{ overflowX: 'auto', marginBottom: '2rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem' }}>N° Compte</th>
                  <th style={{ padding: '1rem' }}>Client</th>
                  <th style={{ padding: '1rem' }}>Type</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Solde (FCFA)</th>
                  <th style={{ padding: '1rem' }}>Créé par</th>
                  <th style={{ padding: '1rem' }}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {comptesFiltres.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center' }}>Aucun compte trouvé.</td></tr>
                ) : (
                  comptesFiltres.slice(0, visibleCount).map((compte, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>{compte.numero_compte}</td>
                    <td style={{ padding: '1rem' }}>{compte.client_nom}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        background: compte.type_compte === 'DAT' ? 'rgba(234, 179, 8, 0.2)' : 'rgba(59, 130, 246, 0.2)', 
                        color: compte.type_compte === 'DAT' ? '#eab308' : '#3b82f6',
                        padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 600 
                      }}>
                        {compte.type_compte}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>
                      {parseFloat(compte.solde).toLocaleString('fr-FR')}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                      {compte.agent_nom || '-'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        color: compte.statut === 'actif' ? 'var(--success-color)' : 'var(--danger-color)',
                        fontWeight: 'bold'
                      }}>
                        {compte.statut.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        
        {comptes.length > 5 && (
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link href="/epargne/comptes">
              <button 
                style={{
                  background: 'transparent',
                  border: '1px solid var(--primary-color)',
                  color: 'var(--primary-color)',
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Voir tout l'historique ➔
              </button>
            </Link>
          </div>
        )}
      </Carte>
  );
}

export function TransactionsList() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [recherche, setRecherche] = useState('');
  const visibleCount = 5;

  useEffect(() => {
    fetch('/api/proxy/epargne/transactions')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTransactions(data);
        else setTransactions([]);
      })
      .catch(() => setTransactions([]));
  }, []);

  const transactionsFiltres = transactions.filter(tx => {
    const term = recherche.toLowerCase();
    const compteInfo = tx.compte ? `${tx.compte.numero_compte} ${tx.compte.client_nom}` : '';
    return (
      (tx.type && tx.type.toLowerCase().includes(term)) ||
      (compteInfo.toLowerCase().includes(term)) ||
      (tx.caissier_nom && tx.caissier_nom.toLowerCase().includes(term)) ||
      (tx.reference_comptable && tx.reference_comptable.toLowerCase().includes(term))
    );
  });

  return (
    <Carte titre="Historique des Transactions Récentes">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Rechercher par type, compte, caissier, réf..." 
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
            }}
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-surface)',
              color: 'var(--text-primary)'
            }}
          />
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {transactionsFiltres.length} transaction(s) trouvée(s)
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem' }}>Date</th>
                  <th style={{ padding: '1rem' }}>Type</th>
                  <th style={{ padding: '1rem' }}>Compte</th>
                  <th style={{ padding: '1rem' }}>Opérateur (Caissier)</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Montant (FCFA)</th>
                  <th style={{ padding: '1rem' }}>Réf. Compta</th>
                </tr>
              </thead>
              <tbody>
                {transactionsFiltres.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center' }}>Aucune transaction trouvée.</td></tr>
                ) : (
                  transactionsFiltres.slice(0, visibleCount).map((tx, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                        {new Date(tx.created_at).toLocaleString('fr-FR')}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ 
                          color: tx.type === 'depot' ? 'var(--success-color)' : 'var(--danger-color)',
                          fontWeight: 'bold'
                        }}>
                          {tx.type === 'depot' ? 'Dépôt ↗' : 'Retrait ↘'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {tx.compte ? `${tx.compte.numero_compte} (${tx.compte.client_nom})` : 'Compte Inconnu'}
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                        {tx.caissier_nom || '-'}
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>
                        {parseFloat(tx.montant).toLocaleString('fr-FR')}
                      </td>
                      <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
                        {tx.reference_comptable || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {transactions.length > 5 && (
            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <Link href="/epargne/historique">
                <button 
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--primary-color)',
                    color: 'var(--primary-color)',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Voir tout l'historique ➔
                </button>
              </Link>
            </div>
          )}
      </Carte>
  );
}


