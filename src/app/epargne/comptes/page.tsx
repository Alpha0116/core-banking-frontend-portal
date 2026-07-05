"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';
import ChampTexte from '../../../composants/ChampTexte';

export default function ListeComptes() {
  const [comptes, setComptes] = useState<any[]>([]);
  const [filtreType, setFiltreType] = useState('tous');
  const [filtreStatut, setFiltreStatut] = useState('tous');
  const [filtreRecherche, setFiltreRecherche] = useState('');
  const [loading, setLoading] = useState(true);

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

  const comptesFiltres = comptes.filter(compte => {
    const matchType = filtreType === 'tous' || compte.type_compte === filtreType;
    const matchStatut = filtreStatut === 'tous' || compte.statut === filtreStatut;
    const searchString = `${compte.numero_compte || ''} ${compte.client_nom || ''}`.toLowerCase();
    const matchRecherche = searchString.includes(filtreRecherche.toLowerCase());
    return matchType && matchStatut && matchRecherche;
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
            Base des Comptes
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
                label="Rechercher (N° Compte ou Nom Client)"
                placeholder="Ex: DAV-10001"
                value={filtreRecherche}
                onChange={(e) => setFiltreRecherche(e.target.value)}
             />
          </div>
          <div style={{ flex: 1, minWidth: '150px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Type de compte</label>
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
              <option value="tous">Tous les types</option>
              <option value="DAV">DAV</option>
              <option value="DAT">DAT</option>
              <option value="TONTINE">TONTINE</option>
            </select>
          </div>
          <div style={{ flex: 1, minWidth: '150px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Statut</label>
            <select 
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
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
              <option value="tous">Tous les statuts</option>
              <option value="actif">Actif</option>
              <option value="inactif">Inactif</option>
              <option value="bloque">Bloqué</option>
            </select>
          </div>
        </div>

        {loading ? (
            <p>Chargement des comptes...</p>
        ) : (
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '1rem' }}>N° Compte</th>
                    <th style={{ padding: '1rem' }}>Client</th>
                    <th style={{ padding: '1rem' }}>Type</th>
                    <th style={{ padding: '1rem', textAlign: 'right' }}>Solde (FCFA)</th>
                    <th style={{ padding: '1rem' }}>Statut</th>
                    <th style={{ padding: '1rem' }}>Créé par</th>
                    <th style={{ padding: '1rem' }}>Date de création</th>
                    </tr>
                </thead>
                <tbody>
                    {comptesFiltres.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding: '1rem', textAlign: 'center' }}>Aucun compte trouvé.</td></tr>
                    ) : (
                    comptesFiltres.map((compte, idx) => (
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
                        <td style={{ padding: '1rem' }}>
                            <span style={{ 
                            color: compte.statut === 'actif' ? 'var(--success-color)' : 'var(--danger-color)',
                            fontWeight: 'bold'
                            }}>
                            {compte.statut.toUpperCase()}
                            </span>
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                            {compte.agent_nom || '-'}
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                            {new Date(compte.created_at).toLocaleDateString('fr-FR')}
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
