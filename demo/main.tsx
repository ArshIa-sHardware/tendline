import ReactDOM from 'react-dom/client';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import '@daypicker/react/style.css';
import '../src/styles.css';
import { Workspace } from '../src/components/Workspace';
// The hosted demo cannot show browser pop-ups; its data is fictional and deletes can be undone.
window.confirm = () => true;
document.documentElement.dataset.theme = 'light';
ReactDOM.createRoot(document.getElementById('root')!).render(<Workspace owner={null} exitDemo={() => {}} />);
