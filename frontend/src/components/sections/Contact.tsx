'use client';

import { useState, type FormEvent } from 'react';
import { Mail, MapPin, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { SITE } from '@/lib/constants';

const SERVICE_OPTIONS = [
  { value: 'web', label: 'Web Platforms' },
  { value: 'mobile', label: 'Native Mobile' },
  { value: 'ai', label: 'Applied AI' },
  { value: 'backend', label: 'Backend Systems' },
  { value: 'other', label: 'Other' },
];

const BUDGET_OPTIONS = [
  { value: 'under-5k', label: 'Under $5k' },
  { value: '5k-15k', label: '$5k - $15k' },
  { value: '15k-50k', label: '$15k - $50k' },
  { value: '50k-plus', label: '$50k+' },
  { value: 'not-sure', label: 'Not sure yet' },
];

export function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    service: 'web',
    budget: 'not-sure',
    message: '',
    website: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrors({});

    try {
      const res = await fetch(`${SITE.api}/api/v1/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.status === 422 && data.error.fields) {
        // Map backend validation errors to frontend inputs
        setErrors(data.error.fields);
        setStatus('idle');
      } else if (res.status === 202) {
        setStatus('success');
        setFormData({
          name: '',
          email: '',
          company: '',
          service: 'web',
          budget: 'not-sure',
          message: '',
          website: '',
        });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <Section id="contact">
      <SectionHeading
        subtitle="Get in touch"
        title="Let's build something great"
        description="Have a project in mind? Fill out the form below and we'll get back to you within 24 hours."
      />

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Contact Info */}
        <div className="space-y-8">
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <Mail size={20} />
              </div>
              <div>
                <h3 className="mb-1 text-base font-semibold text-[var(--text-color)]">Email Us</h3>
                <p className="text-sm text-[var(--text-muted)]">studio@einsofi.com</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <MapPin size={20} />
              </div>
              <div>
                <h3 className="mb-1 text-base font-semibold text-[var(--text-color)]">Visit Us</h3>
                <p className="text-sm text-[var(--text-muted)]">
                  Remote-first, operating globally.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-6 shadow-sm sm:p-8">
          {status === 'success' ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="mb-4 h-16 w-16 text-[var(--color-success)]" />
              <h3 className="mb-2 text-xl font-semibold text-[var(--text-color)]">Message Sent!</h3>
              <p className="mb-6 text-sm text-[var(--text-muted)]">
                Thanks for reaching out. We'll be in touch within 24 hours.
              </p>
              <Button variant="secondary" onClick={() => setStatus('idle')}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Honeypot - Hidden from humans, filled by bots */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={formData.website}
                onChange={handleChange}
                className="absolute -left-[9999px] opacity-0 h-0 w-0"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  error={errors.name}
                  required
                  placeholder="John Doe"
                />
                <Input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={errors.email}
                  required
                  placeholder="john@company.com"
                />
              </div>

              <Input
                name="company"
                value={formData.company}
                onChange={handleChange}
                error={errors.company}
                placeholder="Company (Optional)"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Select
                  name="service"
                  options={SERVICE_OPTIONS}
                  value={formData.service}
                  onChange={handleChange}
                  error={errors.service}
                />
                <Select
                  name="budget"
                  options={BUDGET_OPTIONS}
                  value={formData.budget}
                  onChange={handleChange}
                  error={errors.budget}
                />
              </div>

              <Textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                error={errors.message}
                required
                placeholder="Tell us about your project..."
              />

              {status === 'error' && (
                <div className="flex items-center gap-2 rounded-md bg-[var(--color-error)]/10 p-3 text-sm text-[var(--color-error)]">
                  <AlertCircle size={16} /> Something went wrong. Please try again.
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={status === 'loading'}>
                {status === 'loading' ? (
                  <>
                    {' '}
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...{' '}
                  </>
                ) : (
                  'Send Message'
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
