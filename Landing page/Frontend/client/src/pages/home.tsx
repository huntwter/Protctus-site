import ProtctusLanding from '@/components/ProtctusLanding';
import { Helmet } from 'react-helmet-async';

export default function Home() {
  return (
    <>
      <Helmet>
        <title>Protctus | Advanced Cybersecurity & Threat Intelligence</title>
        <meta name="description" content="Discover Protctus, an elite cybersecurity and threat intelligence platform delivering live global cyberattack monitoring, powerful tools, and deep insights." />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content="Protctus | Advanced Cybersecurity & Threat Intelligence" />
        <meta property="og:description" content="Discover Protctus, an elite cybersecurity and threat intelligence platform delivering live global cyberattack monitoring, powerful tools, and deep insights." />
        <meta property="og:type" content="website" />
      </Helmet>
      <ProtctusLanding />
    </>
  );
}
