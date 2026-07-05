"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Carte from '../../../composants/Carte';
import Bouton from '../../../composants/Bouton';
import BasculeTheme from '../../../composants/BasculeTheme';

interface Credit {
  id: string;
  client_nom: string;
  montant: string;
  taux: string;
  duree_mois: number;
  statut: string;
  date_accord: string;
}

interface Echeance {
  id: string;
  numero: number;
  date_echeance: string;
  capital: string;
  interets: string;
  total: string;
  statut: string;
  agent_paiement_nom: string | null;
}

const getCookie = (name: string) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return null;
};

export default function CreditDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [credit, setCredit] = useState<Credit | null>(null);
  const [echeances, setEcheances] = useState<Echeance[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string>('');

  useEffect(() => {
    setRole(getCookie('session_role') || 'directeur');
    fetchCreditDetails();
  }, [id]);

  const fetchCreditDetails = async () => {
    try {
      const res = await fetch(`/api/proxy/credits/${id}`);
      if (res.ok) {
        const data = await res.json();
        setCredit(data.credit);
        setEcheances(data.echeances);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const payerEcheance = async (echeanceId: string) => {
    if (role !== 'caissier' && role !== 'directeur') {
      alert("Seul un caissier ou le directeur peut encaisser une échéance.");
      return;
    }

    if (!confirm("Voulez-vous procéder à l'encaissement de cette échéance ?")) return;

    try {
      const agentNom = getCookie('session_nom') || 'Inconnu';
      const res = await fetch(`/api/proxy/credits/echeances/${echeanceId}/payer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent_nom: agentNom })
      });

      if (res.ok) {
        alert("Encaissement réussi. L'écriture comptable a été passée.");
        fetchCreditDetails();
      } else {
        const err = await res.json();
        alert(`Erreur: ${err.message}`);
      }
    } catch (error) {
      alert("Erreur réseau");
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Chargement...</div>;
  if (!credit) return <div style={{ padding: '2rem', textAlign: 'center' }}>Crédit introuvable</div>;

  return (
    <main className="container animate-fade-in" style={{ maxWidth: '1200px' }}>
      <header 
        className="no-print"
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
            Détails Crédit - {credit.client_nom}
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Bouton variante="primary" onClick={() => window.print()}>
            Imprimer le Contrat
          </Bouton>
          <BasculeTheme />
        </div>
      </header>

      <div className="print-only" style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', borderBottom: '2px solid black', paddingBottom: '1rem', marginBottom: '1rem' }}>
          CONTRAT D'ENGAGEMENT DE CRÉDIT
        </h1>
        <p style={{ fontSize: '1.2rem' }}>Client : <strong>{credit.client_nom}</strong></p>
        <p>Date d'accord : {new Date(credit.date_accord).toLocaleDateString('fr-FR')}</p>
        <p>Référence : {credit.id}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', marginBottom: '2rem' }}>
        <Carte titre="Conditions du Crédit & Engagements">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Montant Prêté</span>
                <span style={{ fontWeight: 'bold' }}>{parseFloat(credit.montant).toLocaleString('fr-FR')} FCFA</span>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Durée de Remboursement</span>
                <span style={{ fontWeight: 'bold' }}>{credit.duree_mois} mois</span>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Taux d'intérêt</span>
                <span style={{ fontWeight: 'bold' }}>{credit.taux} %</span>
              </li>
            </ul>
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger-color)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ color: 'var(--danger-color)', marginBottom: '0.5rem' }}>Pénalités de Retard & Engagements</h4>
              <p style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
                Le client s'engage à rembourser le prêt selon l'échéancier ci-dessous. 
                <strong> Tout retard de paiement entraînera une pénalité de 5% du montant de l'échéance par jour de retard.</strong>
                <br /><br />
                En cas de défaut de paiement sur 3 échéances consécutives, la banque se réserve le droit d'engager des poursuites pour le recouvrement intégral de la dette restante.
              </p>
            </div>
          </div>
          
          <div className="print-only" style={{ marginTop: '3rem', display: 'flex', justifyContent: 'space-between', padding: '0 2rem' }}>
             <div style={{ textAlign: 'center' }}>
                <p>Signature de l'Agent</p>
                <div style={{ marginTop: '4rem', borderTop: '1px solid black', width: '200px' }}></div>
             </div>
             <div style={{ textAlign: 'center' }}>
                <p>Signature du Client (Lu et approuvé)</p>
                <div style={{ marginTop: '4rem', borderTop: '1px solid black', width: '200px' }}></div>
             </div>
          </div>
        </Carte>

        <Carte titre="Tableau d'Amortissement">
          <div style={{ overflowX: 'auto', maxHeight: 'none' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-surface)' }}>
                <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>N°</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Date Limite (Échéance)</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Capital à rembourser</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Intérêts</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Total à payer</th>
                  <th className="no-print" style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>Statut</th>
                  <th className="no-print" style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {echeances.map(e => (
                  <tr key={e.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.8rem 0.5rem', fontWeight: 'bold' }}>{e.numero}</td>
                    <td style={{ padding: '0.8rem 0.5rem', color: 'var(--danger-color)', fontWeight: 'bold' }}>{new Date(e.date_echeance).toLocaleDateString('fr-FR')}</td>
                    <td style={{ padding: '0.8rem 0.5rem', textAlign: 'right' }}>{parseFloat(e.capital).toLocaleString('fr-FR')} FCFA</td>
                    <td style={{ padding: '0.8rem 0.5rem', textAlign: 'right' }}>{parseFloat(e.interets).toLocaleString('fr-FR')} FCFA</td>
                    <td style={{ padding: '0.8rem 0.5rem', textAlign: 'right', fontWeight: 'bold' }}>{parseFloat(e.total).toLocaleString('fr-FR')} FCFA</td>
                    <td className="no-print" style={{ padding: '0.8rem 0.5rem', textAlign: 'center' }}>
                      {e.statut === 'paye' ? (
                        <span style={{ color: 'var(--success-color)', fontSize: '0.8rem', fontWeight: 'bold' }}>Payé</span>
                      ) : (
                        <span style={{ color: 'var(--warning-color)', fontSize: '0.8rem', fontWeight: 'bold' }}>À payer</span>
                      )}
                    </td>
                    <td className="no-print" style={{ padding: '0.8rem 0.5rem', textAlign: 'right' }}>
                      {e.statut !== 'paye' && (role === 'caissier' || role === 'directeur') && (
                        <Bouton variante="primary" onClick={() => payerEcheance(e.id)} style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>
                          Encaisser
                        </Bouton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Carte>
      </div>
    </main>
  );
}
