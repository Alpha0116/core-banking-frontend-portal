"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

export default function UtilisateursHistorique() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtres
  const [recherche, setRecherche] = useState('');
  const [roleFilter, setRoleFilter] = useState('tous');

  useEffect(() => {
    const savedUsers = localStorage.getItem('demo_users');
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }
    setLoading(false);
  }, []);

  const handleRevokeUser = (id: number) => {
    if (confirm('Voulez-vous vraiment révoquer l\'accès à cet utilisateur ?')) {
      const updatedUsers = users.filter(u => u.id !== id);
      setUsers(updatedUsers);
      localStorage.setItem('demo_users', JSON.stringify(updatedUsers));
    }
  };

  const usersFiltres = users.filter((u: any) => {
    const term = recherche.toLowerCase();
    const matchRecherche = 
      (u.nom && u.nom.toLowerCase().includes(term)) ||
      (u.email && u.email.toLowerCase().includes(term));
      
    const matchRole = roleFilter === 'tous' || u.role === roleFilter;

    return matchRecherche && matchRole;
  });

  return (
    <main className="container animate-fade-in" style={{ maxWidth: '1200px' }}>
      <header 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '2rem',
          background: 'var(--bg-surface)',
          backdropFilter: 'blur(10px)',
          padding: '1rem 1.5rem',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link href="/admin#utilisateurs">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Base des Utilisateurs & Accès
          </h1>
        </div>
        <BasculeTheme />
      </header>

      <Carte>
        {/* Zone de filtres avancés */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '1rem', 
          marginBottom: '2rem',
          background: 'rgba(0,0,0,0.02)',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)'
        }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Recherche par Nom ou Email
            </label>
            <input 
              type="text" 
              placeholder="Ex: Fatou, admin@..." 
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Filtrer par Rôle
            </label>
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <option value="tous">Tous les rôles</option>
              <option value="super_admin">Super Admin</option>
              <option value="directeur">Directeur d'Agence</option>
              <option value="agent_kyc">Agent KYC</option>
              <option value="agent_credit">Analyste Crédit</option>
              <option value="comptable">Comptable</option>
              <option value="caissier">Caissier</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'right' }}>
          Résultats: <strong>{usersFiltres.length}</strong> utilisateur(s)
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Chargement des utilisateurs...
          </div>
        ) : usersFiltres.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Aucun utilisateur trouvé avec ces filtres.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>Nom</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Email</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Rôle</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Poste</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Créé le</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {usersFiltres.map((u: any) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 'bold' }}>{u.nom}</td>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{
                        padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold',
                        background: u.role === 'super_admin' ? 'var(--danger-color)' : 'rgba(59, 130, 246, 0.2)',
                        color: u.role === 'super_admin' ? '#fff' : '#3b82f6'
                      }}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>{u.poste}</td>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                      {new Date(u.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                      {u.role !== 'super_admin' && (
                        <button 
                          onClick={() => handleRevokeUser(u.id)}
                          style={{ background: 'transparent', border: '1px solid var(--danger-color)', color: 'var(--danger-color)', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                        >
                          Révoquer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Carte>
    </main>
  );
}
