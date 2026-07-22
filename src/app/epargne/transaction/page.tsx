"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import ChampTexte from '../../../composants/ChampTexte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';
import Toast from '../../../composants/Toast';

export default function NouvelleTransaction() {
  const router = useRouter();
  const [comptes, setComptes] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    numero_compte: '',
    compte_id: '',
    type: 'depot',
    montant: ''
  });
  const [loading, setLoading] = useState(false);
  const [compteTrouve, setCompteTrouve] = useState<any>(null);
  
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'|'info', visible: boolean}>({
    message: '', type: 'info', visible: false
  });
  
  const showToast = (message: string, type: 'success'|'error'|'info') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    fetch('/api/proxy/epargne/comptes')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setComptes(data);
        } else {
          setComptes([]);
        }
      })
      .catch(err => setComptes([]));
  }, []);

  // Recherche locale du compte
  useEffect(() => {
    if (formData.numero_compte.length >= 3) {
      const found = comptes.find(c => c.numero_compte.toLowerCase() === formData.numero_compte.toLowerCase());
      if (found) {
        setCompteTrouve(found);
        setFormData(prev => ({ ...prev, compte_id: found.id }));
      } else {
        setCompteTrouve(null);
        setFormData(prev => ({ ...prev, compte_id: '' }));
      }
    } else {
      setCompteTrouve(null);
      setFormData(prev => ({ ...prev, compte_id: '' }));
    }
  }, [formData.numero_compte, comptes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.compte_id) {
      showToast("Veuillez saisir un numéro de compte valide.", "error");
      return;
    }
    setLoading(true);

    try {
      const getCookie = (name: string) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return decodeURIComponent(parts.pop()?.split(';').shift() || '');
        return 'Inconnu';
      };
      
      const caissierNom = getCookie('session_nom');

      const res = await fetch('/api/proxy/epargne/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            compte_id: formData.compte_id,
            type: formData.type,
            montant: parseFloat(formData.montant),
            caissier_nom: caissierNom
        })
      });

      const data = await res.json();

      if (res.ok) {
        showToast("Transaction réussie ! L'écriture comptable a été passée automatiquement.", "success");
        setTimeout(() => router.push('/epargne'), 2000);
      } else {
        // Fallback to error or message returned by the new business logic
        showToast(data.message || data.error || 'Impossible d\'effectuer la transaction.', "error");
      }
    } catch (error) {
      showToast("Une erreur réseau empêche la communication avec nos serveurs. Veuillez vérifier votre connexion.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  return (
    <>
    <Toast 
      message={toast.message} 
      type={toast.type} 
      visible={toast.visible} 
      onClose={() => setToast(prev => ({...prev, visible: false}))} 
    />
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
          <Link href="/epargne">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Dépôt / Retrait
          </h1>
        </div>
        <BasculeTheme />
      </header>

      <Carte>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <ChampTexte 
            id="numero_compte" 
            label="Numéro du Compte" 
            placeholder="Ex: DAV-10001" 
            value={formData.numero_compte} 
            onChange={handleChange} 
            required 
          />

          {compteTrouve ? (
            <div style={{ 
              padding: '1rem', 
              background: 'var(--bg-default)', 
              borderRadius: 'var(--radius-md)',
              borderLeft: `4px solid ${compteTrouve.statut === 'actif' ? 'var(--success-color)' : 'var(--danger-color)'}`
            }}>
              <p style={{ margin: 0, fontWeight: 'bold' }}>Client : {compteTrouve.client_nom}</p>
              <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-secondary)' }}>
                Type : {compteTrouve.type_compte} | Solde actuel : <strong style={{ color: 'var(--text-primary)'}}>{parseFloat(compteTrouve.solde).toLocaleString()} FCFA</strong>
              </p>
            </div>
          ) : formData.numero_compte.length >= 3 ? (
            <p style={{ color: 'var(--danger-color)', fontSize: '0.9rem' }}>Aucun compte trouvé avec ce numéro.</p>
          ) : null}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="type" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Type d'Opération
            </label>
            <select 
              id="type" 
              value={formData.type} 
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
              <option value="depot">Dépôt (Versement)</option>
              <option value="retrait">Retrait</option>
            </select>
          </div>

          <ChampTexte 
            id="montant" 
            label="Montant (FCFA)" 
            type="number" 
            placeholder="Ex: 50000" 
            value={formData.montant} 
            onChange={handleChange} 
            required 
          />

          <div style={{ marginTop: '1rem' }}>
            <Bouton variante="primary" type="submit" style={{ width: '100%', padding: '1rem' }} disabled={loading}>
              {loading ? 'Traitement et synchronisation comptable...' : 'Valider l\'opération'}
            </Bouton>
          </div>
        </form>
      </Carte>
    </main>
    </>
  );
}
