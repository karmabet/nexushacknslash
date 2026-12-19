import replaceElement from 'lucide/dist/esm/replaceElement.js';
import AlertTriangle from 'lucide/dist/esm/icons/triangle-alert.js';
import ChevronDown from 'lucide/dist/esm/icons/chevron-down.js';
import ChevronUp from 'lucide/dist/esm/icons/chevron-up.js';
import Crosshair from 'lucide/dist/esm/icons/crosshair.js';
import RefreshCw from 'lucide/dist/esm/icons/refresh-cw.js';
import Settings from 'lucide/dist/esm/icons/settings.js';
import ShieldAlert from 'lucide/dist/esm/icons/shield-alert.js';
import Sword from 'lucide/dist/esm/icons/sword.js';
import Volume2 from 'lucide/dist/esm/icons/volume-2.js';
import VolumeX from 'lucide/dist/esm/icons/volume-x.js';

const USED_ICONS = {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Crosshair,
  RefreshCw,
  Settings,
  ShieldAlert,
  Sword,
  Volume2,
  VolumeX,
};

export function renderLucideIcons(root = document) {
  const elements = root.querySelectorAll('[data-lucide]');
  elements.forEach((el) => {
    if (el.tagName && el.tagName.toLowerCase() === 'svg') {
      const staleClasses = Array.from(el.classList).filter((cls) => cls === 'lucide' || cls.startsWith('lucide-'));
      if (staleClasses.length > 0) el.classList.remove(...staleClasses);
    }
    replaceElement(el, { nameAttr: 'data-lucide', icons: USED_ICONS, attrs: {} });
  });
}
