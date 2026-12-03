import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/sections/Hero';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {/* Future sections will go here */}
      </main>
    </>
  );
}
