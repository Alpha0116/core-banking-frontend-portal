'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Carte from '../../composants/Carte';
import ChampTexte from '../../composants/ChampTexte';
import Bouton from '../../composants/Bouton';
import BasculeTheme from '../../composants/BasculeTheme';

export default function LoginPage() {
  const router = useRouter();
  const [etape, setEtape] = useState<'login' | 'session_active' | 'otp'>('login');
  const [formData, setFormData] = useState({ email: '', password: '', otp: '' });
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErreur('');

    setTimeout(() => {
      setLoading(false);
      if (etape === 'login') {
        const email = formData.email.toLowerCase();
        
        let role = '';
        let nom = '';
        let poste = '';

        // Check if user exists in localStorage demo_users
        const savedUsers = localStorage.getItem('demo_users');
        let userFound = false;
        
        if (savedUsers) {
          const users = JSON.parse(savedUsers);
          const user = users.find((u: any) => u.email === email);
          if (user) {
            role = user.role;
            nom = user.nom;
            poste = user.poste;
            userFound = true;
          }
        }

        if (!userFound) {
          if (email === 'directeur@banque.sn') {
            role = 'directeur';
            nom = 'Amadou Diallo';
            poste = "Directeur d'Agence";
          } else if (email === 'agent@banque.sn') {
            role = 'agent_kyc';
            nom = 'Fatou Diop';
            poste = 'Agent KYC';
          } else if (email === 'comptable@banque.sn') {
            role = 'comptable';
            nom = 'Marc Dubois';
            poste = 'Comptable';
          } else if (email === 'credit@banque.sn') {
            role = 'agent_credit';
            nom = 'Sophie Traoré';
            poste = 'Analyste Crédit';
          } else if (email === 'caissier@banque.sn') {
            role = 'caissier';
            nom = 'Ousmane Fall';
            poste = 'Caissier Principal';
          } else if (email === 'admin@banque.sn') {
            role = 'super_admin';
            nom = 'Directeur IT';
            poste = 'Super Admin';
          } else {
            // Si l'utilisateur n'est pas reconnu, on déclenche l'alerte Zero Trust
            setEtape('session_active');
            return;
          }
        }

        // Création des cookies de session simulée
        document.cookie = `session_role=${role}; path=/; max-age=3600`;
        document.cookie = `session_nom=${encodeURIComponent(nom)}; path=/; max-age=3600`;
        document.cookie = `session_poste=${encodeURIComponent(poste)}; path=/; max-age=3600`;
        
        router.push('/dashboard');

      } else if (etape === 'otp') {
        if (formData.otp.length === 6) {
          router.push('/dashboard'); // Ou on pourrait reboucler, mais simplifions
        } else {
          setErreur('Le code OTP doit contenir 6 chiffres.');
        }
      }
    }, 1500);
  };

  const handleForceDisconnect = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setEtape('otp');
    }, 1500);
  };

  return (
    <main className="container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', minHeight: '80vh' }}>
      <header style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', marginBottom: '2rem' }}>
        <BasculeTheme />
      </header>

      <div style={{ display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Carte className="w-full" style={{ maxWidth: '450px', width: '100%', padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 className="heading-2" style={{ fontSize: '1.75rem', lineHeight: '1.2', marginBottom: '0.5rem' }}>
              Espace Core Banking<br/>
              <span style={{ 
                background: 'linear-gradient(90deg, var(--primary-color) 0%, var(--accent-color) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: '900'
              }}>Sécurisé</span>
            </h2>
            <p className="text-subtle" style={{ fontSize: '0.95rem' }}>
              {etape === 'login' && 'Connectez vous pour acceder a votre espace de travail.'}
              {etape === 'session_active' && 'Alerte de sécurité.'}
              {etape === 'otp' && 'Vérification d\'identité requise.'}
            </p>
          </div>

        {etape === 'login' && (
          <form onSubmit={handleSubmit} className="animate-fade-in">
            <ChampTexte id="email" label="Adresse Email" type="email" placeholder="collaborateur@banque.sn" value={formData.email} onChange={handleChange} required />
            <ChampTexte id="password" label="Mot de passe" type="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
            {erreur && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', textAlign: 'center' }}>{erreur}</div>}
            <div style={{ marginTop: '2rem' }}>
              <Bouton variante="primary" type="submit" style={{ width: '100%', padding: '1rem' }} disabled={loading}>
                {loading ? 'Authentification...' : 'Se Connecter'}
              </Bouton>
            </div>
          </form>
        )}

        {etape === 'session_active' && (
          <div className="animate-fade-in" style={{ width: '100%', maxWidth: '500px', margin: '0 auto' }}>
            <div style={{
              background: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderTop: '3px solid var(--danger-color)',
              padding: '2rem',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 40px rgba(239, 68, 68, 0.1)',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ 
                  background: 'rgba(239, 68, 68, 0.1)', 
                  color: 'var(--danger-color)', 
                  padding: '0.75rem', 
                  borderRadius: 'var(--radius-sm)' 
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff', fontWeight: 600 }}>Violation de Sécurité</h3>
                  <span style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.6)', fontFamily: 'monospace' }}>Code d'erreur: ERR_MULTI_SESSION</span>
                </div>
              </div>
              
              <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.75rem' }}>
                Le système <strong>Zero Trust</strong> a bloqué cette tentative de connexion. Une session concurrente hautement privilégiée a été identifiée sur le réseau.
              </p>

              <div style={{ 
                background: 'rgba(0, 0, 0, 0.5)', 
                border: '1px solid rgba(255,255,255,0.05)', 
                borderRadius: 'var(--radius-sm)', 
                padding: '1.25rem', 
                marginBottom: '2rem' 
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', fontSize: '0.85rem' }}>
                  <div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.75rem' }}>Appareil Distant</div>
                    <div style={{ color: '#ffffff', fontFamily: 'monospace' }}>MacBook Pro 16"</div>
                  </div>
                  <div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.75rem' }}>Adresse IP</div>
                    <div style={{ color: 'var(--danger-color)', fontFamily: 'monospace', fontWeight: 600 }}>192.168.1.45</div>
                  </div>
                  <div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.75rem' }}>Localisation</div>
                    <div style={{ color: '#ffffff', fontFamily: 'monospace' }}>Abidjan, CI</div>
                  </div>
                  <div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.75rem' }}>Horodatage</div>
                    <div style={{ color: '#ffffff', fontFamily: 'monospace' }}>2025-07-04 19:45:00</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                <button 
                  onClick={handleForceDisconnect} 
                  disabled={loading}
                  style={{
                    width: '100%', padding: '1rem', background: 'var(--danger-color)', color: '#ffffff', 
                    border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'opacity 0.2s', fontSize: '1rem', opacity: loading ? 0.7 : 1
                }}>
                  {loading ? 'Révocation en cours...' : 'Révoquer l\'accès distant'}
                </button>
                <button 
                  onClick={() => setEtape('login')} 
                  disabled={loading}
                  style={{
                    width: '100%', padding: '0.875rem', background: 'transparent', color: 'rgba(255,255,255,0.7)', 
                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-sm)', fontWeight: 500, 
                    cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.2s'
                }}>
                  Annuler la connexion
                </button>
              </div>
            </div>
          </div>
        )}

        {etape === 'otp' && (
          <form onSubmit={handleSubmit} className="animate-fade-in">
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--primary-color)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', textAlign: 'center' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                Un code de confirmation à 6 chiffres a été envoyé à <strong>{formData.email}</strong>. L'ancienne session sera fermée une fois ce code validé.
              </p>
            </div>
            <ChampTexte id="otp" label="Code de vérification (OTP)" type="text" placeholder="Ex: 849201" value={formData.otp} onChange={handleChange} required maxLength={6} style={{ textAlign: 'center', letterSpacing: '0.5rem', fontSize: '1.5rem', fontFamily: 'monospace' }} />
            {erreur && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', textAlign: 'center' }}>{erreur}</div>}
            <div style={{ marginTop: '2rem' }}>
              <Bouton variante="primary" type="submit" style={{ width: '100%', padding: '1rem' }} disabled={loading}>
                {loading ? 'Vérification...' : 'Valider et me connecter'}
              </Bouton>
            </div>
          </form>
        )}
        
        {etape === 'login' && (
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <Link href="/" style={{ color: 'var(--primary-color)', fontSize: '0.875rem' }}>
              ← Retour à l'accueil
            </Link>
          </div>
        )}
      </Carte>
      </div>
    </main>
  );
}
