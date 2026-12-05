import {Headset,MessageCircle,Phone,ChevronDown} from 'lucide-react';
export function SupportContact(){
 return <details className="support-contact">
  <summary><Headset size={20} aria-hidden="true"/><span>Support</span><ChevronDown className="support-chevron" size={16} aria-hidden="true"/></summary>
  <section className="support-contact-card" aria-label="Contact event support">
   <span className="eyebrow">EVENT SUPPORT</span><h2>Here to help.</h2><p>Contact Arif for Olympia enquiries.</p>
   <strong>Arif</strong><span className="support-phone">+91 7668976917</span>
   <div className="support-actions"><a href="https://wa.me/917668976917" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Arif (opens in a new tab)"><MessageCircle size={18} aria-hidden="true"/>WhatsApp Arif</a><a href="tel:+917668976917"><Phone size={18} aria-hidden="true"/>Call Arif</a></div>
  </section>
 </details>;
}
