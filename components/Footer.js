import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faCode } from '@fortawesome/free-solid-svg-icons';
export default function Footer() {
  return <footer className="mt-10 flex flex-wrap justify-between gap-2 border-t border-rule pt-4 text-sm print:hidden">
    <span>BigFinance © {new Date().getFullYear()}</span>
    <a href="https://github.com/cn-Ky" target="_blank" rel="noreferrer" className="font-semibold"><I icon={faCode} /> Developer cnKy</a>
  </footer>;
}
