import PageHero from '@/components/PageHero';
import ServiceBookingForm from '@/components/ServiceBookingForm';

export const metadata = {
  alternates: { canonical: '/bilservice/boka-service/' },
  title: 'Boka service i Borås | Ahlgrens Husbilar',
  description:
    'Boka service, hjulskifte eller vindruteåtgärd för husbil, husvagn och bil hos Ahlgrens i Borås. Fyll i fordonet, välj tjänst och föreslå en tid online.',
};

export default function Page() {
  return (
    <main className="home-page">
      <PageHero
        eyebrow="Verkstad i Borås"
        title="Boka service"
        subtitle="Ange fordonet, välj tjänst och föreslå en tid."
        description="Ahlgrens verkstad erbjuder service, hjulskifte och lagning av vindruta. Fyll i fälten och klicka dig vidare med knappen längst ned till höger."
      />

      <section className="py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <ServiceBookingForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}