import { withWindow } from '../components/Window/withWindow';
import { InternetExplorer } from '../components/InternetExplorer/InternetExplorer';
import { PlaceholderApp } from './PlaceholderApp';
import { AboutApp } from './AboutApp';
import { SadCalculatorApp } from './SadCalculatorApp';
import { AngryClockApp } from './AngryClockApp';
import { NotepadApp } from './NotepadApp';
import { SentientRecycleBinApp } from './SentientRecycleBinApp';

const PlaceholderWindow = withWindow(PlaceholderApp, {
  resizable: true,
  statusBar: 'Ready',
});

const InternetExplorerWindow = withWindow(InternetExplorer, {
  resizable: true,
  statusBar: 'Ready',
});

const AboutWindow = withWindow(AboutApp, {
  resizable: false,
});

const SadCalculatorWindow = withWindow(SadCalculatorApp, {
  resizable: true,
  statusBar: 'Emotionally exhausted',
});

const AngryClockWindow = withWindow(AngryClockApp, {
  resizable: true,
  statusBar: 'Time waits for nobody',
});

const NotepadWindow = withWindow(NotepadApp, {
  resizable: true,
});

const SentientRecycleBinWindow = withWindow(SentientRecycleBinApp, {
  resizable: true,
  statusBar: 'I have rights too, you know.',
});

/**
 * Single plug-in registry for all OS applications.
 * To add an app: create its component, wrap with withWindow(), and register it here.
 */
export const appRegistry = {
  placeholder: {
    component: PlaceholderWindow,
    title: 'Application',
    icon: 'placeholder',
    allowMultiple: true,
    defaultSize: { width: 380, height: 240 },
    minSize: { width: 240, height: 170 },
  },
  'internet-explorer': {
    component: InternetExplorerWindow,
    title: 'Internet Explorer',
    icon: 'internet-explorer',
    allowMultiple: false,
    defaultSize: { width: 640, height: 440 },
    minSize: { width: 420, height: 300 },
  },
  about: {
    component: AboutWindow,
    title: 'About RetroOS',
    icon: 'about',
    allowMultiple: false,
    defaultSize: { width: 380, height: 265 },
    minSize: { width: 300, height: 220 },
  },
  'sad-calculator': {
    component: SadCalculatorWindow,
    title: 'Sad Calculator',
    icon: 'calculator',
    allowMultiple: false,
    defaultSize: { width: 330, height: 460 },
    minSize: { width: 260, height: 370 },
  },
  'angry-clock': {
    component: AngryClockWindow,
    title: 'Angry Clock',
    icon: 'clock',
    allowMultiple: false,
    defaultSize: { width: 370, height: 500 },
    minSize: { width: 300, height: 400 },
  },
  notepad: {
    component: NotepadWindow,
    title: 'untitled.txt - Notepad',
    icon: 'notepad',
    allowMultiple: false,
    defaultSize: { width: 460, height: 380 },
    minSize: { width: 300, height: 240 },
  },
  'sentient-recycle-bin': {
    component: SentientRecycleBinWindow,
    title: 'Sentient Recycle Bin',
    icon: 'bin',
    allowMultiple: false,
    defaultSize: { width: 520, height: 390 },
    minSize: { width: 340, height: 280 },
  },
};
