import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Github, Globe, Linkedin, Mail } from 'lucide-react';

const footerLinkClass =
  'text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors';

export function PublicFooter() {
  return (
    <footer className="border-t" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-primary)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo to="/" />
            <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed">
              SkillDNA AI translates non-sensitive military service experience into clear,
              explainable civilian competencies, career pathways, and tailored resumes.
            </p>
            <p className="text-xs text-[var(--text-muted)] max-w-sm leading-relaxed">
              Privacy-first by design. Never enter classified, operational, or deployment-sensitive data.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-3">
              Platform
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/#how-it-works" className={footerLinkClass}>How it works</Link></li>
              <li><Link to="/#features" className={footerLinkClass}>Capabilities</Link></li>
              <li><Link to="/#about" className={footerLinkClass}>About</Link></li>
              <li><Link to="/register" className={footerLinkClass}>Get started</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-3">
              Account
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/login" className={footerLinkClass}>Sign in</Link></li>
              <li><Link to="/register" className={footerLinkClass}>Create account</Link></li>
              <li><Link to="/privacy" className={footerLinkClass}>Privacy policy</Link></li>
              <li><Link to="/terms" className={footerLinkClass}>Terms & conditions</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-3">
              Contact
            </h4>
            <a
              href="mailto:support@skilldna.example.org"
              className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Mail className="w-4 h-4" />
              support@skilldna.example.org
            </a>
            <div className="flex items-center gap-2 mt-4">
              {[
                { href: 'https://github.com', label: 'GitHub', Icon: Github },
                { href: 'https://www.linkedin.com', label: 'LinkedIn', Icon: Linkedin },
                { href: 'mailto:support@skilldna.example.org', label: 'Email support', Icon: Globe },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noreferrer' : undefined}
                  aria-label={label}
                  className="p-2 rounded-lg transition-colors"
                  style={{
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-muted)',
                    background: 'var(--bg-card)',
                  }}
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div
          className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <span>&copy; {new Date().getFullYear()} SkillDNA AI · PS 08 SecondMission. All rights reserved.</span>
          <span>Fictional demo profiles and sample listings are clearly marked in Demo Mode.</span>
        </div>
      </div>
    </footer>
  );
}
