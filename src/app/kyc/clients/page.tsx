"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';
import ChampTexte from '../../../composants/ChampTexte';

interface Client {
  id: string;
  nom: string;
  prenom: string;
  segment: string;
  statut: string;
  created_at: string;
}

export default function BaseClientsComplete() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [filtreSegment, setFiltreSegment] = useState('tous');
  const [filtreStatut, setFiltreStatut] = useState('tous');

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
    const matchRecherche = (
      c.nom.toLowerCase().includes(term) || 
      c.prenom.toLowerCase().includes(term) ||
      new Date(c.created_at).toLocaleDateString('fr-FR').includes(term)
    );
    const matchSegment = filtreSegment === 'tous' || c.segment === filtreSegment;
    const matchStatut = filtreStatut === 'tous' || c.statut === filtreStatut;

    return matchRecherche && matchSegment && matchStatut;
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
          <Link href="/kyc">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour au Tableau de Bord KYC">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Base de Données Clients (Filtrage Avancé)
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <BasculeTheme />
        </div>
      </header>

      <Carte>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
             <ChampTexte 
                id="search"
                label="Rechercher (Nom ou Prénom)"
                placeholder="Ex: Diallo"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
             />
          </div>
          <div style={{ flex: 1, minWidth: '150px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Segment</label>
            <select 
              value={filtreSegment}
              onChange={(e) => setFiltreSegment(e.target.value)}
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
              <option value="tous">Tous les segments</option>
              <option value="particulier">Particulier</option>
              <option value="entreprise">Entreprise</option>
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
              <option value="en_attente">En attente</option>
              <option value="suspendu">Suspendu</option>
            </select>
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
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          textTransform: 'uppercase'
                        }}>
                          {client.statut.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                        {(client as any).agent_nom || '-'}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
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
