"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../composants/Carte';
import Bouton from '../../composants/Bouton';
import BasculeTheme from '../../composants/BasculeTheme';

interface Client {
  id: string;
  nom: string;
  prenom: string;
  segment: string;
  statut: string;
  created_at: string;
}

export default function KycDashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [recherche, setRecherche] = useState('');

  const visibleCount = 5;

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
    const term = recherche.toLowerCase();
    return (
      c.nom.toLowerCase().includes(term) || 
      c.prenom.toLowerCase().includes(term) ||
      c.segment.toLowerCase().includes(term) ||
      c.statut.replace('_', ' ').toLowerCase().includes(term) ||
      new Date(c.created_at).toLocaleDateString('fr-FR').includes(term)
    );
  });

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
          <Link href="/dashboard">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour au Tableau de Bord">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Module KYC - Liste des Clients
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <BasculeTheme />
          <Link href="/kyc/nouveau-client">
            <Bouton variante="primary">+ Nouveau Client</Bouton>
          </Link>
        </div>
      </header>

      <Carte titre="Base Clients">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Rechercher par nom, statut, segment..." 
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
            {clientsFiltres.length} client(s) trouvé(s)
          </div>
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
                      Aucun client trouvé.
                    </td>
                  </tr>
                ) : (
                  clientsFiltres.slice(0, visibleCount).map(client => (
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
                        {(client as any).agent_nom || '-'}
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
        
        {clients.length > 5 && (
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link href="/kyc/historique">
              <button 
                style={{
                  background: 'transparent', border: '1px solid var(--primary-color)', color: 'var(--primary-color)',
                  padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 'bold'
                }}
              >
                Voir tout l'historique ➔
              </button>
            </Link>
          </div>
        )}
      </Carte>
    </main>
  );
}
