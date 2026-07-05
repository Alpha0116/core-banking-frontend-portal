"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import ChampTexte from '../../../composants/ChampTexte';
import Selecteur from '../../../composants/Selecteur';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

export default function SaisieEcriture() {
  const [reference, setReference] = useState('');
  
  // Simulation d'une saisie à 2 lignes (partie double minimum)
  const [lignes, setLignes] = useState([
    { id: 1, compte: '', sens: 'debit', montant: '', libelle: '' },
    { id: 2, compte: '', sens: 'credit', montant: '', libelle: '' }
  ]);

  const sensOptions = [
    { valeur: 'debit', label: 'Débit' },
    { valeur: 'credit', label: 'Crédit' }
  ];

  const handleLigneChange = (index: number, champ: string, valeur: string) => {
    const nouvellesLignes = [...lignes];
    nouvellesLignes[index] = { ...nouvellesLignes[index], [champ]: valeur };
    setLignes(nouvellesLignes);
  };

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/proxy/comptabilite/ecritures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference, ecritures: lignes })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage('Écriture validée au Grand Livre ! (Journal ID: ' + data.journal_id + ')');
        setReference('');
        setLignes([
          { id: 1, compte: '', sens: 'debit', montant: '', libelle: '' },
          { id: 2, compte: '', sens: 'credit', montant: '', libelle: '' }
        ]);
      } else {
        setMessage('Erreur : ' + (data.error || 'Échec de l\'écriture'));
      }
    } catch (err) {
      setMessage('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container animate-fade-in" style={{ maxWidth: '900px' }}>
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
          <Link href="/dashboard" passHref legacyBehavior>
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Saisie d'Écriture (Grand Livre)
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
        <Carte className="mb-6" titre="Journalisation">
          <ChampTexte 
            id="reference" 
            label="Référence de la pièce" 
            placeholder="Ex: OP-2026-07-001" 
            value={reference} 
            onChange={(e) => setReference(e.target.value)} 
            required 
          />
        </Carte>

        <Carte className="mb-6" titre="Lignes d'Écriture (Partie Double)">
          {lignes.map((ligne, index) => (
            <div key={ligne.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.5fr 3fr', gap: '1rem', marginBottom: '1rem', alignItems: 'start' }}>
              <ChampTexte 
                id={`compte-${index}`}
                label={index === 0 ? "Compte" : ""}
                placeholder="Num. Compte"
                value={ligne.compte}
                onChange={(e) => handleLigneChange(index, 'compte', e.target.value)}
                required
              />
              <Selecteur 
                id={`sens-${index}`}
                label={index === 0 ? "Sens" : ""}
                options={sensOptions}
                value={ligne.sens}
                onChange={(e) => handleLigneChange(index, 'sens', e.target.value)}
                required
              />
              <ChampTexte 
                id={`montant-${index}`}
                label={index === 0 ? "Montant (FCFA)" : ""}
                type="number"
                placeholder="0.00"
                value={ligne.montant}
                onChange={(e) => handleLigneChange(index, 'montant', e.target.value)}
                required
              />
              <ChampTexte 
                id={`libelle-${index}`}
                label={index === 0 ? "Libellé" : ""}
                placeholder="Description"
                value={ligne.libelle}
                onChange={(e) => handleLigneChange(index, 'libelle', e.target.value)}
              />
            </div>
          ))}
          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link href="/dashboard" passHref legacyBehavior>
              <Bouton type="button" variante="secondary">Annuler</Bouton>
            </Link>
            <Bouton type="submit" variante="primary">Enregistrer au GL</Bouton>
          </div>
        </Carte>
      </form>
    </main>
  );
}
