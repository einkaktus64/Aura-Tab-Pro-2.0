import { Nav } from './components/Nav';
import { Showcase } from './sections/Showcase';
import { Display } from './sections/Display';
import { Performance } from './sections/Performance';
import { Ai } from './sections/Ai';
import { Accessories } from './sections/Accessories';
import { Finale } from './sections/Finale';

/** Single-page composition. Nav links resolve to the section ids defined below. */
export default function App() {
  return (
    <div className="min-h-screen bg-black text-white antialiased">
      <Nav />
      <main>
        <Showcase />
        <Display />
        <Performance />
        <Ai />
        <Accessories />
        <Finale />
      </main>
    </div>
  );
}