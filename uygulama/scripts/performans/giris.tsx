import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { UygulamaSaglayici } from '@kaynak/lib/uygulama';
import { NavSaglayici } from '@kaynak/lib/gezinme';
import AnaEkran from '@kaynak/app/(tabs)/index';

const kok = createRoot(document.getElementById('kok')!);
kok.render(
  <UygulamaSaglayici>
    <NavSaglayici>
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <AnaEkran />
      </div>
    </NavSaglayici>
  </UygulamaSaglayici>
);
