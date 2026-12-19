import { withWindow } from '../components/Window/withWindow';
import { InternetExplorer } from '../components/InternetExplorer/InternetExplorer';
import { PlaceholderApp } from './PlaceholderApp';
import { AboutApp } from './AboutApp';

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
};
