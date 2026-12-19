import { useSyncExternalStore } from 'react';

export const INFECTION_DELAY_MS = 300;
export const VIRUS_SIZE = 72;

export const world = {
  alert: false,
  armed: false,
  alertToken: 0,
  viruses: [],
  petX: 0,
  popupBounds: null,
  pendingVictory: false,
  victoryVersion: 0,
  toast: '',
};

let uiSnapshot = {
  alert: world.alert,
  victoryVersion: world.victoryVersion,
  toast: world.toast,
};
let virusSnapshot = world.viruses;
let infectionTimer = null;
let toastTimer = null;
let nextVirusId = 1;
const uiSubscribers = new Set();
const virusSubscribers = new Set();
const alertStartSubscribers = new Set();
const scheduledTimers = new Set();

function emitUi() {
  uiSnapshot = {
    alert: world.alert,
    victoryVersion: world.victoryVersion,
    toast: world.toast,
  };
  uiSubscribers.forEach((subscriber) => subscriber());
}

function emitViruses() {
  virusSnapshot = world.viruses;
  virusSubscribers.forEach((subscriber) => subscriber());
}

const subscribeUi = (subscriber) => {
  uiSubscribers.add(subscriber);
  return () => uiSubscribers.delete(subscriber);
};

const subscribeViruses = (subscriber) => {
  virusSubscribers.add(subscriber);
  return () => virusSubscribers.delete(subscriber);
};

export function useVirusState() {
  return useSyncExternalStore(subscribeUi, () => uiSnapshot, () => uiSnapshot);
}

export function useVirusList() {
  return useSyncExternalStore(subscribeViruses, () => virusSnapshot, () => virusSnapshot);
}

export function subscribeToAlertStart(subscriber) {
  alertStartSubscribers.add(subscriber);
  return () => alertStartSubscribers.delete(subscriber);
}

export function setPopupBounds(rect) {
  world.popupBounds = rect;
}

export function updatePetX(x) {
  world.petX = x;
}

export function scheduleVirusTask(callback, delay) {
  const timer = window.setTimeout(() => {
    scheduledTimers.delete(timer);
    callback();
  }, delay);
  scheduledTimers.add(timer);
  return timer;
}

export function spawnVirus(side, sequence, bounds = world.popupBounds) {
  if (!world.armed || !bounds) return null;

  const speed = 45 + Math.random() * 40;
  const virus = {
    id: `virus-${nextVirusId}`,
    x: side === 'left'
      ? bounds.left - VIRUS_SIZE / 2
      : bounds.right - VIRUS_SIZE / 2,
    y: bounds.top + bounds.height / 2 - VIRUS_SIZE / 2,
    side,
    direction: side === 'left' ? -1 : 1,
    speed,
    phase: 'popping',
    phaseElapsed: 0,
    vy: -115,
    isFlyer: (sequence + 1) % 3 === 0,
    hp: 3,
    flashUntil: 0,
    shakeUntil: 0,
    dying: false,
    deathAt: 0,
  };
  nextVirusId += 1;
  world.viruses = [...world.viruses, virus];
  emitViruses();
  return virus;
}

export function nearestVirus(x, preferredId = null) {
  const preferred = world.viruses.find(
    (virus) => virus.id === preferredId && !virus.dying
  );
  if (preferred) return preferred;

  let nearest = null;
  let nearestDistance = Infinity;

  world.viruses.forEach((virus) => {
    if (virus.dying) return;
    const distance = Math.abs(virus.x + VIRUS_SIZE / 2 - x);
    if (distance < nearestDistance) {
      nearest = virus;
      nearestDistance = distance;
    }
  });

  return nearest;
}

export function hitVirus(id) {
  const virus = world.viruses.find((item) => item.id === id);
  if (!virus || virus.dying) return false;

  const now = performance.now();
  virus.hp -= 1;
  virus.flashUntil = now + 150;
  virus.shakeUntil = now + 150;

  if (virus.hp <= 0) {
    virus.dying = true;
    virus.deathAt = now;
    world.pendingVictory = !world.viruses.some((item) => !item.dying);
  }

  return true;
}

function finishInfection() {
  world.alert = false;
  world.armed = false;
  world.pendingVictory = false;
  world.popupBounds = null;
  world.toast = 'SYSTEM CLEAN. GOOD KITTY!';
  world.victoryVersion += 1;
  emitUi();

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    world.toast = '';
    toastTimer = null;
    emitUi();
  }, 3500);
}

export function removeVirus(id) {
  const nextViruses = world.viruses.filter((virus) => virus.id !== id);
  if (nextViruses.length === world.viruses.length) return;

  world.viruses = nextViruses;
  emitViruses();
  if (world.viruses.length === 0 && world.pendingVictory) finishInfection();
}

export function dismissAlert() {
  if (!world.alert) return;
  world.alert = false;
  emitUi();
}

export function armInfection(delay = INFECTION_DELAY_MS) {
  if (world.armed || world.alert || world.viruses.length > 0) return;

  world.armed = true;
  infectionTimer = window.setTimeout(() => {
    infectionTimer = null;
    world.alert = true;
    world.alertToken += 1;
    emitUi();
    alertStartSubscribers.forEach((subscriber) => subscriber(world.alertToken));
  }, delay);
}

export function resetVirusWorld() {
  window.clearTimeout(infectionTimer);
  window.clearTimeout(toastTimer);
  scheduledTimers.forEach((timer) => window.clearTimeout(timer));
  scheduledTimers.clear();
  infectionTimer = null;
  toastTimer = null;

  world.alert = false;
  world.armed = false;
  world.viruses = [];
  world.petX = 0;
  world.popupBounds = null;
  world.pendingVictory = false;
  world.victoryVersion = 0;
  world.toast = '';
  emitUi();
  emitViruses();
}
