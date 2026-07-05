"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

interface Ecriture {
  id: string;
  num_compte_comptable: string;
  sens: string;
  montant: string;
  libelle: string;
  is_valid: boolean;
  journal_reference?: string;
  journal_date?: string;
}

interface Journal {
  id: string;
  reference: string;
  statut: string;
  date_ecriture: string;
  ecritures: Ecriture[];
}

export default function ComptabiliteHistorique() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Advanced filters
  const [recherche, setRecherche] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [sensFilter, setSensFilter] = useState('tous');

  useEffect(() => {
    fetchJournals();
  }, []);

  const fetchJournals = async () => {
    try {
      const res = await fetch('/api/proxy/comptabilite/ecritures');
      if (res.ok) {
        const data = await res.json();
        setJournals(data);
      }
    } catch (error) {
      console.error("Erreur de récupération du GL", error);
    } finally {
      setLoading(false);
    }
  };

  // Aplatir les journaux en une seule liste d'écritures
  const toutesLesEcritures: Ecriture[] = journals.flatMap(journal => 
    journal.ecritures.map(ecriture => ({
      ...ecriture,
      journal_reference: journal.reference,
      journal_date: journal.date_ecriture
    }))
  );

  // Filtrer la liste aplatie
  const ecrituresFiltrees = toutesLesEcritures.filter(e => {
    const matchRecherche = 
      e.num_compte_comptable.toLowerCase().includes(recherche.toLowerCase()) ||
      (e.libelle && e.libelle.toLowerCase().includes(recherche.toLowerCase())) ||
      (e.journal_reference && e.journal_reference.toLowerCase().includes(recherche.toLowerCase()));
      
    const matchSens = sensFilter === 'tous' || e.sens === sensFilter;

    let matchDate = true;
    if (e.journal_date) {
      if (dateDebut) matchDate = matchDate && new Date(e.journal_date) >= new Date(dateDebut);
      if (dateFin) matchDate = matchDate && new Date(e.journal_date) <= new Date(dateFin + 'T23:59:59');
    }

    return matchRecherche && matchSens && matchDate;
  });

  const totalDebit = ecrituresFiltrees.filter(e => e.sens === 'debit').reduce((sum, e) => sum + parseFloat(e.montant), 0);
  const totalCredit = ecrituresFiltrees.filter(e => e.sens === 'credit').reduce((sum, e) => sum + parseFloat(e.montant), 0);

  return (
    <main className="container animate-fade-in" style={{ maxWidth: '1200px' }}>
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
            Historique & Recherche Avancée (Grand Livre)
          </h1>
        </div>
        <BasculeTheme />
      </header>

      <Carte>
        {/* Zone de filtres avancés */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '1rem', 
          marginBottom: '2rem',
          background: 'rgba(0,0,0,0.02)',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)'
        }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Recherche globale
            </label>
            <input 
              type="text" 
              placeholder="Compte, libellé, journal..." 
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Sens (Débit / Crédit)
            </label>
            <select 
              value={sensFilter}
              onChange={(e) => setSensFilter(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <option value="tous">Tous les sens</option>
              <option value="debit">Débit Uniquement</option>
              <option value="credit">Crédit Uniquement</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Date de début
            </label>
            <input 
              type="date" 
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Date de fin
            </label>
            <input 
              type="date" 
              value={dateFin}
              onChange={(e) => setDateFin(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'right' }}>
          Résultats: <strong>{ecrituresFiltrees.length}</strong> écriture(s)
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Extraction et vérification cryptographique des écritures en cours...
          </div>
        ) : ecrituresFiltrees.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Aucune écriture trouvée avec ces filtres.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Date</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Journal</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Compte</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Libellé</th>
                  <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>Débit (FCFA)</th>
                  <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>Crédit (FCFA)</th>
                  <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>Sceau HMAC</th>
                </tr>
              </thead>
              <tbody>
                {ecrituresFiltrees.map(ecriture => (
                  <tr key={ecriture.id} style={{ borderBottom: '1px solid var(--border-color)', background: !ecriture.is_valid ? 'rgba(239, 68, 68, 0.05)' : 'transparent' }}>
                    <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-secondary)' }}>
                      {ecriture.journal_date ? new Date(ecriture.journal_date).toLocaleDateString('fr-FR') : '-'}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{ecriture.journal_reference}</td>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{ecriture.num_compte_comptable}</td>
                    <td style={{ padding: '0.75rem 0.5rem', color: 'var(--text-secondary)' }}>{ecriture.libelle || '-'}</td>
                    <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right', color: ecriture.sens === 'debit' ? 'var(--text-primary)' : 'transparent' }}>
                      {ecriture.sens === 'debit' ? parseFloat(ecriture.montant).toLocaleString('fr-FR') : '-'}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right', color: ecriture.sens === 'credit' ? 'var(--text-primary)' : 'transparent' }}>
                      {ecriture.sens === 'credit' ? parseFloat(ecriture.montant).toLocaleString('fr-FR') : '-'}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>
                      {ecriture.is_valid ? (
                        <span title="Signature Valide - Donnée Immuable" style={{ color: 'var(--success-color)', fontSize: '1.2rem', cursor: 'help' }}>✅</span>
                      ) : (
                        <span title="ALERTE : Signature Invalide - Donnée Corrompue" style={{ color: 'var(--danger-color)', fontSize: '1.2rem', cursor: 'help', animation: 'pulse 2s infinite' }}>🚨</span>
                      )}
                    </td>
                  </tr>
                ))}
                {/* Ligne des totaux */}
                <tr style={{ background: 'var(--bg-card)', fontWeight: 'bold' }}>
                  <td colSpan={4} style={{ padding: '1rem 0.5rem', textAlign: 'right', color: 'var(--text-primary)' }}>Total affiché :</td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: 'var(--text-primary)' }}>
                    {totalDebit.toLocaleString('fr-FR')}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: 'var(--text-primary)' }}>
                    {totalCredit.toLocaleString('fr-FR')}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Carte>
    </main>
  );
}
