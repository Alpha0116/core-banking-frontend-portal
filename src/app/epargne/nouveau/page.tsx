"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import ChampTexte from '../../../composants/ChampTexte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

export default function NouveauCompte() {
  const router = useRouter();
  const [clients, setClients] = useState<any[]>([]);
  const [rechercheClient, setRechercheClient] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [formData, setFormData] = useState({
    client_nom: '',
    type_compte: 'DAV'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch clients from KYC
    fetch('/api/proxy/kyc/clients')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setClients(data);
        }
      })
      .catch(err => console.error("Erreur KYC", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_nom) {
      alert("Veuillez sélectionner un client dans la liste.");
      return;
    }
    setLoading(true);

    try {
      // Get the agent name from cookies
      const cookieValue = document.cookie.split('; ').find(row => row.startsWith('session_nom='));
      const agentNom = cookieValue ? decodeURIComponent(cookieValue.split('=')[1]) : 'Agent Inconnu';

      const res = await fetch('/api/proxy/epargne/comptes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
           ...formData,
           agent_nom: agentNom
        })
      });

      if (res.ok) {
        alert("Nouveau compte créé avec succès !");
        router.push('/epargne/comptes');
      } else {
        const data = await res.json();
        alert(`Erreur: ${data.error || 'Impossible de créer le compte.'}`);
      }
    } catch (error) {
      alert("Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSelectClient = (client: any) => {
    const nomComplet = `${client.nom} ${client.prenom}`;
    setFormData({ ...formData, client_nom: nomComplet });
    setRechercheClient(nomComplet);
    setShowDropdown(false);
  };

  const clientsFiltres = clients.filter(c => 
    `${c.nom} ${c.prenom}`.toLowerCase().includes(rechercheClient.toLowerCase())
  );

  return (
    <main className="container animate-fade-in" style={{ maxWidth: '600px' }}>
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
          <Bouton variante="secondary" onClick={() => router.back()} style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
            ←
          </Bouton>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Ouverture de Compte
          </h1>
        </div>
        <BasculeTheme />
      </header>

      <Carte>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative' }}>
            <label htmlFor="client_nom" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Rechercher un Client (depuis la base KYC)
            </label>
            <input 
              type="text"
              placeholder="Commencez à taper un nom ou prénom..."
              value={rechercheClient}
              onChange={(e) => {
                setRechercheClient(e.target.value);
                setFormData({ ...formData, client_nom: '' }); // Reset selection if typing
                setShowDropdown(e.target.value.length > 0);
              }}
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
            {showDropdown && rechercheClient.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                maxHeight: '200px',
                overflowY: 'auto',
                zIndex: 10,
                marginTop: '0.25rem'
              }}>
                {clientsFiltres.length > 0 ? (
                  clientsFiltres.map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => handleSelectClient(c)}
                      style={{ 
                        padding: '0.75rem 1rem', 
                        cursor: 'pointer',
                        borderBottom: '1px solid var(--border-color)',
                        color: 'var(--text-primary)'
                      }}
                    >
                      <strong>{c.nom} {c.prenom}</strong> <span style={{ color: 'var(--text-subtle)', fontSize: '0.85rem' }}>(Segment: {c.segment})</span>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '0.75rem 1rem', color: 'var(--text-subtle)' }}>Aucun client trouvé.</div>
                )}
              </div>
            )}
            {clients.length === 0 && (
                <p style={{ fontSize: '0.8rem', color: 'var(--warning-color)' }}>Aucun client KYC trouvé, ou microservice KYC hors ligne.</p>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="type_compte" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Type de Compte
            </label>
            <select 
              id="type_compte" 
              value={formData.type_compte} 
              onChange={handleChange}
              required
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
              <option value="DAV">DAV (Dépôt à Vue) - 0%</option>
              <option value="DAT">DAT (Dépôt à Terme) - 4.5%</option>
              <option value="TONTINE">TONTINE - 2%</option>
            </select>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <Bouton variante="primary" type="submit" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Création en cours...' : 'Ouvrir le compte'}
            </Bouton>
          </div>
        </form>
      </Carte>
    </main>
  );
}
