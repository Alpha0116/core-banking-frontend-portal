"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';
import ChampTexte from '../../../composants/ChampTexte';

export default function HistoriqueTransactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [filtreType, setFiltreType] = useState('tous');
  const [filtreRecherche, setFiltreRecherche] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/proxy/epargne/transactions')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTransactions(data);
        else setTransactions([]);
        setLoading(false);
      })
      .catch(() => { setTransactions([]); setLoading(false); });
  }, []);

  const transactionsFiltrees = transactions.filter(tx => {
    const matchType = filtreType === 'tous' || tx.type === filtreType;
    const searchString = `${tx.compte?.numero_compte || ''} ${tx.compte?.client_nom || ''} ${tx.reference_comptable || ''}`.toLowerCase();
    const matchRecherche = searchString.includes(filtreRecherche.toLowerCase());
    
    let matchDate = true;
    if (dateDebut || dateFin) {
      const txDate = new Date(tx.created_at);
      txDate.setHours(0, 0, 0, 0); // Ignore time for comparison
      
      if (dateDebut) {
        const start = new Date(dateDebut);
        start.setHours(0, 0, 0, 0);
        if (txDate < start) matchDate = false;
      }
      
      if (dateFin) {
        const end = new Date(dateFin);
        end.setHours(23, 59, 59, 999);
        if (txDate > end) matchDate = false;
      }
    }

    return matchType && matchRecherche && matchDate;
  });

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
          <Link href="/epargne">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Historique & Filtrage
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <BasculeTheme />
        </div>
      </header>

      <Carte>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
             <ChampTexte 
                id="search"
                label="Rechercher (N° Compte, Nom, Réf...)"
                placeholder="Ex: DAV-10001"
                value={filtreRecherche}
                onChange={(e) => setFiltreRecherche(e.target.value)}
             />
          </div>
          <div style={{ flex: 1, minWidth: '150px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Date de début</label>
            <input 
              type="date" 
              value={dateDebut} 
              onChange={(e) => setDateDebut(e.target.value)}
              style={{
                width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)', background: 'var(--bg-surface)',
                color: 'var(--text-primary)', fontSize: '1rem'
              }}
            />
          </div>
          <div style={{ flex: 1, minWidth: '150px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Date de fin</label>
            <input 
              type="date" 
              value={dateFin} 
              onChange={(e) => setDateFin(e.target.value)}
              style={{
                width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)', background: 'var(--bg-surface)',
                color: 'var(--text-primary)', fontSize: '1rem'
              }}
            />
          </div>
          <div style={{ flex: 1, minWidth: '150px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Type</label>
            <select 
              value={filtreType}
              onChange={(e) => setFiltreType(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                fontSize: '1rem'
              }}
            >
              <option value="tous">Toutes les opérations</option>
              <option value="depot">Dépôts uniquement</option>
              <option value="retrait">Retraits uniquement</option>
            </select>
          </div>
        </div>

        {loading ? (
            <p>Chargement...</p>
        ) : (
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '1rem' }}>Date & Heure</th>
                    <th style={{ padding: '1rem' }}>Type</th>
                    <th style={{ padding: '1rem' }}>Compte Client</th>
                    <th style={{ padding: '1rem' }}>Opérateur</th>
                    <th style={{ padding: '1rem', textAlign: 'right' }}>Montant (FCFA)</th>
                    <th style={{ padding: '1rem' }}>Réf. Compta</th>
                    </tr>
                </thead>
                <tbody>
                    {transactionsFiltrees.length === 0 ? (
                    <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center' }}>Aucun résultat trouvé pour votre recherche.</td></tr>
                    ) : (
                    transactionsFiltrees.map((tx, idx) => (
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
        )}
      </Carte>
    </main>
  );
}
