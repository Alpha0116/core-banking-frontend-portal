"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

interface Demande {
  id: string;
  client_nom: string;
  client_segment: string;
  montant: string;
  duree_mois: number;
  score_risque: string;
  statut: string;
  agent_nom: string;
  created_at: string;
}

interface Credit {
  id: string;
  client_nom: string;
  montant: string;
  taux: string;
  duree_mois: number;
  score_client: number;
  statut: string;
  created_at: string;
}

export default function CreditsHistorique() {
  const [activeTab, setActiveTab] = useState<'demandes' | 'credits'>('demandes');
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [credits, setCredits] = useState<Credit[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Advanced filters
  const [recherche, setRecherche] = useState('');
  const [statutFilter, setStatutFilter] = useState('tous');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resDemandes, resCredits] = await Promise.all([
        fetch('/api/proxy/credits/demandes'),
        fetch('/api/proxy/credits')
      ]);

      if (resDemandes.ok) setDemandes(await resDemandes.json());
      if (resCredits.ok) setCredits(await resCredits.json());
    } catch (error) {
      console.error("Erreur chargement données historique", error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: string) => {
    switch (score) {
      case 'A': return 'var(--success-color)';
      case 'B': return '#3b82f6';
      case 'C': return 'var(--warning-color)';
      case 'D': return 'var(--danger-color)';
      default: return 'var(--text-secondary)';
    }
  };

  // Filtrage avancé pour les demandes
  const demandesFiltres = demandes.filter(d => {
    const matchRecherche = 
      d.client_nom.toLowerCase().includes(recherche.toLowerCase()) ||
      (d.agent_nom && d.agent_nom.toLowerCase().includes(recherche.toLowerCase()));
      
    const matchStatut = statutFilter === 'tous' || d.statut === statutFilter;
    
    let matchDate = true;
    if (dateDebut) matchDate = matchDate && new Date(d.created_at) >= new Date(dateDebut);
    if (dateFin) matchDate = matchDate && new Date(d.created_at) <= new Date(dateFin + 'T23:59:59');

    return matchRecherche && matchStatut && matchDate;
  });

  // Filtrage avancé pour les crédits
  const creditsFiltres = credits.filter(c => {
    const matchRecherche = c.client_nom.toLowerCase().includes(recherche.toLowerCase());
    const matchStatut = statutFilter === 'tous' || c.statut === statutFilter;
    
    let matchDate = true;
    if (dateDebut) matchDate = matchDate && new Date(c.created_at) >= new Date(dateDebut);
    if (dateFin) matchDate = matchDate && new Date(c.created_at) <= new Date(dateFin + 'T23:59:59');

    return matchRecherche && matchStatut && matchDate;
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
          <Link href="/credits">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour au dashboard">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Historique & Recherche Avancée (Crédits)
          </h1>
        </div>
        <BasculeTheme />
      </header>

      <Carte>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          <button 
            onClick={() => { setActiveTab('demandes'); setStatutFilter('tous'); }}
            style={{ 
              background: 'none', border: 'none', padding: '0.5rem 1rem', fontSize: '1.1rem', cursor: 'pointer',
              fontWeight: activeTab === 'demandes' ? 'bold' : 'normal',
              color: activeTab === 'demandes' ? 'var(--primary-color)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'demandes' ? '2px solid var(--primary-color)' : 'none'
            }}
          >
            Historique des Demandes ({demandes.length})
          </button>
          <button 
            onClick={() => { setActiveTab('credits'); setStatutFilter('tous'); }}
            style={{ 
              background: 'none', border: 'none', padding: '0.5rem 1rem', fontSize: '1.1rem', cursor: 'pointer',
              fontWeight: activeTab === 'credits' ? 'bold' : 'normal',
              color: activeTab === 'credits' ? 'var(--primary-color)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'credits' ? '2px solid var(--primary-color)' : 'none'
            }}
          >
            Historique des Crédits ({credits.length})
          </button>
        </div>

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
              placeholder="Nom du client, agent..." 
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            />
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
              {activeTab === 'demandes' ? (
                <>
                  <option value="en_attente">En Attente</option>
                  <option value="approuve">Approuvé</option>
                  <option value="rejete">Rejeté</option>
                </>
              ) : (
                <>
                  <option value="en_cours">En Cours</option>
                  <option value="solde">Soldé</option>
                  <option value="defaut">En Défaut</option>
                </>
              )}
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
          Résultats: <strong>{activeTab === 'demandes' ? demandesFiltres.length : creditsFiltres.length}</strong> ligne(s)
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Chargement...</div>
        ) : activeTab === 'demandes' ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>Date</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Client</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Initiateur</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Segment</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Montant</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>Risque</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {demandesFiltres.length === 0 ? (
                  <tr><td colSpan={7} style={{ padding: '1rem', textAlign: 'center' }}>Aucune demande ne correspond aux filtres.</td></tr>
                ) : (
                  demandesFiltres.map(demande => (
                    <tr key={demande.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                        {new Date(demande.created_at).toLocaleString('fr-FR')}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{demande.client_nom}</td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{demande.agent_nom || 'Système'}</td>
                      <td style={{ padding: '1rem 0.5rem', textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{demande.client_segment}</td>
                      <td style={{ padding: '1rem 0.5rem', textAlign: 'right', fontWeight: 'bold' }}>
                        {parseFloat(demande.montant).toLocaleString('fr-FR')} FCFA
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>{demande.duree_mois} mois</div>
                      </td>
                      <td style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>
                        <span style={{ 
                          display: 'inline-block', width: '35px', height: '35px', lineHeight: '35px',
                          borderRadius: '50%', background: `${getScoreColor(demande.score_risque)}20`,
                          color: getScoreColor(demande.score_risque), fontWeight: 'bold', fontSize: '1.2rem',
                        }}>
                          {demande.score_risque}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>
                         {demande.statut === 'approuve' ? (
                            <span style={{ color: 'var(--success-color)', fontWeight: 'bold' }}>✅ Approuvé</span>
                         ) : demande.statut === 'rejete' ? (
                            <span style={{ color: 'var(--danger-color)', fontWeight: 'bold' }}>❌ Rejeté</span>
                         ) : (
                            <span style={{ color: 'var(--warning-color)', fontWeight: 'bold' }}>⏳ En Attente</span>
                         )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>Date Accord</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Client</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Montant Prêté</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Taux / Durée</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>Statut</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {creditsFiltres.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center' }}>Aucun crédit ne correspond aux filtres.</td></tr>
                ) : (
                  creditsFiltres.map(credit => (
                  <tr key={credit.id} style={{ borderBottom: '1px solid var(--border-color)', opacity: credit.statut === 'solde' ? 0.7 : 1 }}>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                      {new Date(credit.created_at).toLocaleString('fr-FR')}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{credit.client_nom}</td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right', fontWeight: 'bold' }}>
                      {parseFloat(credit.montant).toLocaleString('fr-FR')} FCFA
                    </td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: 'var(--text-secondary)' }}>
                      {credit.taux}% / {credit.duree_mois} mois
                    </td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>
                       {credit.statut === 'en_cours' ? (
                          <span style={{ color: 'var(--warning-color)', fontWeight: 'bold' }}>En Cours</span>
                       ) : (
                          <span style={{ color: 'var(--success-color)', fontWeight: 'bold' }}>✅ Soldé</span>
                       )}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                        <Bouton 
                          variante="secondary" 
                          onClick={() => router.push(`/credits/${credit.id}`)}
                          style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                        >
                          Détails
                        </Bouton>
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
