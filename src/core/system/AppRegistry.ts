import type { AppId } from '../windows/windowReducer'
export const apps: { id: AppId; title: string; description: string; icon: 'computer' | 'folder' | 'person' | 'tools' | 'wire' | 'document' | 'award' }[] = [
  { id: 'welcome', title: 'Welcome', description: 'Start here', icon: 'computer' },
  { id: 'award', title: 'AWS Award', description: 'Winner · AWS Student Builder Challenge 2026', icon: 'award' },
  { id: 'projects', title: 'My Projects', description: 'Things I built. Problems I solved.', icon: 'folder' },
  { id: 'about', title: 'About Keith', description: 'The person behind the keyboard', icon: 'person' },
  { id: 'skills', title: 'Skills · System Properties', description: 'Skills, tools & education', icon: 'tools' },
  { id: 'bytewire', title: 'ByteWire', description: 'Suspiciously good downloads', icon: 'wire' },
  { id: 'downloads', title: 'Downloads', description: 'Open completed ByteWire files', icon: 'folder' },
  { id: 'commander', title: 'ByteGeist Commander', description: 'Two-pane simulated file manager', icon: 'folder' },
  { id: 'taskmanager', title: 'Task Manager', description: 'Inspect and stop fictional processes', icon: 'tools' },
  { id: 'startup', title: 'Startup Manager', description: 'Find what survives a reboot', icon: 'tools' },
  { id: 'defender', title: 'ByteDefender', description: 'Quarantine, scan & verify recovery', icon: 'computer' },
  { id: 'events', title: 'Event Viewer', description: 'Read the incident timeline', icon: 'folder' },
  { id: 'report', title: 'Incident Report', description: 'Evidence, recovery & lessons learned', icon: 'folder' },
  { id: 'infection', title: 'Infection Activity', description: 'Fictional warnings and simulated CPU', icon: 'tools' },
  { id: 'notepad', title: 'Notepad', description: 'Notes.txt · session document', icon: 'document' },
  { id: 'display', title: 'Display Properties', description: 'Desktop background and colors', icon: 'tools' },
  { id: 'memories', title: 'WebTV Memories', description: 'Interactive fun fact · Power on my first internet', icon: 'computer' },
  { id: 'run', title: 'Run', description: 'Open a simulated program by name', icon: 'computer' },
]
export const getApp = (id: AppId) => apps.find(app => app.id === id)!
