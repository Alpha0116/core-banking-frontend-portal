"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

interface Client {
  id: string;
  nom: string;
  prenom: string;
  segment: string;
  statut: string;
  agent_nom?: string;
  created_at: string;
}

export default function KycHistorique() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Advanced filters
  const [recherche, setRecherche] = useState('');
  const [statutFilter, setStatutFilter] = useState('tous');
  const [segmentFilter, setSegmentFilter] = useState('tous');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const res = await fetch('/api/proxy/kyc/clients');
      if (res.ok) {
        const data = await res.json();
        setClients(data);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des clients", error);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeColor = (statut: string) => {
    switch (statut) {
      case 'actif': return 'var(--success-color)';
      case 'en_attente': return 'var(--warning-color)';
      case 'suspendu': return 'var(--danger-color)';
      default: return 'var(--text-secondary)';
    }
  };

  const clientsFiltres = clients.filter(c => {
    const matchRecherche = 
      c.nom.toLowerCase().includes(recherche.toLowerCase()) || 
      c.prenom.toLowerCase().includes(recherche.toLowerCase()) ||
      (c.agent_nom && c.agent_nom.toLowerCase().includes(recherche.toLowerCase()));
      
    const matchStatut = statutFilter === 'tous' || c.statut === statutFilter;
    const matchSegment = segmentFilter === 'tous' || c.segment === segmentFilter;

    let matchDate = true;
    if (dateDebut) matchDate = matchDate && new Date(c.created_at) >= new Date(dateDebut);
    if (dateFin) matchDate = matchDate && new Date(c.created_at) <= new Date(dateFin + 'T23:59:59');

    return matchRecherche && matchStatut && matchSegment && matchDate;
  });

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
          <Link href="/kyc">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour au Tableau de Bord">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Historique & Recherche Avancée (KYC)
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
              placeholder="Nom, prénom, agent..." 
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Segment
            </label>
            <select 
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <option value="tous">Tous les segments</option>
              <option value="particulier">Particulier</option>
              <option value="professionnel">Professionnel</option>
              <option value="entreprise">Entreprise</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Statut
            </label>
            <select 
              value={statutFilter}
              onChange={(e) => setStatutFilter(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <option value="tous">Tous les statuts</option>
              <option value="actif">Actif</option>
              <option value="en_attente">En Attente</option>
              <option value="suspendu">Suspendu</option>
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
          Résultats: <strong>{clientsFiltres.length}</strong> client(s)
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            Chargement des clients...
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>Nom & Prénom</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Segment</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Statut</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Créé par</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Date d'ajout</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {clientsFiltres.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      Aucun client trouvé avec ces filtres.
                    </td>
                  </tr>
                ) : (
                  clientsFiltres.map(client => (
                    <tr key={client.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem 0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                        {client.nom} {client.prenom}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
                        {client.segment}
                      </td>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span style={{ 
                          background: `${getBadgeColor(client.statut)}20`, 
                          color: getBadgeColor(client.statut),
                          padding: '0.25rem 0.75rem',
                          borderRadius: '999px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          textTransform: 'capitalize'
                        }}>
                          {client.statut.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                        {client.agent_nom || '-'}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                        {new Date(client.created_at).toLocaleDateString('fr-FR')}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                        <Link href={`/kyc/${client.id}`}>
                          <Bouton variante="secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                            Consulter
                          </Bouton>
                        </Link>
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
