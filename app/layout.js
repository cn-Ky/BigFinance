import './globals.css';
import '@fortawesome/fontawesome-svg-core/styles.css';
import { config } from '@fortawesome/fontawesome-svg-core';
config.autoAddCss = false;
export const metadata = { title: 'BigFinance', description: 'Muhasebe ve finans çalışma masası' };
export default function Layout({ children }) {
  return <html lang="tr"><body>{children}</body></html>;
}
