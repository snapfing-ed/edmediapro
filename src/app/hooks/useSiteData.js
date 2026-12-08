import { useEffect, useState } from 'react';
import { servicePillars as defaultServices, orderSteps } from '../../data/services.js';

const DEFAULT_STATE = {
  services: defaultServices,
  orderSteps,
  pages: {
    heroEyebrow: 'Print · Design · Software',
    heroHeadline: 'Print, design & software for the businesses Zambia is building.',
    heroSubline:
      'From a same-day print job to a custom business system, ED MEDIA PRO handles printing, branding and software under one roof — serving organizations in Mansa, Kabwe, Lusaka and clients worldwide.',
    heroPrimaryCta: 'Explore Services',
    heroSecondaryCta: 'Request a Quote'
  },
  settings: {
    businessName: 'ED MEDIA PRO',
    tagline: 'Quality Our Priority',
    phoneDisplay: '+260 775 948 814',
    whatsappNumber: '260775948814',
    email: 'edmediapro7@gmail.com',
    locations: 'Mansa, Kabwe & Lusaka, Zambia',
    hours: 'Mon – Sat: 08:00 – 18:00 CAT',
    linkedinUrl: 'https://www.linkedin.com/in/edward-jr-kasongo-b0a852259',
    instagramUrl: 'https://www.instagram.com/edwardjrkasongo',
    githubUrl: 'https://github.com/AstroTechZM'
  }
};

let cachedPayload = null;

export function useSiteData() {
  const [data, setData] = useState(() => cachedPayload || DEFAULT_STATE);

  useEffect(() => {
    let active = true;
    fetch('/api/site', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        const merged = {
          services: Array.isArray(json.services) && json.services.length > 0 ? json.services : DEFAULT_STATE.services,
          orderSteps,
          pages: { ...DEFAULT_STATE.pages, ...(json.pages || {}) },
          settings: { ...DEFAULT_STATE.settings, ...(json.settings || {}) }
        };
        cachedPayload = merged;
        setData(merged);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return data;
}