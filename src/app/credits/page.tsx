"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Carte from '../../composants/Carte';
import Bouton from '../../composants/Bouton';
import BasculeTheme from '../../composants/BasculeTheme';

interface Demande {
  id: string;
  client_nom: string;
  client_segment: string;
  montant: string;
  apport: string;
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

const getCookie = (name: string) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return null;
};

export default function CreditsDashboard() {
  const [activeTab, setActiveTab] = useState<'demandes' | 'credits'>('demandes');
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [credits, setCredits] = useState<Credit[]>([]);
  const [configs, setConfigs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string>('');
  
  const [recherche, setRecherche] = useState('');
  const [visibleCountDemandes, setVisibleCountDemandes] = useState(5);
  const [visibleCountCredits, setVisibleCountCredits] = useState(5);
  
  const router = useRouter();

  useEffect(() => {
    setRole(getCookie('session_role') || 'directeur');
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resDemandes, resCredits, resConfigs] = await Promise.all([
        fetch('/api/proxy/credits/demandes'),
        fetch('/api/proxy/credits'),
        fetch('/api/proxy/credits/config')
      ]);

      if (resDemandes.ok) setDemandes(await resDemandes.json());
      if (resCredits.ok) setCredits(await resCredits.json());
      if (resConfigs.ok) setConfigs(await resConfigs.json());
    } catch (error) {
      console.error("Erreur chargement données credits", error);
    } finally {
      setLoading(false);
    }
  };

  const getDelayRemaining = (demande: Demande) => {
    const config = configs.find(c => {
      const montant = parseFloat(demande.montant);
      return montant >= parseFloat(c.montant_min) && (!c.montant_max || montant <= parseFloat(c.montant_max));
    });
    
    if (!config) return 0;
    
    const createdDate = new Date(demande.created_at);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60));
    
    return Math.max(0, config.delai_min_directeur_h - diffHours);
  };

  const approuver = async (id: string) => {
    if (role !== 'directeur') {
      alert("Accès refusé. Seul le Directeur d'Agence peut valider un crédit.");
      return;
    }
    
    if (!confirm("Voulez-vous vraiment approuver ce crédit ? Cette action générera l'échéancier et l'écriture comptable.")) return;
    
    try {
      const res = await fetch(`/api/proxy/credits/demandes/${id}/approuver`, {
        method: 'POST'
      });
      if (res.ok) {
        alert("Crédit approuvé ! Contrat et Échéancier générés.");
        fetchData();
      } else {
        const data = await res.json();
        alert(`Erreur: ${data.message}`);
      }
    } catch (error) {
      alert("Erreur réseau");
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

  const demandesFiltres = demandes.filter(d => {
    const term = recherche.toLowerCase();
    return (
      d.client_nom.toLowerCase().includes(term) ||
      (d.agent_nom && d.agent_nom.toLowerCase().includes(term)) ||
      d.statut.toLowerCase().includes(term) ||
      d.client_segment.toLowerCase().includes(term)
    );
  });

  const creditsFiltres = credits.filter(c => {
    const term = recherche.toLowerCase();
    return (
      c.client_nom.toLowerCase().includes(term) ||
      c.statut.toLowerCase().includes(term)
    );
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
          <Link href="/dashboard">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Module Crédits & Engagements
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <BasculeTheme />
          {role === 'agent_credit' && (
            <Link href="/credits/demande">
              <Bouton variante="primary">+ Nouvelle Demande</Bouton>
            </Link>
          )}
        </div>
      </header>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button 
          onClick={() => setActiveTab('demandes')}
          style={{ 
            background: 'none', border: 'none', padding: '0.5rem 1rem', fontSize: '1.1rem', cursor: 'pointer',
            fontWeight: activeTab === 'demandes' ? 'bold' : 'normal',
            color: activeTab === 'demandes' ? 'var(--primary-color)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'demandes' ? '2px solid var(--primary-color)' : 'none'
          }}
        >
          Demandes en Attente ({demandes.filter(d => d.statut === 'en_attente').length})
        </button>
        <button 
          onClick={() => setActiveTab('credits')}
          style={{ 
            background: 'none', border: 'none', padding: '0.5rem 1rem', fontSize: '1.1rem', cursor: 'pointer',
            fontWeight: activeTab === 'credits' ? 'bold' : 'normal',
            color: activeTab === 'credits' ? 'var(--primary-color)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'credits' ? '2px solid var(--primary-color)' : 'none'
          }}
        >
          Crédits en Cours ({credits.filter(c => c.statut === 'en_cours').length})
        </button>
      </div>

      <Carte>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Rechercher par nom, statut..." 
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              setVisibleCountDemandes(5);
              setVisibleCountCredits(5);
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
            {activeTab === 'demandes' ? `${demandesFiltres.length} demande(s) trouvée(s)` : `${creditsFiltres.length} crédit(s) trouvé(s)`}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Chargement des données...
          </div>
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
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Actions (Directeur)</th>
                </tr>
              </thead>
              <tbody>
                {demandesFiltres.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: '1rem', textAlign: 'center' }}>Aucune demande trouvée.</td></tr>
                ) : (
                  demandesFiltres.slice(0, visibleCountDemandes).map(demande => {
                    const delayLeft = getDelayRemaining(demande);
                    return (
                  <tr key={demande.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                      {new Date(demande.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{demande.client_nom}</td>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{demande.agent_nom || 'Système'}</td>
                    <td style={{ padding: '1rem 0.5rem', textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{demande.client_segment}</td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right', fontWeight: 'bold' }}>
                      {parseFloat(demande.montant).toLocaleString('fr-FR')} FCFA
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
                        Durée: {demande.duree_mois} mois
                      </div>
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
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                      {demande.statut === 'en_attente' && role === 'directeur' && (
                          delayLeft > 0 ? (
                            <span style={{ color: 'var(--danger-color)', fontSize: '0.85rem' }}>🔒 Bloqué ({delayLeft}h)</span>
                          ) : (
                            <Bouton variante="primary" onClick={() => approuver(demande.id)} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                            Valider
                            </Bouton>
                          )
                      )}
                    </td>
                  </tr>
                    );
                  })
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
                  <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center' }}>Aucun crédit trouvé.</td></tr>
                ) : (
                  creditsFiltres.slice(0, visibleCountCredits).map(credit => (
                  <tr key={credit.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                      {new Date(credit.created_at).toLocaleDateString('fr-FR')}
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
                          Détails & Échéancier
                        </Bouton>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && activeTab === 'demandes' && demandes.length > 5 && (
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link href="/credits/historique">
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

        {!loading && activeTab === 'credits' && credits.length > 5 && (
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link href="/credits/historique">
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
