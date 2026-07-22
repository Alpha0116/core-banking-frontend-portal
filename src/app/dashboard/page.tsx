import { cookies } from 'next/headers';
import Link from 'next/link';
import Bouton from '../../composants/Bouton';
import Carte from '../../composants/Carte';
import BasculeTheme from '../../composants/BasculeTheme';
import LogoutButton from '../../composants/LogoutButton';

/**
 * Page principale du Tableau de Bord (Dashboard).
 * Cette page sert de point d'entrée après l'authentification.
 * Elle est dynamique et affiche les cartes (modules) en fonction du rôle de l'utilisateur (RBAC).
 */
export default async function Dashboard() {
  // Récupération sécurisée des informations de session depuis les cookies (côté serveur)
  const cookieStore = await cookies();
  const role = cookieStore.get('session_role')?.value || 'directeur';
  const nom = cookieStore.get('session_nom')?.value ? decodeURIComponent(cookieStore.get('session_nom')?.value!) : 'Amadou Diallo';
  const poste = cookieStore.get('session_poste')?.value ? decodeURIComponent(cookieStore.get('session_poste')?.value!) : "Directeur d'Agence";

  // Récupération du Ratio BCEAO en temps réel (uniquement pour le directeur)
  let ratioBceao = { ratio: 58.4, statut: 'normal' };
  if (role === 'directeur') {
    try {
      // Force un fetch sans cache pour avoir le temps réel
      const res = await fetch('http://127.0.0.1:8003/api/bceao/ratio', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ratio !== undefined) {
          ratioBceao = data;
        }
      }
    } catch (e) {
      console.log("Impossible de récupérer le ratio", e);
    }
  }
  // Récupération AML
  let amlAlerts = [];
  if (role === 'directeur') {
    try {
      const resAml = await fetch('http://127.0.0.1:8005/api/alerts', { cache: 'no-store' });
      if (resAml.ok) {
        amlAlerts = await resAml.json();
      }
    } catch (e) {
      console.log("Impossible de récupérer les alertes AML", e);
    }
  }

  return (
    <main className="container animate-fade-in">
      <header 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '3rem',
          background: 'var(--bg-surface)',
          backdropFilter: 'blur(10px)',
          padding: '1.25rem 2rem',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)',
          position: 'relative',
          zIndex: 100
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <h1 className="heading-1" style={{ marginBottom: 0, fontSize: '2rem' }}>
            Tableau de Bord
          </h1>
        </div>
        
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', borderRight: '1px solid var(--border-color)', paddingRight: '2rem' }}>
            <BasculeTheme />
            {(role === 'directeur' || role === 'agent_kyc') && (
              <Link 
                href="/kyc/nouveau-client" 
                title="Nouveau Client"
                style={{ 
                  background: 'var(--primary-color)', 
                  color: '#fff', 
                  border: 'none', 
                  borderRadius: '50%', 
                  width: '40px', 
                  height: '40px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 10px rgba(16, 185, 129, 0.3)',
                  transition: 'transform 0.2s',
                  textDecoration: 'none'
                }}
              >
                +
              </Link>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'right' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1rem', lineHeight: '1.2' }}>
                {nom}
              </span>
              <span style={{ color: 'var(--primary-color)', fontSize: '0.85rem', fontWeight: 500 }}>
                {poste}
              </span>
              <LogoutButton />
            </div>
            <div style={{
              width: '45px', height: '45px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--accent-color) 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
              boxShadow: '0 4px 10px rgba(16, 185, 129, 0.3)'
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
          </div>
        </div>
      </header>

      <div className="grid-dashboard">
        {(role === 'directeur' || role === 'agent_kyc') && (
          <Link href="/kyc" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Carte titre="Module KYC" className="clickable-card">
              <p className="text-subtle" style={{ marginBottom: '1.5rem' }}>
                Gestion des identités, validation et onboarding des nouveaux membres.
              </p>
              <Bouton variante="primary" style={{ width: '100%', pointerEvents: 'none' }}>Accéder au KYC</Bouton>
            </Carte>
          </Link>
        )}

        {(role === 'directeur' || role === 'comptable') && (
          <Link href="/comptabilite" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Carte titre="Comptabilité & Grand Livre" className="clickable-card">
              <p className="text-subtle" style={{ marginBottom: '1.5rem' }}>
                Consulter le Grand Livre, les écritures comptables et vérifier l'intégrité cryptographique.
              </p>
              <Bouton variante="primary" style={{ width: '100%', background: 'var(--accent-color)', pointerEvents: 'none' }}>Accéder au GL</Bouton>
            </Carte>
          </Link>
        )}

        {(role === 'directeur' || role === 'caissier' || role === 'agent_kyc') && (
          <Link href="/epargne" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Carte titre="Épargne & Dépôts" className="clickable-card">
              <p className="text-subtle" style={{ marginBottom: '1.5rem' }}>
                Gestion des dépôts, retraits et opérations de caisse.
              </p>
              <Bouton variante="primary" style={{ width: '100%', pointerEvents: 'none' }}>Module Épargne</Bouton>
            </Carte>
          </Link>
        )}

        {(role === 'directeur' || role === 'agent_credit') && (
          <Link href="/credits" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Carte titre="Crédits & Engagements" className="clickable-card">
              <p className="text-subtle" style={{ marginBottom: '1.5rem' }}>
                Instruction de prêts, scoring et suivi des échéanciers.
              </p>
              <Bouton variante="primary" style={{ width: '100%', pointerEvents: 'none' }}>Module Crédit</Bouton>
            </Carte>
          </Link>
        )}

        {role === 'super_admin' && (
          <>
            <Link href="/admin#parametrage" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Carte titre="Paramétrages" className="clickable-card">
                <p className="text-subtle" style={{ marginBottom: '1.5rem' }}>
                  Configuration dynamique du Moteur de Crédits (Délais et Taux d'intérêt).
                </p>
                <Bouton variante="primary" style={{ width: '100%', background: 'var(--danger-color)', pointerEvents: 'none' }}>Gérer les paramètres</Bouton>
              </Carte>
            </Link>
            <Link href="/admin#audit" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Carte titre="Audit Anti-Fraude Global" className="clickable-card">
                <p className="text-subtle" style={{ marginBottom: '1.5rem' }}>
                  Supervision en temps réel des actions critiques et détection d'anomalies.
                </p>
                <Bouton variante="primary" style={{ width: '100%', background: 'var(--warning-color)', pointerEvents: 'none' }}>Accéder aux logs</Bouton>
              </Carte>
            </Link>
            <Link href="/admin#utilisateurs" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Carte titre="Gestion des Utilisateurs" className="clickable-card">
                <p className="text-subtle" style={{ marginBottom: '1.5rem' }}>
                  Contrôle d'accès, création de comptes et gestion des rôles (Zero Trust).
                </p>
                <Bouton variante="primary" style={{ width: '100%', background: 'var(--primary-color)', pointerEvents: 'none' }}>Gérer les accès</Bouton>
              </Carte>
            </Link>
          </>
        )}
      </div>
      
      {role === 'directeur' && (
        <>
          <section style={{ marginTop: '3rem' }}>
            <Carte titre="Indicateurs BCEAO (Temps Réel)">
              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div className="text-subtle">Ratio Crédits / Dépôts</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: ratioBceao.ratio >= 100 ? 'var(--danger-color)' : (ratioBceao.ratio >= 60 ? 'var(--warning-color)' : 'var(--success-color)') }}>
                    {ratioBceao.ratio.toFixed(1)}%
                  </div>
                  <div style={{ fontSize: '0.875rem', color: ratioBceao.ratio >= 100 ? 'var(--danger-color)' : (ratioBceao.ratio >= 60 ? 'var(--warning-color)' : 'var(--success-color)') }}>
                    Statut {ratioBceao.statut.charAt(0).toUpperCase() + ratioBceao.statut.slice(1)}
                  </div>
                </div>
                
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div className="text-subtle">Requêtes API par sec</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                    142
                  </div>
                </div>
              </div>
            </Carte>
          </section>

          <section style={{ marginTop: '3rem' }}>
            <Carte titre="Surveillance AML (Anti-Blanchiment)">
              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div className="text-subtle">Alertes Transactions en Attente</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: amlAlerts.length > 0 ? 'var(--danger-color)' : 'var(--success-color)' }}>
                    {amlAlerts.length}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--warning-color)' }}>
                    Validation contrôleur requise
                  </div>
                </div>
              </div>
            </Carte>
          </section>
        </>
      )}
    </main>
  );
}
