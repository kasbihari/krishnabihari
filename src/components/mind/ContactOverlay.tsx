import type {Lang} from '../../i18n';
import {mindCopy} from '../../i18n/mind';
import type {MindStore} from '../../lib/mind/state';
import Contact from '../portfolio/Contact';
import Overlay from './Overlay';
/** The original Formspree component owns validation, submission and errors. */
export default function ContactOverlay({lang,store}:{lang:Lang;store:MindStore}){return <Overlay title={mindCopy[lang].contact} kind="contact" closeLabel={mindCopy[lang].close} onClose={store.close}><Contact lang={lang}/></Overlay>;}
