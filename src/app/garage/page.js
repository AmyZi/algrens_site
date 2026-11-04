import { canonical } from '@/lib/seo';
import GarageContent from './GarageContent';

export const metadata = {
  alternates: canonical('/garage/'),
  title: 'Vår Anläggning - Showroom & Verkstad i Borås | Ahlgrens',
  description: 'Ta en virtuell rundtur i Ahlgrens Husbilar moderna anläggning. Upptäck vårt showroom, fullutrustade verkstad och serviceområden i Borås.',
};

export default function GaragePage() {
  return <GarageContent />;
}