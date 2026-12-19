import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clampPetX,
  easeInOutSine,
  getWalkTarget,
  PET_FRAMES,
  PET_FRAME_RATES,
  PET_HEIGHT,
  PET_STATE,
  PET_WIDTH,
  randomBetween,
  WALK_SPEED,
} from './PetAnimation';
import {
  hitVirus,
  nearestVirus,
  updatePetX,
  useVirusState,
  VIRUS_SIZE,
} from '../Virus/virusWorld';
import { playMeow, preloadMeow, unlockPetAudio } from './petSound';
import './DesktopPet.css';

const SLEEP_AFTER = 25000;
const LOOK_DISTANCE = 165;
const GRAVITY = 1800;
const FIGHT_SPEED = 190;
const FIGHT_RANGE = 60;
const HIT_INTERVAL = 0.45;
const FRAME_PATHS = Object.values(PET_FRAMES).flat();

export function DesktopPet() {
  const [initialX] = useState(() => clampPetX(window.innerWidth * 0.68, window.innerWidth));
  const [petState, setPetState] = useState(PET_STATE.IDLE);
  const [isPageVisible, setIsPageVisible] = useState(() => document.visibilityState === 'visible');
  const [showHeart, setShowHeart] = useState(false);
  const virusState = useVirusState();
  const petLayerRef = useRef(null);
  const petRef = useRef(null);
  const spriteRef = useRef(null);
  const petStateRef = useRef(PET_STATE.IDLE);
  const xRef = useRef(initialX);
  const yOffsetRef = useRef(0);
  const facingRef = useRef(1);
  const walkDirectionRef = useRef(1);
  const activityAtRef = useRef(0);
  const pointerXRef = useRef(null);
  const pointerAtRef = useRef(0);
  const isLookingRef = useRef(false);
  const movementRef = useRef(null);
  const dragRef = useRef(null);
  const draggedClickRef = useRef(false);
  const fallVelocityRef = useRef(0);
  const fallBouncesRef = useRef(0);
  const idleRemainingRef = useRef(1);
  const playRemainingRef = useRef(0);
  const frameGroupRef = useRef('');
  const frameIndexRef = useRef(0);
  const frameElapsedRef = useRef(0);
  const currentFrameUrlRef = useRef(PET_FRAMES[PET_STATE.IDLE][0]);
  const preloadedImagesRef = useRef([]);
  const heartTimerRef = useRef(null);
  const lastVictoryRef = useRef(virusState.victoryVersion);
  const fightTargetRef = useRef(null);
  const fightHitElapsedRef = useRef(0);
  const combatJumpRef = useRef(0);
  const combatJumpVelocityRef = useRef(0);
  const combatShakeXRef = useRef(0);
  const combatShakeRotationRef = useRef(0);

  const applyPosition = useCallback(() => {
    if (petRef.current) {
      petRef.current.style.transform =
        `translate3d(${xRef.current + combatShakeXRef.current}px, ${yOffsetRef.current + combatJumpRef.current}px, 0) rotate(${combatShakeRotationRef.current}deg)`;
    }
    updatePetX(xRef.current + PET_WIDTH / 2);
  }, []);

  const setFacing = useCallback((direction) => {
    facingRef.current = direction < 0 ? -1 : 1;
    if (spriteRef.current) {
      spriteRef.current.style.transform = facingRef.current < 0 ? 'scaleX(-1)' : 'none';
    }
  }, []);

  const applyFrame = useCallback((group, index) => {
    const frames = PET_FRAMES[group];
    if (!frames?.length) return;
    const frameUrl = frames[index % frames.length];
    if (frameUrl === currentFrameUrlRef.current) return;
    currentFrameUrlRef.current = frameUrl;
    if (spriteRef.current) spriteRef.current.src = frameUrl;
  }, []);

  const changeState = useCallback((nextState) => {
    if (petStateRef.current === nextState) return;
    if (petStateRef.current === PET_STATE.SLEEPING && nextState !== PET_STATE.SLEEPING) {
      playMeow('sleepy');
    }
    petStateRef.current = nextState;
    setPetState(nextState);
    frameIndexRef.current = 0;
    frameElapsedRef.current = 0;
    frameGroupRef.current = '';
    const group = nextState === PET_STATE.IDLE && isLookingRef.current ? 'look' : nextState;
    frameGroupRef.current = group;
    applyFrame(group, 0);

    if (nextState === PET_STATE.IDLE) idleRemainingRef.current = randomBetween(2400, 5000) / 1000;
    if (nextState === PET_STATE.FALLING) {
      fallVelocityRef.current = 0;
      fallBouncesRef.current = 0;
    }
  }, [applyFrame]);

  const startWalking = useCallback((pointerIsRecent) => {
    const walk = getWalkTarget(
      xRef.current,
      window.innerWidth,
      walkDirectionRef.current,
      pointerXRef.current,
      pointerIsRecent
    );
    const distance = Math.abs(walk.x - xRef.current);
    if (distance < 28) {
      idleRemainingRef.current = randomBetween(900, 1800) / 1000;
      return;
    }

    walkDirectionRef.current = walk.direction;
    setFacing(walk.direction);
    movementRef.current = {
      from: xRef.current,
      to: walk.x,
      elapsed: 0,
      duration: Math.max(0.7, walk.duration),
    };
    changeState(PET_STATE.WALKING);
  }, [changeState, setFacing]);

  const startPlaying = useCallback((pointerX) => {
    if ([PET_STATE.DRAGGING, PET_STATE.FALLING].includes(petStateRef.current)) return;
    activityAtRef.current = Date.now();
    movementRef.current = null;
    const center = xRef.current + PET_WIDTH / 2;
    const followDistance = Math.max(-40, Math.min(40, pointerX - center));
    if (Math.abs(followDistance) > 8) {
      setFacing(followDistance < 0 ? -1 : 1);
    }

    changeState(PET_STATE.PLAYING);
    playRemainingRef.current = randomBetween(900, 1300) / 1000;
    window.clearTimeout(heartTimerRef.current);
    const heart = Math.random() < 0.45;
    setShowHeart(heart);
    if (heart) {
      playMeow('happy');
      heartTimerRef.current = window.setTimeout(() => setShowHeart(false), 1000);
    }
  }, [changeState, setFacing]);

  const handlePointerMove = useCallback((event) => {
    activityAtRef.current = Date.now();
    pointerXRef.current = event.clientX;
    pointerAtRef.current = activityAtRef.current;

    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      const deltaX = event.clientX - drag.startX;
      const deltaY = event.clientY - drag.startY;
      if (!drag.isDragging && Math.hypot(deltaX, deltaY) > 6) {
        drag.isDragging = true;
        draggedClickRef.current = true;
        movementRef.current = null;
        changeState(PET_STATE.DRAGGING);
        if (Math.random() < 0.45) playMeow('surprised');
      }

      if (drag.isDragging) {
        const layerBottom = petLayerRef.current?.getBoundingClientRect().bottom ?? window.innerHeight;
        xRef.current = clampPetX(event.clientX - PET_WIDTH / 2, window.innerWidth);
        const highestLift = Math.max(0, layerBottom - PET_HEIGHT);
        yOffsetRef.current = Math.max(
          -highestLift,
          Math.min(0, event.clientY - (layerBottom - PET_HEIGHT / 2))
        );
        setFacing(deltaX < 0 ? -1 : 1);
        applyPosition();
      }
      return;
    }

    const layerBottom = petLayerRef.current?.getBoundingClientRect().bottom ?? window.innerHeight;
    const centerX = xRef.current + PET_WIDTH / 2;
    const centerY = layerBottom - PET_HEIGHT / 2 + yOffsetRef.current;
    const distance = Math.hypot(event.clientX - centerX, event.clientY - centerY);
    if (distance <= LOOK_DISTANCE) {
      isLookingRef.current = true;
      setFacing(event.clientX < centerX ? -1 : 1);
      if (petStateRef.current === PET_STATE.SLEEPING) changeState(PET_STATE.IDLE);
    } else if (isLookingRef.current) {
      isLookingRef.current = false;
      if (petStateRef.current === PET_STATE.IDLE) setFacing(walkDirectionRef.current);
    }
  }, [applyPosition, changeState, setFacing]);

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    activityAtRef.current = Date.now();
    draggedClickRef.current = false;
    combatShakeXRef.current = 0;
    combatShakeRotationRef.current = 0;
    combatJumpRef.current = 0;
    combatJumpVelocityRef.current = 0;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      isDragging: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.isDragging) {
      changeState(PET_STATE.FALLING);
      event.preventDefault();
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleClick = (event) => {
    event.stopPropagation();
    if (draggedClickRef.current) {
      draggedClickRef.current = false;
      return;
    }
    const pointerX = event.detail === 0 ? xRef.current + PET_WIDTH / 2 : event.clientX;
    unlockPetAudio();
    playMeow('cute');
    startPlaying(pointerX);
  };

  useEffect(() => {
    activityAtRef.current = Date.now();
    updatePetX(initialX + PET_WIDTH / 2);
    const handleVisibility = () => setIsPageVisible(document.visibilityState === 'visible');
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    const notePointerDown = (event) => {
      unlockPetAudio();
      activityAtRef.current = Date.now();
      pointerXRef.current = event.clientX;
      pointerAtRef.current = activityAtRef.current;
    };
    const noteKeyDown = () => {
      unlockPetAudio();
      activityAtRef.current = Date.now();
    };
    window.addEventListener('pointerdown', notePointerDown, { passive: true });
    window.addEventListener('keydown', noteKeyDown);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', notePointerDown);
      window.removeEventListener('keydown', noteKeyDown);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [handlePointerMove, initialX]);

  useEffect(() => {
    if (virusState.victoryVersion === lastVictoryRef.current) return;
    lastVictoryRef.current = virusState.victoryVersion;
    setShowHeart(true);
    window.clearTimeout(heartTimerRef.current);
    heartTimerRef.current = window.setTimeout(() => setShowHeart(false), 1400);
  }, [virusState.victoryVersion]);

  useEffect(() => {
    preloadMeow();
    let timerId = 0;

    const scheduleIdleMeow = () => {
      const delay = randomBetween(18000, 40000);
      timerId = window.setTimeout(() => {
        if (document.visibilityState === 'visible' && petStateRef.current === PET_STATE.IDLE) {
          playMeow('idle');
        }
        scheduleIdleMeow();
      }, delay);
    };

    scheduleIdleMeow();
    return () => window.clearTimeout(timerId);
  }, []);

  useEffect(() => {
    const images = [...new Set(FRAME_PATHS)].map((frameUrl) => {
      const image = new Image();
      image.src = frameUrl;
      return image;
    });
    preloadedImagesRef.current = images;
    return () => {
      preloadedImagesRef.current = [];
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      xRef.current = clampPetX(xRef.current, window.innerWidth);
      const movement = movementRef.current;
      if (movement) {
        movement.from = xRef.current;
        movement.to = clampPetX(movement.to, window.innerWidth);
        movement.elapsed = 0;
        movement.duration = Math.max(
          0.7,
          Math.abs(movement.to - movement.from) / WALK_SPEED
        );
      }
      applyPosition();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [applyPosition]);

  useEffect(() => {
    if (!isPageVisible) return undefined;
    let animationFrame = 0;
    let lastTimestamp = null;

    const animate = (timestamp) => {
      const delta = lastTimestamp === null
        ? 0
        : Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;
      let positionChanged = false;
      const state = petStateRef.current;
      const target = nearestVirus(
        xRef.current + PET_WIDTH / 2,
        fightTargetRef.current
      );
      const userIsDragging =
        state === PET_STATE.DRAGGING || Boolean(dragRef.current?.isDragging);
      const isFighting =
        target && !userIsDragging && state !== PET_STATE.FALLING;
      const priorShakeX = combatShakeXRef.current;
      const priorShakeRotation = combatShakeRotationRef.current;

      if (combatJumpVelocityRef.current !== 0 || combatJumpRef.current !== 0) {
        combatJumpVelocityRef.current += 1100 * delta;
        combatJumpRef.current += combatJumpVelocityRef.current * delta;
        if (combatJumpRef.current >= 0) {
          combatJumpRef.current = 0;
          combatJumpVelocityRef.current = 0;
        }
        positionChanged = true;
      }

      if (isFighting) {
        activityAtRef.current = Date.now();
        isLookingRef.current = false;
        movementRef.current = null;

        if (fightTargetRef.current !== target.id) {
          fightTargetRef.current = target.id;
          fightHitElapsedRef.current = 0;
        }

        const distance = target.x + VIRUS_SIZE / 2 - (xRef.current + PET_WIDTH / 2);
        const direction = distance < 0 ? -1 : 1;
        setFacing(direction);

        if (Math.abs(distance) > FIGHT_RANGE) {
          fightHitElapsedRef.current = 0;
          changeState(PET_STATE.WALKING);
          xRef.current = clampPetX(
            xRef.current + direction * FIGHT_SPEED * delta,
            window.innerWidth
          );
          positionChanged = true;
        } else {
          changeState(PET_STATE.PLAYING);
          fightHitElapsedRef.current += delta;
          if (fightHitElapsedRef.current >= HIT_INTERVAL) {
            fightHitElapsedRef.current -= HIT_INTERVAL;
            if (hitVirus(target.id) && target.isFlyer) {
              combatJumpVelocityRef.current = -135;
            }
          }
        }
      } else {
        fightTargetRef.current = null;
        fightHitElapsedRef.current = 0;

        if (state === PET_STATE.IDLE) {
          if (Date.now() - activityAtRef.current >= SLEEP_AFTER) {
            isLookingRef.current = false;
            changeState(PET_STATE.SLEEPING);
          } else {
            idleRemainingRef.current -= delta;
            if (idleRemainingRef.current <= 0) {
              startWalking(Date.now() - pointerAtRef.current < 1800);
            }
          }
        } else if (state === PET_STATE.WALKING) {
          const movement = movementRef.current;
          if (movement) {
            movement.elapsed += delta;
            const progress = Math.min(1, movement.elapsed / movement.duration);
            const easedProgress = easeInOutSine(progress);
            xRef.current = movement.from + (movement.to - movement.from) * easedProgress;
            positionChanged = true;
            if (progress >= 1) {
              xRef.current = movement.to;
              movementRef.current = null;
              changeState(PET_STATE.IDLE);
            }
          } else {
            changeState(PET_STATE.IDLE);
          }
        } else if (state === PET_STATE.PLAYING) {
          playRemainingRef.current -= delta;
          if (playRemainingRef.current <= 0) changeState(PET_STATE.IDLE);
        } else if (state === PET_STATE.FALLING) {
          fallVelocityRef.current += GRAVITY * delta;
          yOffsetRef.current += fallVelocityRef.current * delta;
          positionChanged = true;
          if (yOffsetRef.current >= 0) {
            yOffsetRef.current = 0;
            if (fallBouncesRef.current === 0 && fallVelocityRef.current > 140) {
              fallVelocityRef.current *= -0.26;
              fallBouncesRef.current = 1;
            } else {
              fallVelocityRef.current = 0;
              changeState(PET_STATE.IDLE);
            }
          }
        }
      }

      const nearbyVirus = nearestVirus(xRef.current + PET_WIDTH / 2);
      const isShaken = nearbyVirus &&
        Math.abs(nearbyVirus.x + VIRUS_SIZE / 2 - (xRef.current + PET_WIDTH / 2)) < 40;
      combatShakeXRef.current = isShaken ? Math.sin(timestamp * 0.08) * 1.5 : 0;
      combatShakeRotationRef.current = isShaken ? Math.sin(timestamp * 0.11) * 1.5 : 0;

      if (
        positionChanged ||
        isShaken ||
        priorShakeX !== 0 ||
        priorShakeRotation !== 0
      ) {
        applyPosition();
      }

      const nextGroup = petStateRef.current === PET_STATE.IDLE && isLookingRef.current
        ? 'look'
        : petStateRef.current;
      if (frameGroupRef.current !== nextGroup) {
        frameGroupRef.current = nextGroup;
        frameIndexRef.current = 0;
        frameElapsedRef.current = 0;
        applyFrame(nextGroup, 0);
      } else {
        const frames = PET_FRAMES[nextGroup];
        const frameDuration = 1 / PET_FRAME_RATES[nextGroup];
        frameElapsedRef.current += delta;
        if (frames && frameElapsedRef.current >= frameDuration) {
          const advance = Math.floor(frameElapsedRef.current / frameDuration);
          frameIndexRef.current = (frameIndexRef.current + advance) % frames.length;
          frameElapsedRef.current %= frameDuration;
          applyFrame(nextGroup, frameIndexRef.current);
        }
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [applyFrame, applyPosition, changeState, isPageVisible, setFacing, startWalking]);

  useEffect(() => () => {
    window.clearTimeout(heartTimerRef.current);
    preloadedImagesRef.current = [];
  }, []);

  return (
    <div ref={petLayerRef} className="desktop-pet-layer" aria-label="RetroOS desktop pet">
      <button
        ref={petRef}
        type="button"
        className={`desktop-pet desktop-pet--${petState}`}
        style={{ transform: `translate3d(${initialX}px, 0, 0)` }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={handleClick}
        aria-label="Play with the RetroOS tuxedo cat"
        title="Click or drag the cat"
      >
        <img
          ref={spriteRef}
          className="desktop-pet-sprite"
          src={PET_FRAMES[PET_STATE.IDLE][0]}
          alt=""
          draggable="false"
        />
        {showHeart ? <span className="desktop-pet-heart" aria-hidden="true">♥</span> : null}
        {petState === PET_STATE.SLEEPING ? (
          <span className="desktop-pet-sleep-z" aria-hidden="true">Z z</span>
        ) : null}
      </button>
    </div>
  );
}
