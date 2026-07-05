"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

export default function AuditHistorique() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Advanced filters
  const [rechercheAudit, setRechercheAudit] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [severiteFilter, setSeveriteFilter] = useState('tous');
  const [serviceFilter, setServiceFilter] = useState('tous');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/proxy/audit/logs');
      if (res.ok) {
        setLogs(await res.json());
      }
    } catch (error) {
      console.error("Erreur de chargement des logs", error);
    } finally {
      setLoading(false);
    }
  };

  const logsFiltres = logs.filter((l: any) => {
    const term = rechercheAudit.toLowerCase();
    const matchRecherche = 
      (l.service_source && l.service_source.toLowerCase().includes(term)) ||
      (l.action && l.action.toLowerCase().includes(term)) ||
      (l.utilisateur && l.utilisateur.toLowerCase().includes(term)) ||
      (l.details && JSON.stringify(l.details).toLowerCase().includes(term));
      
    const matchSeverite = severiteFilter === 'tous' || l.severite === severiteFilter;
    const matchService = serviceFilter === 'tous' || l.service_source === serviceFilter;

    let matchDate = true;
    if (l.created_at) {
      if (dateDebut) matchDate = matchDate && new Date(l.created_at) >= new Date(dateDebut);
      if (dateFin) matchDate = matchDate && new Date(l.created_at) <= new Date(dateFin + 'T23:59:59');
    }

    return matchRecherche && matchSeverite && matchService && matchDate;
  });

  const uniqueServices = Array.from(new Set(logs.map(l => l.service_source))).filter(Boolean);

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
          <Link href="/admin#audit">
            <Bouton variante="secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} aria-label="Retour">
              ←
            </Bouton>
          </Link>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '1.5rem' }}>
            Historique & Recherche Avancée (Audit)
          </h1>
        </div>
        <BasculeTheme />
      </header>

      <Carte>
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
              placeholder="Action, utilisateur, détails..." 
              value={rechercheAudit}
              onChange={(e) => setRechercheAudit(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Sévérité
            </label>
            <select 
              value={severiteFilter}
              onChange={(e) => setSeveriteFilter(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <option value="tous">Toutes</option>
              <option value="INFO">INFO</option>
              <option value="WARNING">WARNING</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Service
            </label>
            <select 
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <option value="tous">Tous les services</option>
              {uniqueServices.map((srv: any) => (
                <option key={srv} value={srv}>{srv}</option>
              ))}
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
          Résultats: <strong>{logsFiltres.length}</strong> log(s)
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Chargement des logs d'audit...
          </div>
        ) : logsFiltres.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Aucun log d'audit trouvé avec ces filtres.
          </div>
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
                {logsFiltres.map((log: any) => (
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
                       <pre style={{ margin: 0, fontSize: '0.75rem', background: 'rgba(0,0,0,0.05)', padding: '0.5rem', borderRadius: '4px', whiteSpace: 'pre-wrap', wordBreak: 'break-all', maxWidth: '300px' }}>
                         {JSON.stringify(log.details, null, 2)}
                       </pre>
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
