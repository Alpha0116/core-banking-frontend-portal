import Link from 'next/link';
import Bouton from '../composants/Bouton';
import Carte from '../composants/Carte';
import BasculeTheme from '../composants/BasculeTheme';

export default function LandingPage() {
  return (
    <main className="container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', minHeight: '80vh' }}>
      
      <div style={{ textAlign: 'center', maxWidth: '800px', margin: 'auto', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 className="heading-1" style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>
            Core Banking Sécurisé
          </h1>
          <p className="text-subtle" style={{ fontSize: '1.25rem', lineHeight: '1.8' }}>
            La solution bancaire nouvelle génération pour les institutions financières modernes.
            Gestion des KYC, Comptabilité en partie double, Épargne et Crédits.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', alignItems: 'center', marginTop: '3rem' }}>
          <BasculeTheme />
          <Link href="/login" passHref legacyBehavior>
            <Bouton variante="primary" style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}>
              Se connecter
            </Bouton>
          </Link>
        </div>
      </div>

      <div className="grid-dashboard" style={{ marginTop: '5rem' }}>
        <Carte className="text-center" style={{ textAlign: 'center' }}>
          <h3 className="heading-2" style={{ fontSize: '1.25rem' }}>Sécurité Zéro Trust</h3>
          <p className="text-subtle">
            Architecture microservices blindée avec JWT et signatures HMAC.
          </p>
        </Carte>
        <Carte className="text-center" style={{ textAlign: 'center' }}>
          <h3 className="heading-2" style={{ fontSize: '1.25rem' }}>Normes BCEAO</h3>
          <p className="text-subtle">
            Indicateurs et ratios réglementaires calculés en temps réel.
          </p>
        </Carte>
      </div>

      <section style={{ marginTop: '5rem', textAlign: 'center' }}>
        <h3 className="heading-2" style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Nos Partenaires Technologiques & Financiers</h3>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center',
          alignItems: 'center', 
          gap: '4rem', 
          flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            <img src="/logo_bceao.png" alt="BCEAO" style={{ width: '100px', height: '100px', objectFit: 'contain', borderRadius: '12px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            <img src="/logo_gim.png" alt="GIM-UEMOA" style={{ width: '100px', height: '100px', objectFit: 'contain', borderRadius: '12px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            <img src="/logo_mtn.png" alt="MTN Mobile Money" style={{ width: '100px', height: '100px', objectFit: 'contain', borderRadius: '12px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            <img src="/logo_moov.png" alt="Moov Africa" style={{ width: '100px', height: '100px', objectFit: 'contain', borderRadius: '12px' }} />
          </div>
        </div>
      </section>
    </main>
  );
}
