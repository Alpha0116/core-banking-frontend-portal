"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import ChampTexte from '../../../composants/ChampTexte';
import Selecteur from '../../../composants/Selecteur';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

export default function NouveauClient() {
  const [etape, setEtape] = useState(1);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    segment: '',
    num_identite: '',
    origine: 'interne'
  });
  const [fichier, setFichier] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFichier(e.target.files[0]);
    }
  };

  const segmentOptions = [
    { valeur: 'particulier', label: 'Particulier' },
    { valeur: 'professionnel', label: 'Professionnel' },
    { valeur: 'entreprise', label: 'Entreprise' }
  ];

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      const payload = new FormData();
      Object.keys(formData).forEach(key => payload.append(key, (formData as any)[key]));
      if (fichier) {
        payload.append('piece_jointe', fichier);
      }

      // Add agent_nom from cookies
      const cookieValue = document.cookie.split('; ').find(row => row.startsWith('session_nom='));
      const agentNom = cookieValue ? decodeURIComponent(cookieValue.split('=')[1]) : 'Agent Inconnu';
      payload.append('agent_nom', agentNom);

      const response = await fetch('/api/proxy/kyc/clients', {
        method: 'POST',
        // Omit Content-Type so browser sets it to multipart/form-data with boundary
        body: payload
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage('Client créé avec succès ! (ID: ' + data.client_id + ')');
        setFormData({ nom: '', prenom: '', email: '', telephone: '', segment: '', num_identite: '' });
        setFichier(null);
      } else {
        setMessage('Erreur : ' + (data.error || 'Échec de la création'));
      }
    } catch (err) {
      setMessage('Erreur réseau.');
    } finally {
      setLoading(false);
    }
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
          <Link href="/kyc">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Nouveau Client KYC
          </h1>
        </div>
        <BasculeTheme />
      </header>

      {message && (
        <div style={{ padding: '1rem', marginBottom: '1rem', background: message.startsWith('Erreur') ? 'var(--danger-color)' : 'var(--success-color)', color: 'white', borderRadius: 'var(--radius-md)' }}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Carte className="mb-6" titre="Informations Personnelles">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <ChampTexte 
              id="nom" 
              label="Nom de famille" 
              placeholder="Ex: Dupont" 
              value={formData.nom} 
              onChange={handleChange} 
              required 
            />
            <ChampTexte 
              id="prenom" 
              label="Prénom(s)" 
              placeholder="Ex: Jean" 
              value={formData.prenom} 
              onChange={handleChange} 
              required 
            />
          </div>
        </Carte>

        <Carte className="mb-6" titre="Coordonnées & Sécurité">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <ChampTexte 
              id="email" 
              label="Adresse Email" 
              type="email" 
              placeholder="jean.dupont@email.com" 
              value={formData.email} 
              onChange={handleChange} 
              required 
            />
            <ChampTexte 
              id="telephone" 
              label="Numéro de Téléphone" 
              type="tel" 
              placeholder="+229 90 00 00 00" 
              value={formData.telephone} 
              onChange={handleChange} 
              required 
            />
          </div>
        </Carte>

        <Carte className="mb-6" titre="Classification & Origine">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Selecteur 
              id="segment" 
              label="Segment Client" 
              options={segmentOptions} 
              value={formData.segment} 
              onChange={handleChange} 
              required 
            />
            <Selecteur 
              id="origine" 
              label="Origine du Dossier (Simulateur)" 
              options={[{valeur: 'interne', label: 'Interne (Agent en Agence)'}, {valeur: 'externe', label: 'Externe (App Mobile / Web)'}]} 
              value={formData.origine} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            <ChampTexte 
              id="num_identite" 
              label="Numéro d'Identité National" 
              placeholder="SN-123456789" 
              value={formData.num_identite} 
              onChange={handleChange} 
              required 
            />
          </div>
          
          <div style={{ marginTop: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              Scan Pièce d'Identité (CNI / Passeport)
            </label>
            <input 
              type="file" 
              id="piece_jointe" 
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)'
              }}
            />
          </div>
          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link href="/kyc">
              <Bouton type="button" variante="secondary">Annuler</Bouton>
            </Link>
            <Bouton type="submit" variante="primary">Enregistrer le Client</Bouton>
          </div>
        </Carte>
      </form>
    </main>
  );
}
