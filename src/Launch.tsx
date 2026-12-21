import {createRoot} from 'react-dom/client';
import {Landscape,Coupe,Flurries} from './Poster';
import {theme,applyTheme} from './theme';
import './style.css';
import './parallax.css';
import '@fontsource/russo-one/latin-400.css';

// Show the same scenery and car while the platform is becoming ready.
applyTheme(theme);
export const root=createRoot(document.getElementById('root')!);
root.render(<main className="home launch"><Landscape/><div className="safe">
 <div className="logo"><div className="launchName">FROSTLINE</div><h1><i/>BETA VERSION<i/></h1></div>
 <div className="keyart"><Coupe/></div><Flurries/>
 <div className="launchText" role="status">Loading<i/></div>
</div></main>);
