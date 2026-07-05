"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../composants/Carte';
import Bouton from '../../composants/Bouton';
import BasculeTheme from '../../composants/BasculeTheme';
import ChampTexte from '../../composants/ChampTexte';

export default function SuperAdminDashboard() {
  const [configs, setConfigs] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'parametrage' | 'utilisateurs' | 'audit'>('parametrage');
  const [users, setUsers] = useState<any[]>([]);
  const [newUser, setNewUser] = useState({ nom: '', email: '', role: 'agent_kyc', password: '' });
  const visibleCountAudit = 5;

  useEffect(() => {
    fetchData();
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#audit') {
        setActiveTab('audit');
      } else if (window.location.hash === '#utilisateurs') {
        setActiveTab('utilisateurs');
      } else {
        setActiveTab('parametrage');
      }

      // Load users from localStorage
      const savedUsers = localStorage.getItem('demo_users');
      if (savedUsers) {
        setUsers(JSON.parse(savedUsers));
      } else {
        const defaultUsers = [
          { id: 1, nom: 'Amadou Diallo', email: 'directeur@banque.sn', role: 'directeur', poste: "Directeur d'Agence", created_at: new Date().toISOString() },
          { id: 2, nom: 'Fatou Diop', email: 'agent@banque.sn', role: 'agent_kyc', poste: 'Agent KYC', created_at: new Date().toISOString() },
          { id: 3, nom: 'Marc Dubois', email: 'comptable@banque.sn', role: 'comptable', poste: 'Comptable', created_at: new Date().toISOString() },
          { id: 4, nom: 'Sophie Traoré', email: 'credit@banque.sn', role: 'agent_credit', poste: 'Analyste Crédit', created_at: new Date().toISOString() },
          { id: 5, nom: 'Ousmane Fall', email: 'caissier@banque.sn', role: 'caissier', poste: 'Caissier Principal', created_at: new Date().toISOString() },
          { id: 6, nom: 'Directeur IT', email: 'admin@banque.sn', role: 'super_admin', poste: 'Super Admin', created_at: new Date().toISOString() }
        ];
        setUsers(defaultUsers);
        localStorage.setItem('demo_users', JSON.stringify(defaultUsers));
      }
    }
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resConfig, resLogs] = await Promise.all([
        fetch('/api/proxy/credits/config'),
        fetch('/api/proxy/audit/logs')
      ]);

      if (resConfig.ok) setConfigs(await resConfig.json());
      if (resLogs.ok) setLogs(await resLogs.json());
    } catch (error) {
      console.error("Erreur de chargement", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (id: number, field: string, value: string) => {
    setConfigs(configs.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleSave = async (id: number) => {
    const config = configs.find(c => c.id === id);
    if (!config) return;

    try {
      const res = await fetch(`/api/proxy/credits/config/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          delai_min_directeur_h: parseInt(config.delai_min_directeur_h),
          delai_auto_systeme_h: parseInt(config.delai_auto_systeme_h),
          taux_interet_defaut: parseFloat(config.taux_interet_defaut),
        })
      });
      if (res.ok) {
        alert("Configuration sauvegardée avec succès !");
      } else {
        alert("Erreur lors de la sauvegarde.");
      }
    } catch (error) {
      alert("Erreur réseau");
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const posteMap: any = {
      directeur: "Directeur d'Agence",
      agent_kyc: "Agent KYC",
      comptable: "Comptable",
      agent_credit: "Analyste Crédit",
      caissier: "Caissier",
      super_admin: "Super Admin"
    };

    const newUserObj = {
      id: Date.now(),
      nom: newUser.nom,
      email: newUser.email.toLowerCase(),
      role: newUser.role,
      poste: posteMap[newUser.role] || 'Agent',
      password: newUser.password,
      created_at: new Date().toISOString()
    };

    const updatedUsers = [...users, newUserObj];
    setUsers(updatedUsers);
    localStorage.setItem('demo_users', JSON.stringify(updatedUsers));
    alert('Utilisateur créé avec succès !');
    setNewUser({ nom: '', email: '', role: 'agent_kyc', password: '' });
  };

  const handleRevokeUser = (id: number) => {
    if (confirm('Voulez-vous vraiment révoquer l\'accès à cet utilisateur ?')) {
      const updatedUsers = users.filter(u => u.id !== id);
      setUsers(updatedUsers);
      localStorage.setItem('demo_users', JSON.stringify(updatedUsers));
    }
  };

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
          <Link href="/dashboard">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem', whiteSpace: 'nowrap' }}>
            {activeTab === 'parametrage' ? 'Paramétrages' : activeTab === 'utilisateurs' ? 'Gestion des Utilisateurs' : 'Audit Global'}
          </h1>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Bouton 
            variante={activeTab === 'parametrage' ? 'primary' : 'secondary'} 
            onClick={() => setActiveTab('parametrage')}
          >
            Paramétrages
          </Bouton>
          <Bouton 
            variante={activeTab === 'utilisateurs' ? 'primary' : 'secondary'} 
            onClick={() => setActiveTab('utilisateurs')}
          >
            Utilisateurs
          </Bouton>
          <Bouton 
            variante={activeTab === 'audit' ? 'primary' : 'secondary'} 
            onClick={() => setActiveTab('audit')}
          >
            Audit
          </Bouton>
          <div style={{ display: 'flex', alignItems: 'center', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem', paddingLeft: '1rem' }}>
            <BasculeTheme />
          </div>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        {activeTab === 'parametrage' && (
          <Carte titre="Paramétrage Moteur de Crédits (Délais & Taux)">
            {loading ? (
              <p>Chargement des configurations...</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                      <th style={{ padding: '1rem' }}>Tranche</th>
                      <th style={{ padding: '1rem' }}>Montants</th>
                      <th style={{ padding: '1rem' }}>Délai Min. Directeur (H)</th>
                      <th style={{ padding: '1rem' }}>Délai Auto-Approbation (H)</th>
                      <th style={{ padding: '1rem' }}>Taux d'Intérêt (%)</th>
                      <th style={{ padding: '1rem' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {configs.map(config => (
                      <tr key={config.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '1rem', fontWeight: 'bold' }}>{config.tranche_nom}</td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                          De {parseFloat(config.montant_min).toLocaleString()} à {config.montant_max ? parseFloat(config.montant_max).toLocaleString() : '∞'} FCFA
                        </td>
                        <td style={{ padding: '0.5rem' }}>
                          <ChampTexte 
                            label=""
                            id={`delai_min_${config.id}`} 
                            type="number" 
                            value={config.delai_min_directeur_h} 
                            onChange={(e) => handleChange(config.id, 'delai_min_directeur_h', e.target.value)} 
                            style={{ marginBottom: 0 }}
                          />
                        </td>
                        <td style={{ padding: '0.5rem' }}>
                          <ChampTexte 
                            label=""
                            id={`delai_auto_${config.id}`} 
                            type="number" 
                            value={config.delai_auto_systeme_h} 
                            onChange={(e) => handleChange(config.id, 'delai_auto_systeme_h', e.target.value)} 
                            style={{ marginBottom: 0 }}
                          />
                        </td>
                        <td style={{ padding: '0.5rem' }}>
                          <ChampTexte 
                            label=""
                            id={`taux_${config.id}`} 
                            type="number" 
                            step="0.01"
                            value={config.taux_interet_defaut} 
                            onChange={(e) => handleChange(config.id, 'taux_interet_defaut', e.target.value)} 
                            style={{ marginBottom: 0 }}
                          />
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <Bouton variante="primary" onClick={() => handleSave(config.id)}>
                            Sauvegarder
                          </Bouton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <em>Astuce pour la démo : Mettez les délais à 0 pour débloquer les validations instantanément.</em>
                </p>
              </div>
            )}
          </Carte>
        )}

        {activeTab === 'utilisateurs' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
            <Carte titre="Liste des Utilisateurs et Accès">
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '1rem 0.5rem' }}>Nom</th>
                      <th style={{ padding: '1rem 0.5rem' }}>Email</th>
                      <th style={{ padding: '1rem 0.5rem' }}>Rôle</th>
                      <th style={{ padding: '1rem 0.5rem' }}>Créé le</th>
                      <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.slice(0, 5).map(u => (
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
              {users.length > 0 && (
                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                  <Link href="/admin/utilisateurs">
                    <button 
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--primary-color)',
                        color: 'var(--primary-color)',
                        padding: '0.5rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      Voir tous les utilisateurs ➔
                    </button>
                  </Link>
                </div>
              )}
            </Carte>

            <Carte titre="Créer un Accès">
              <form onSubmit={handleAddUser} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <ChampTexte 
                  id="new_nom" label="Nom Complet" placeholder="Ex: Jean Dupont" required
                  value={newUser.nom} onChange={e => setNewUser({...newUser, nom: e.target.value})}
                />
                <ChampTexte 
                  id="new_email" label="Adresse Email" type="email" placeholder="agent@banque.sn" required
                  value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})}
                />
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Rôle / Profil</label>
                  <select 
                    value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                  >
                    <option value="agent_kyc">Agent KYC</option>
                    <option value="caissier">Caissier</option>
                    <option value="agent_credit">Analyste Crédit</option>
                    <option value="comptable">Comptable</option>
                    <option value="directeur">Directeur d'Agence</option>
                  </select>
                </div>
                <ChampTexte 
                  id="new_pass" label="Mot de passe provisoire" type="password" placeholder="••••••••" required
                  value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})}
                />
                <Bouton type="submit" variante="primary" style={{ marginTop: '1rem' }}>
                  Créer l'utilisateur
                </Bouton>
              </form>
            </Carte>
          </div>
        )}
        
        {activeTab === 'audit' && (
          <Carte titre="Audit Anti-Fraude Global">
            {loading ? (
              <p>Chargement des logs...</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-surface)' }}>
                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                      <th style={{ padding: '1rem 0.5rem' }}>Date</th>
                      <th style={{ padding: '1rem 0.5rem' }}>Service</th>
                      <th style={{ padding: '1rem 0.5rem' }}>Action</th>
                      <th style={{ padding: '1rem 0.5rem' }}>Sévérité</th>
                      <th style={{ padding: '1rem 0.5rem' }}>Utilisateur</th>
                      <th style={{ padding: '1rem 0.5rem' }}>Détails</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      if (logs.length === 0) {
                        return <tr><td colSpan={6} style={{ textAlign: 'center', padding: '1rem' }}>Aucun log d'audit trouvé.</td></tr>;
                      }

                      return logs.slice(0, visibleCountAudit).map((log: any) => (
                        <tr key={log.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.8rem 0.5rem' }}>{new Date(log.created_at).toLocaleString('fr-FR')}</td>
                          <td style={{ padding: '0.8rem 0.5rem', fontWeight: 'bold' }}>{log.service_source}</td>
                          <td style={{ padding: '0.8rem 0.5rem' }}>{log.action}</td>
                          <td style={{ padding: '0.8rem 0.5rem' }}>
                            <span style={{ 
                              padding: '0.2rem 0.5rem', 
                              borderRadius: 'var(--radius-sm)', 
                              fontSize: '0.8rem', 
                              fontWeight: 'bold',
                              background: log.severite === 'CRITICAL' ? 'var(--danger-color)' : log.severite === 'WARNING' ? 'var(--warning-color)' : 'var(--primary-color)',
                              color: '#fff'
                            }}>
                              {log.severite}
                            </span>
                          </td>
                          <td style={{ padding: '0.8rem 0.5rem' }}>{log.utilisateur || 'N/A'}</td>
                          <td style={{ padding: '0.8rem 0.5rem' }}>
                             <pre style={{ margin: 0, fontSize: '0.75rem', background: 'rgba(0,0,0,0.05)', padding: '0.5rem', borderRadius: '4px' }}>
                               {JSON.stringify(log.details, null, 2)}
                             </pre>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            )}

            {logs.length > 0 && (
              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <Link href="/admin/historique">
                  <button 
                    style={{
                      background: 'transparent',
                      border: '1px solid var(--primary-color)',
                      color: 'var(--primary-color)',
                      padding: '0.5rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    Voir tout l'historique ➔
                  </button>
                </Link>
              </div>
            )}
          </Carte>
        )}
      </div>
    </main>
  );
}
