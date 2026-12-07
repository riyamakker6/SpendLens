export const SUBSCRIPTION_CATEGORIES = [
  'Entertainment',
  'Music',
  'Video Streaming',
  'Productivity',
  'Cloud Storage',
  'Gaming',
  'Fitness',
  'Education',
  'Shopping',
  'Finance',
  'Other',
];

export const BILLING_CYCLES = ['Weekly', 'Monthly', 'Quarterly', 'Yearly'];

export const PRIORITY_OPTIONS = [
  { value: 'Essential', label: 'Essential (Cannot live without)' },
  { value: 'High Priority', label: 'High Priority (Use very frequently)' },
  { value: 'Medium Priority', label: 'Medium Priority (Standard utility)' },
  { value: 'Low Priority', label: 'Low Priority (Rarely used)' },
  { value: 'Optional', label: 'Optional (Candidate for cancellation)' },
];

export const PAYMENT_METHODS = [
  'Credit Card',
  'Debit Card',
  'UPI',
  'Net Banking',
  'PayPal',
  'Other',
];

export const SUBSCRIPTION_STATUSES = ['Active', 'Paused', 'Cancelled'];

export const CATEGORY_ICONS = {
  Entertainment: '🎬',
  Music: '🎵',
  'Video Streaming': '📺',
  Productivity: '💼',
  'Cloud Storage': '☁️',
  Gaming: '🎮',
  Fitness: '🏋️',
  Education: '📚',
  Shopping: '🛒',
  Finance: '💳',
  Other: '📦',
};

export const CHART_COLORS = [
  '#0284c7',
  '#8b5cf6',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#f97316',
  '#6366f1',
  '#14b8a6',
  '#ef4444',
];

export const THEMES = [
  { id: 'light', name: 'Clean Light', icon: '☀️', bg: 'linear-gradient(135deg,#f8fafc,#e0f2fe)' },
  { id: 'dark', name: 'Midnight Dark', icon: '🌙', bg: 'linear-gradient(135deg,#070d19,#1e293b)' },
  { id: 'lavender', name: 'Lavender Mist', icon: '🌿', bg: 'linear-gradient(135deg,#fcfaff,#ede9fe)' },
  { id: 'ocean', name: 'Ocean Breeze', icon: '🌊', bg: 'linear-gradient(135deg,#f0f9ff,#bae6fd)' },
  { id: 'nature', name: 'Emerald Sage', icon: '🌱', bg: 'linear-gradient(135deg,#f2fbf7,#a7f3d0)' },
  { id: 'cyberpunk', name: 'Cyber Neon', icon: '⚡', bg: 'linear-gradient(135deg,#040914,#00f5a0)' },
  { id: 'space', name: 'Deep Space', icon: '🪐', bg: 'linear-gradient(135deg,#050317,#a78bfa)' },
  { id: 'gaming', name: 'Violet Arcade', icon: '🎮', bg: 'linear-gradient(135deg,#110f1b,#8b5cf6)' },
];
