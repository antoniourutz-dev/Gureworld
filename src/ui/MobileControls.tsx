import React, { useRef, useState } from 'react';
import { AppLanguage } from '../types/world';
import { getUiCopy } from '../systems/i18n';
import { WorldRuntimeState } from '../world/RuntimeBridge';

interface MobileControlsProps {
  language: AppLanguage;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  hasInteractable: boolean;
  onInteract: () => void;
}

/**
 * Responsive touch overlay for tablets and phones:
 * - Analog virtual joystick (bottom-left)
 * - Touch camera drag surface (right side)
 * - Jump, Sprint toggle, and contextual Interact buttons (bottom-right)
 */
export const MobileControls: React.FC<MobileControlsProps> = ({
  language,
  runtimeRef,
  hasInteractable,
  onInteract,
}) => {
  const ui = getUiCopy(language);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [sprintLocked, setSprintLocked] = useState(false);

  const joyTouchId = useRef<number | null>(null);
  const joyOrigin = useRef({ x: 0, y: 0 });

  const MAX_RADIUS = 40;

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
  };

  const toggleSprint = () => {
    const next = !sprintLocked;
    setSprintLocked(next);
    runtimeRef.current.input.sprint = next;
  };

  return (
    <>
      {/* Bottom-left Analog Virtual Joystick */}
      <div
        onPointerDown={onJoyStart}
        onPointerMove={onJoyMove}
        onPointerUp={onJoyEnd}
        onPointerCancel={onJoyEnd}
        className="fixed bottom-20 left-5 z-20 w-28 h-28 rounded-full border border-white/20 flex items-center justify-center touch-none pointer-events-auto"
        style={{ backgroundColor: 'rgba(14, 23, 31, 0.56)' }}
        aria-label="Joystick"
      >
        <div
          className="w-12 h-12 rounded-full bg-white/80 shadow-md pointer-events-none"
          style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
        />
      </div>

      {/* Bottom-right Action Buttons */}
      <div className="fixed bottom-20 right-5 z-20 flex flex-col items-end gap-3 pointer-events-auto">
        {hasInteractable && (
          <button
            type="button"
            onClick={onInteract}
            className="w-14 h-14 rounded-full bg-[#2ea873] text-slate-950 font-bold text-sm shadow-lg border border-white/25 active:scale-95 transition-transform"
          >
            E
          </button>
        )}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSprint}
            className={`px-4 h-12 rounded-full text-xs font-bold border transition-colors ${
              sprintLocked
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'text-white border-white/20'
            }`}
            style={sprintLocked ? undefined : { backgroundColor: 'rgba(14, 23, 31, 0.78)' }}
          >
            {ui.mobileRun}
          </button>
          <button
            type="button"
            onPointerDown={() => {
              runtimeRef.current.input.jumpPressed = true;
            }}
            className="w-14 h-14 rounded-full text-white font-bold text-xs border border-white/25 active:scale-95 transition-transform"
            style={{ backgroundColor: 'rgba(14, 23, 31, 0.82)' }}
          >
            {ui.mobileJump}
          </button>
        </div>
      </div>
    </>
  );
};
