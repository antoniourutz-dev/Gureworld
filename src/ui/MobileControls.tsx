import { vehicleById } from '../systems/vehicles';
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronsUp, Compass, Hand, Pointer, Wind } from 'lucide-react';
import { usePhone } from './usePhone';
import { AppLanguage } from '../types/world';
import { getUiCopy } from '../systems/i18n';
import { WorldRuntimeState } from '../world/RuntimeBridge';

interface MobileControlsProps {
  language: AppLanguage;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  hasInteractable: boolean;
  onInteract: () => void;
  canHover?: boolean;
  hoverboardActive?: boolean;
  onToggleHoverboard?: () => void;
  onEmote?: () => void;
  /** The game asks the player to wave, so the button stays in sight on a phone too. */
  wave?: boolean;
}

/**
 * Responsive touch overlay for tablets and phones:
 * - Analog virtual joystick (bottom-left)
 * - Touch camera drag surface (right side)
 * - Jump, Sprint toggle, Hoverboard, Emote, Camera Recenter & contextual Interact buttons (bottom-right)
 */
export const MobileControls: React.FC<MobileControlsProps> = ({
  language,
  runtimeRef,
  hasInteractable,
  onInteract,
  canHover = false,
  hoverboardActive = false,
  onToggleHoverboard,
  onEmote,
  wave = false,
}) => {
  const ui = getUiCopy(language);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const flying = !!vehicleById(runtimeRef.current.vehicle).climb && hoverboardActive;
  const [sprintLocked, setSprintLocked] = useState(false);
  const phone = usePhone();

  const joyTouchId = useRef<number | null>(null);
  const joyOrigin = useRef({ x: 0, y: 0 });

  const MAX_RADIUS = 40;

  // Keep sprintLocked and virtual joystick synchronized on modal open, tab hide, blur, or unmount
  useEffect(() => {
    const resetTouchState = () => {
      joyTouchId.current = null;
      setKnobOffset({ x: 0, y: 0 });
      setSprintLocked(false);
      runtimeRef.current.input.joystickX = 0;
      runtimeRef.current.input.joystickY = 0;
      runtimeRef.current.input.sprint = false;
    };
    const onVisibility = () => {
      if (document.hidden) resetTouchState();
    };
    window.addEventListener('blur', resetTouchState);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', resetTouchState);
      document.removeEventListener('visibilitychange', onVisibility);
      runtimeRef.current.input.joystickX = 0;
      runtimeRef.current.input.joystickY = 0;
      runtimeRef.current.input.sprint = false;
    };
  }, [runtimeRef]);

  const onJoyStart = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    joyTouchId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joyOrigin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoy(e.clientX, e.clientY);
  };

  const updateJoy = (cx: number, cy: number) => {
    const dx = cx - joyOrigin.current.x;
    const dy = cy - joyOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(MAX_RADIUS, dist);
    const nx = dist > 1 ? (dx / dist) * clamped : 0;
    const ny = dist > 1 ? (dy / dist) * clamped : 0;
    setKnobOffset({ x: nx, y: ny });
    runtimeRef.current.input.joystickX = nx / MAX_RADIUS;
    runtimeRef.current.input.joystickY = -ny / MAX_RADIUS;
    if (phone) {
      // On a phone there is no run button: the thumb runs by reaching past the ring.
      const run = dist > MAX_RADIUS * 1.35;
      runtimeRef.current.input.sprint = run;
      if (run !== sprintLocked) setSprintLocked(run);
    }
  };

  const onJoyMove = (e: React.PointerEvent) => {
    if (joyTouchId.current !== e.pointerId) return;
    updateJoy(e.clientX, e.clientY);
  };

  const onJoyEnd = (e: React.PointerEvent) => {
    if (joyTouchId.current !== e.pointerId) return;
    joyTouchId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    runtimeRef.current.input.joystickX = 0;
    runtimeRef.current.input.joystickY = 0;
    if (phone) {
      runtimeRef.current.input.sprint = false;
      setSprintLocked(false);
    }
  };

  const toggleSprint = () => {
    const next = !sprintLocked;
    setSprintLocked(next);
    runtimeRef.current.input.sprint = next;
  };

  const recenterLabel =
    language === 'eu' ? 'Kamera zentratu' : language === 'en' ? 'Center camera' : 'Centrar cámara';
  const emoteLabel = language === 'eu' ? 'Agurtu' : language === 'en' ? 'Wave' : 'Saludar';

  const hold = (key: 'up' | 'down', on: boolean) => () => {
    if (on && key === 'up') runtimeRef.current.input.jumpPressed = true;
    runtimeRef.current.input[key] = on;
  };
  if (phone)
    return (
      <>
        <div
          onPointerDown={onJoyStart}
          onPointerMove={onJoyMove}
          onPointerUp={onJoyEnd}
          onPointerCancel={onJoyEnd}
          className={'touch-stick ph-stick' + (sprintLocked ? ' run' : '')}
          aria-label="Joystick"
        >
          <i style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }} />
        </div>
        {flying && (
          <button type="button" className="ph-down" data-testid="touch-down" aria-label={language === 'eu' ? 'Jaitsi' : language === 'en' ? 'Down' : 'Bajar'} onPointerDown={hold('down', true)} onPointerUp={hold('down', false)} onPointerLeave={hold('down', false)} onPointerCancel={hold('down', false)}>
            <ChevronDown size={30} />
          </button>
        )}
        <button type="button" className="ph-jump" data-testid="touch-up" aria-label={flying ? (language === 'eu' ? 'Igo' : language === 'en' ? 'Up' : 'Subir') : ui.mobileJump} onPointerDown={hold('up', true)} onPointerUp={hold('up', false)} onPointerLeave={hold('up', false)} onPointerCancel={hold('up', false)}>
          <ChevronsUp size={34} />
        </button>
        {wave && onEmote && (
          <button type="button" className="ph-wave" data-testid="touch-wave" aria-label={emoteLabel} onPointerDown={onEmote}>
            <Hand size={28} />
          </button>
        )}
      </>
    );

  return (
    <>
      {/* Bottom-left Analog Virtual Joystick */}
      <div
        onPointerDown={onJoyStart}
        onPointerMove={onJoyMove}
        onPointerUp={onJoyEnd}
        onPointerCancel={onJoyEnd}
        className="touch-stick fixed bottom-20 left-5 z-20 w-28 h-28 rounded-full border-2 border-[#fff0cf]/30 flex items-center justify-center touch-none pointer-events-auto shadow-lg"
        style={{ backgroundColor: 'rgba(19, 31, 41, 0.62)' }}
        aria-label="Joystick"
      >
        <div
          className="w-12 h-12 rounded-full bg-[#fff8df]/85 shadow-md pointer-events-none"
          style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
        />
      </div>

      {/* Bottom-right Action Buttons */}
      <div className="fixed bottom-20 right-5 z-20 flex flex-col items-end gap-2.5 pointer-events-auto">
        {/* Utility row: Camera Recenter, Emote & Hoverboard */}
        <div className="touch-tools flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              runtimeRef.current.cameraRecenterTimer = 0.48;
            }}
            aria-label={recenterLabel}
            title={recenterLabel}
            className="w-10 h-10 rounded-full text-[#fff8df] border border-[#fff0cf]/25 flex items-center justify-center active:scale-95 transition-transform shadow-md"
            style={{ backgroundColor: 'rgba(19, 31, 41, 0.78)' }}
          >
            <Compass className="w-4 h-4 text-sky-300" />
          </button>

          {onEmote && (
            <button
              type="button"
              onClick={onEmote}
              aria-label={emoteLabel}
              title={emoteLabel}
              className="w-10 h-10 rounded-full text-[#fff8df] border border-[#fff0cf]/25 flex items-center justify-center active:scale-95 transition-transform shadow-md"
              style={{ backgroundColor: 'rgba(19, 31, 41, 0.78)' }}
            >
              <Hand className="w-4 h-4 text-amber-300" />
            </button>
          )}

          {canHover && onToggleHoverboard && (
            <button
              type="button"
              onClick={onToggleHoverboard}
              aria-label={ui.dockHover}
              title={ui.dockHover}
              className={`h-10 px-3 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 active:scale-95 transition-all shadow-md ${
                hoverboardActive
                  ? 'bg-sky-400 text-slate-950 border-sky-200'
                  : 'text-[#fff8df] border-[#fff0cf]/25'
              }`}
              style={hoverboardActive ? undefined : { backgroundColor: 'rgba(19, 31, 41, 0.78)' }}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>{ui.dockHover}</span>
            </button>
          )}
        </div>

        {hasInteractable && (
          <button
            type="button"
            onClick={onInteract}
            aria-label={language === 'eu' ? 'Egin' : language === 'en' ? 'Use' : 'Usar'}
            className="w-14 h-14 rounded-full bg-[#2ea873] text-slate-950 shadow-lg border-2 border-[#fff8df]/40 active:scale-95 transition-transform grid place-items-center"
          >
            <Pointer className="w-6 h-6" />
          </button>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSprint}
            className={`px-4 h-12 rounded-full text-[14px] font-bold border-2 transition-colors shadow-md ${
              sprintLocked
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'text-[#fff8df] border-[#fff0cf]/25'
            }`}
            style={sprintLocked ? undefined : { backgroundColor: 'rgba(19, 31, 41, 0.82)' }}
          >
            {ui.mobileRun}
          </button>
          {flying && (
            <button
              type="button"
              data-testid="touch-down"
              onPointerDown={() => void (runtimeRef.current.input.down = true)}
              onPointerUp={() => void (runtimeRef.current.input.down = false)}
              onPointerLeave={() => void (runtimeRef.current.input.down = false)}
              onPointerCancel={() => void (runtimeRef.current.input.down = false)}
              className="w-[60px] h-[60px] rounded-full text-[#fff8df] font-bold text-[14px] border-2 border-[#fff0cf]/30 active:scale-95 transition-transform shadow-md touch-none"
              style={{ backgroundColor: 'rgba(19, 31, 41, 0.85)' }}
            >
              {language === 'eu' ? 'Jaitsi' : language === 'en' ? 'Down' : 'Bajar'}
            </button>
          )}
          <button
            type="button"
            data-testid="touch-up"
            onPointerDown={() => {
              runtimeRef.current.input.jumpPressed = true;
              runtimeRef.current.input.up = true;
            }}
            onPointerUp={() => void (runtimeRef.current.input.up = false)}
            onPointerLeave={() => void (runtimeRef.current.input.up = false)}
            onPointerCancel={() => void (runtimeRef.current.input.up = false)}
            className="w-[60px] h-[60px] rounded-full text-[#fff8df] font-bold text-[14px] border-2 border-[#fff0cf]/30 active:scale-95 transition-transform shadow-md touch-none"
            style={{ backgroundColor: 'rgba(19, 31, 41, 0.85)' }}
          >
            {flying ? (language === 'eu' ? 'Igo' : language === 'en' ? 'Up' : 'Subir') : ui.mobileJump}
          </button>
        </div>
      </div>
    </>
  );
};
