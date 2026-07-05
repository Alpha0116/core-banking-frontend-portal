"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import ChampTexte from '../../../composants/ChampTexte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

const getCookie = (name: string) => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return decodeURIComponent(parts.pop()?.split(';').shift() || '');
  return null;
};

export default function NouvelleDemandeCredit() {
  const router = useRouter();
  const [clients, setClients] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    client_nom: '',
    client_segment: 'particulier',
    montant: '',
    apport: '',
    duree_mois: '24'
  });
  const [loading, setLoading] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  React.useEffect(() => {
    // Récupérer les clients depuis le microservice KYC
    fetch('/api/proxy/kyc/clients')
      .then(res => res.json())
      .then(data => setClients(data))
      .catch(err => console.error("Erreur chargement clients KYC", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_nom) {
        alert("Veuillez sélectionner un client provenant du KYC.");
        return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/proxy/credits/demandes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            ...formData,
            montant: parseFloat(formData.montant),
            apport: parseFloat(formData.apport),
            duree_mois: parseInt(formData.duree_mois),
            agent_nom: getCookie('session_nom') || 'Analyste Système'
        })
      });

      if (res.ok) {
        alert("Demande de crédit soumise avec succès ! Le moteur de scoring va l'analyser.");
        router.push('/credits');
      } else {
        alert("Erreur lors de la soumission de la demande.");
      }
    } catch (error) {
      alert("Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  const handleClientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedNom = e.target.value;
    const selectedClient = clients.find(c => (c.prenom + ' ' + c.nom) === selectedNom);
    
    setFormData({ 
        ...formData, 
        client_nom: selectedNom,
        client_segment: selectedClient ? selectedClient.segment : 'particulier'
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  return (
    <main className="container animate-fade-in" style={{ maxWidth: '800px' }}>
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
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Nouvelle Demande de Crédit
          </h1>
        </div>
        <BasculeTheme />
      </header>

      <Carte>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label htmlFor="client_nom" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Rechercher un Client (Source: KYC)
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text"
                  placeholder="Tapez un nom ou prénom..."
                  value={clientSearch}
                  onChange={(e) => {
                    setClientSearch(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    fontSize: '1rem'
                  }}
                />
                {showDropdown && clientSearch && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    zIndex: 10,
                    marginTop: '0.5rem',
                    boxShadow: 'var(--shadow-md)'
                  }}>
                    {clients.filter(c => (c.prenom + ' ' + c.nom).toLowerCase().includes(clientSearch.toLowerCase())).map((c, idx) => {
                      const isActif = c.statut === 'actif';
                      return (
                        <div 
                          key={idx}
                          onClick={() => {
                            if (isActif) {
                              setFormData({ 
                                ...formData, 
                                client_nom: `${c.prenom} ${c.nom}`,
                                client_segment: c.segment
                              });
                              setClientSearch(`${c.prenom} ${c.nom}`);
                              setShowDropdown(false);
                            }
                          }}
                          style={{
                            padding: '0.75rem 1rem',
                            borderBottom: '1px solid var(--border-color)',
                            cursor: isActif ? 'pointer' : 'not-allowed',
                            background: formData.client_nom === `${c.prenom} ${c.nom}` ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                            opacity: isActif ? 1 : 0.5,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <span>{c.prenom} {c.nom}</span>
                          <span style={{ 
                            fontSize: '0.75rem', 
                            padding: '0.2rem 0.5rem', 
                            borderRadius: '4px',
                            background: isActif ? 'var(--success-color)' : 'var(--warning-color)',
                            color: '#fff',
                            fontWeight: 'bold'
                          }}>
                            {c.statut}
                          </span>
                        </div>
                      );
                    })}
                    {clients.filter(c => (c.prenom + ' ' + c.nom).toLowerCase().includes(clientSearch.toLowerCase())).length === 0 && (
                       <div style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>Aucun client trouvé.</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label htmlFor="client_segment" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Segment Client (Auto-rempli par KYC)</label>
              <select 
                id="client_segment" 
                value={formData.client_segment} 
                disabled // Bloqué car géré par le KYC
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                  fontSize: '1rem',
                  opacity: 0.7
                }}
              >
                <option value="particulier">Particulier</option>
                <option value="professionnel">Professionnel</option>
                <option value="pme">PME / Entreprise</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <ChampTexte 
              id="montant" 
              label="Montant du Prêt Demandé (FCFA)" 
              type="number" 
              placeholder="Ex: 5000000" 
              value={formData.montant} 
              onChange={handleChange} 
              required 
            />
            <ChampTexte 
              id="apport" 
              label="Apport Personnel (FCFA)" 
              type="number" 
              placeholder="Ex: 1500000" 
              value={formData.apport} 
              onChange={handleChange} 
              required 
            />
          </div>

          <ChampTexte 
            id="duree_mois" 
            label="Durée du Prêt (en mois)" 
            type="number" 
            placeholder="Ex: 24" 
            value={formData.duree_mois} 
            onChange={handleChange} 
            required 
          />

          <div style={{ marginTop: '1rem' }}>
            <Bouton variante="primary" type="submit" style={{ width: '100%', padding: '1rem' }} disabled={loading}>
              {loading ? 'Analyse du dossier...' : 'Soumettre au Moteur de Scoring'}
            </Bouton>
          </div>
        </form>
      </Carte>
    </main>
  );
}
