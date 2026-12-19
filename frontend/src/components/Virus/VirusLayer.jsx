import { useEffect, useRef } from 'react';
import {
  removeVirus,
  resetVirusWorld,
  scheduleVirusTask,
  spawnVirus,
  subscribeToAlertStart,
  useVirusList,
  useVirusState,
  VIRUS_SIZE,
  world,
} from './virusWorld';
import './Virus.css';

const VIRUS_GRID = [
  '..X......X..',
  '...X....X...',
  '..XXXXXXXX..',
  '.XXXXXXXXXX.',
  'XXRRXXXXRRXX',
  'XXRRXXXXRRXX',
  'XXXXXXXXXXXX',
  'XXWXWXWXWXXX',
  '.XXWWWWWWXX.',
  'X.XX.XX.XX.X',
  'X..X....X..X',
  '..X......X..',
];

const VIRUS_GRID_WIGGLE = [
  ...VIRUS_GRID.slice(0, -2),
  VIRUS_GRID[VIRUS_GRID.length - 1],
  VIRUS_GRID[VIRUS_GRID.length - 2],
];

function renderGrid(grid, className) {
  return (
    <g className={className}>
      {grid.flatMap((row, y) =>
        Array.from(row, (cell, x) =>
          cell === '.'
            ? null
            : (
                <rect
                  key={`${x}-${y}`}
                  className={cell === 'R' ? 'virus-eye' : undefined}
                  x={x * 6}
                  y={y * 6}
                  width="6"
                  height="6"
                  fill={cell === 'X' ? '#2c4a1e' : cell === 'R' ? '#ff2a2a' : '#e8e8c8'}
                />
              )
        )
      )}
    </g>
  );
}

function VirusSprite() {
  return (
    <>
      <svg
        className="virus-sprite"
        width={VIRUS_SIZE}
        height={VIRUS_SIZE}
        viewBox="0 0 72 72"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {renderGrid(VIRUS_GRID, 'virus-legs-frame')}
        {renderGrid(VIRUS_GRID_WIGGLE, 'virus-legs-frame virus-legs-frame-alt')}
      </svg>
      <span className="virus-burst" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <i
            key={index}
            style={{
              '--burst-angle': `${index * 45}deg`,
              '--burst-delay': `${index * 0.015}s`,
            }}
          />
        ))}
      </span>
    </>
  );
}

function VirusToast() {
  const { toast } = useVirusState();
  if (!toast) return null;
  return <div className="virus-clean-toast" role="status">{toast}</div>;
}

export function VirusLayer() {
  const viruses = useVirusList();
  const elementsRef = useRef(new Map());

  useEffect(() => {
    const unsubscribe = subscribeToAlertStart(() => {
      scheduleVirusTask(() => {
        const bounds = world.popupBounds;
        if (!bounds || !world.armed) return;

        for (let index = 0; index < 6; index += 1) {
          scheduleVirusTask(() => {
            spawnVirus(index < 3 ? 'left' : 'right', index, bounds);
          }, index * 400);
        }
      }, 300);
    });

    return () => {
      unsubscribe();
      resetVirusWorld();
    };
  }, []);

  useEffect(() => {
    let animationFrame = 0;
    let previousTime = null;
    const taskbarHeight =
      Number.parseFloat(
        window.getComputedStyle(document.documentElement)
          .getPropertyValue('--taskbar-height')
      ) || 48;

    const animate = (timestamp) => {
      const delta = previousTime === null
        ? 0
        : Math.min((timestamp - previousTime) / 1000, 0.05);
      previousTime = timestamp;
      const groundY = window.innerHeight - taskbarHeight - VIRUS_SIZE;
      const now = performance.now();

      world.viruses.forEach((virus) => {
        if (virus.dying) {
          if (now - virus.deathAt >= 300) removeVirus(virus.id);
        } else if (virus.phase === 'popping') {
          virus.phaseElapsed += delta;
          virus.x += virus.direction * virus.speed * delta;
          virus.vy += 650 * delta;
          virus.y += virus.vy * delta;
          if (virus.phaseElapsed >= 0.32) virus.phase = 'falling';
        } else if (virus.phase === 'falling') {
          virus.vy += 900 * delta;
          virus.y += virus.vy * delta;
          if (virus.y >= groundY) {
            virus.y = groundY;
            virus.phase = virus.isFlyer ? 'flying' : 'crawling';
          }
        } else {
          const targetX = world.petX;
          virus.direction = targetX < virus.x + VIRUS_SIZE / 2 ? -1 : 1;
          virus.x += virus.direction * virus.speed * delta;
          virus.y = virus.phase === 'flying'
            ? groundY - 24 + Math.sin(timestamp / 250 + Number(virus.id.slice(6))) * 5
            : groundY;
        }

        const element = elementsRef.current.get(virus.id);
        if (!element) return;

        const shake = timestamp < virus.shakeUntil
          ? Math.sin(timestamp * 0.08) * 3
          : 0;
        element.style.transform =
          `translate3d(${virus.x + shake}px, ${virus.y}px, 0) scaleX(${virus.direction})`;

        const sprite = element.querySelector('.virus-sprite');
        if (sprite) {
          sprite.classList.toggle('is-hit', timestamp < virus.flashUntil);
          sprite.classList.toggle('is-shaking', timestamp < virus.shakeUntil);
          if (virus.dying) {
            sprite.classList.add('is-dying');
            element.querySelector('.virus-burst')?.classList.add('is-bursting');
          }
        }
      });

      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  return (
    <div className="virus-layer">
      {viruses.map((virus) => (
        <div
          key={virus.id}
          aria-hidden="true"
          ref={(element) => {
            if (element) elementsRef.current.set(virus.id, element);
            else elementsRef.current.delete(virus.id);
          }}
          className="virus-entity"
          style={{
            transform: `translate3d(${virus.x}px, ${virus.y}px, 0) scaleX(${virus.direction})`,
          }}
        >
          <VirusSprite />
        </div>
      ))}
      <VirusToast />
    </div>
  );
}
