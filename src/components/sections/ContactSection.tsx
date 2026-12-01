import { contact, mailto, profile } from '../../data/profile';
import { ExtLink, Kbd } from '../ui/Bits';
import { TextCanvas } from '../ui/TextCanvas';
import { SectionLabel } from '../ui/SectionLabel';

const headWidth = (vw: number) => Math.min(900, vw * 0.9);

export function ContactSection() {
  return (
    <section id="contact">
      <SectionLabel n={4} name="CONTACT" />
      <TextCanvas id="contactHead" text={contact.headline} width={headWidth} />
      <p data-reveal="type">{contact.body}</p>
      <div className="btns" data-reveal="type">
        <a className="lime" href={mailto("Let's talk")}>{profile.email} <Kbd>E</Kbd></a>
        <ExtLink href={profile.links.linkedin}>LinkedIn <Kbd>L</Kbd></ExtLink>
        <ExtLink href={profile.links.github}>GitHub <Kbd>G</Kbd></ExtLink>
        <ExtLink href={profile.links.resume}>Résumé <Kbd>R</Kbd></ExtLink>
      </div>
      <footer data-reveal="type">{contact.footer}</footer>
    </section>
  );
}
