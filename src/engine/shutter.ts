import { addAfterEffect } from '@react-three/fiber';

/** Runs something right after a frame is drawn, while the picture is still in the canvas. This spares the phone from keeping every frame. */
export const afterFrame = <R>(f: () => R) =>
  new Promise<R>((done) => {
    const stop = addAfterEffect(() => {
      stop();
      done(f());
    });
  });
