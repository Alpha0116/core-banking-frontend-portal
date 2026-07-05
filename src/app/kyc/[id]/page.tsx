"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

export default function ClientDetail() {
  const params = useParams();
  const router = useRouter();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);
  const [message, setMessage] = useState('');
  
  // Simulation de la session frontend pour déterminer si l'utilisateur peut valider
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    // Récupération du rôle depuis les cookies pour la démo
    const roleCookie = document.cookie.split('; ').find(row => row.startsWith('session_role='));
    if (roleCookie) {
      setUserRole(roleCookie.split('=')[1]);
    }
    
    if (params.id) {
      fetchClient(params.id as string);
    }
  }, [params.id]);

  const [comptesClient, setComptesClient] = useState<any[]>([]);

  const fetchClient = async (id: string) => {
    try {
      const res = await fetch(`/api/proxy/kyc/clients/${id}`);
      if (res.ok) {
        const data = await res.json();
        setClient(data);
        
        // Fetch accounts from Epargne
        try {
          const resEpargne = await fetch('/api/proxy/epargne/comptes');
          if (resEpargne.ok) {
             const allComptes = await resEpargne.json();
             const nomComplet = `${data.nom} ${data.prenom}`;
             const sesComptes = allComptes.filter((c: any) => c.client_nom === nomComplet);
             setComptesClient(sesComptes);
          }
        } catch (e) {
          console.error("Impossible de récupérer les comptes", e);
        }

      } else {
        setMessage('Client introuvable');
      }
    } catch (error) {
      setMessage('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const handleValidation = async () => {
    setValidating(true);
    setMessage('');
    try {
      const res = await fetch(`/api/proxy/kyc/clients/${client.id}/valider`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: userRole }) // Simulation de RBAC au backend
      });
      
      const data = await res.json();
      if (res.ok) {
        setMessage('Succès : ' + data.message);
        // Mettre à jour l'état local du client
        setClient({ ...client, statut: 'actif' });
      } else {
        setMessage('Erreur : ' + (data.error || 'Échec de la validation'));
      }
    } catch (error) {
      setMessage('Erreur de connexion');
    } finally {
      setValidating(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '5rem', color: 'var(--text-primary)' }}>Chargement des informations sécurisées...</div>;
  }

  if (!client) {
    return (
      <div className="container animate-fade-in" style={{ textAlign: 'center', marginTop: '5rem' }}>
        <h2 style={{ color: 'var(--danger-color)' }}>{message}</h2>
        <Link href="/kyc"><Bouton variante="secondary">Retour à la liste</Bouton></Link>
      </div>
    );
  }

  const isDirecteur = userRole === 'directeur';
  const isAgent = userRole === 'agent_kyc';
  
  // Logique métier de validation
  const canValidate = 
    isDirecteur || 
    (isAgent && client.origine === 'externe');

  return (
    <main className="container animate-fade-in" style={{ maxWidth: '900px' }}>
      <header 
        style={{ 
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem',
          background: 'var(--bg-surface)', backdropFilter: 'blur(10px)', padding: '1rem 1.5rem',
          borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/kyc">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Dossier KYC : {client.nom} {client.prenom}
          </h1>
        </div>
        <BasculeTheme />
      </header>

      {message && (
        <div style={{ padding: '1rem', marginBottom: '1rem', background: message.startsWith('Erreur') ? 'var(--danger-color)' : 'var(--success-color)', color: 'white', borderRadius: 'var(--radius-md)' }}>
          {message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div>
          <Carte titre="Informations Décryptées (Zero Trust)">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Nom Complet</span>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{client.prenom} {client.nom}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Segment</span>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem', textTransform: 'capitalize' }}>{client.segment}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Email (déchiffré)</span>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{client.email}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Téléphone (déchiffré)</span>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{client.telephone}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Origine</span>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem', textTransform: 'capitalize' }}>
                  {client.origine === 'externe' ? 'App Mobile / Web (Externe)' : 'Agence (Interne)'}
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Numéro d'Identité (déchiffré)</span>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem', fontFamily: 'monospace', letterSpacing: '2px' }}>{client.num_identite}</div>
              </div>
            </div>
          </Carte>

          <Carte titre="Pièces Jointes Sécurisées" style={{ marginTop: '2rem' }}>
            {client.piece_jointe_url ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-card)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10 9 9 9 8 9"></polyline>
                  </svg>
                  <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>Document d'identité fourni</span>
                </div>
                <a href={client.piece_jointe_url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                  <Bouton variante="secondary">Consulter</Bouton>
                </a>
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Aucune pièce jointe n'a été fournie pour ce client.</p>
            )}
          </Carte>
        </div>

        <div>
          <Carte titre="Statut du Dossier" style={{ position: 'sticky', top: '2rem' }}>
            <div style={{ textAlign: 'center', padding: '1.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ 
                background: client.statut === 'en_attente' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                color: client.statut === 'en_attente' ? '#f59e0b' : 'var(--success-color)',
                border: `1px solid ${client.statut === 'en_attente' ? '#f59e0b' : 'var(--success-color)'}`,
                padding: '0.5rem 1.5rem',
                borderRadius: '30px',
                fontSize: '1rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: '1rem'
              }}>
                {client.statut.replace('_', ' ')}
              </span>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                Créé le {new Date(client.created_at).toLocaleString('fr-FR')}
              </p>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              {client.statut === 'en_attente' ? (
                canValidate ? (
                  <>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem', textAlign: 'center' }}>
                      En tant que {isDirecteur ? 'Directeur' : 'Agent KYC'}, vous avez l'autorité pour valider ce dossier {client.origine === 'externe' ? 'externe' : 'interne'}.
                    </p>
                    <Bouton 
                      variante="primary" 
                      style={{ width: '100%', padding: '1rem', background: 'var(--success-color)' }}
                      onClick={handleValidation}
                      disabled={validating}
                    >
                      {validating ? 'Validation...' : 'Approuver & Activer'}
                    </Bouton>
                  </>
                ) : (
                  <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', textAlign: 'center' }}>
                    <strong>Validation automatique en cours :</strong> Ce dossier créé en interne sera validé automatiquement dans 24H. Seul le Directeur d'Agence peut forcer la validation immédiate.
                  </div>
                )
              ) : (
                <div style={{ color: 'var(--success-color)', textAlign: 'center', padding: '1rem', fontWeight: 500 }}>
                  Ce dossier est déjà validé et actif.
                </div>
              )}
            </div>
          </Carte>
        </div>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <Carte titre="Comptes Bancaires Associés">
          {comptesClient.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              <p>Aucun compte n'a encore été ouvert pour ce client.</p>
              {client.statut === 'actif' ? (
                <Link href="/epargne/nouveau">
                  <Bouton variante="primary" style={{ marginTop: '1rem', background: 'var(--success-color)', borderColor: 'var(--success-color)' }}>+ Ouvrir un Compte</Bouton>
                </Link>
              ) : (
                <p style={{ marginTop: '1rem', color: 'var(--warning-color)', fontStyle: 'italic', fontSize: '0.9rem' }}>
                  Le dossier KYC doit être validé pour pouvoir ouvrir un compte.
                </p>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {comptesClient.map((compte: any) => (
                <div key={compte.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                  <div>
                    <div style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: '1.2rem' }}>
                      {compte.numero_compte}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', alignItems: 'center' }}>
                      <span style={{ 
                        background: compte.type_compte === 'DAT' ? 'rgba(234, 179, 8, 0.2)' : 'rgba(59, 130, 246, 0.2)', 
                        color: compte.type_compte === 'DAT' ? '#eab308' : '#3b82f6',
                        padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600 
                      }}>
                        {compte.type_compte}
                      </span>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                        Solde: {parseFloat(compte.solde).toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                    <span style={{ 
                        color: compte.statut === 'actif' ? 'var(--success-color)' : 'var(--danger-color)',
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        background: compte.statut === 'actif' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        padding: '4px 10px',
                        borderRadius: '20px'
                      }}>
                        {compte.statut.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
              {client.statut === 'actif' ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', border: '2px dashed var(--success-color)', borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.05)' }}>
                  <Link href="/epargne/nouveau" style={{ textDecoration: 'none' }}>
                    <Bouton variante="primary" style={{ background: 'var(--success-color)', borderColor: 'var(--success-color)' }}>+ Nouveau Compte</Bouton>
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <span style={{ color: 'var(--warning-color)', fontSize: '0.9rem', fontStyle: 'italic' }}>Validation KYC requise pour nouveau compte</span>
                </div>
              )}
            </div>
          )}
        </Carte>
      </div>
    </main>
  );
}
