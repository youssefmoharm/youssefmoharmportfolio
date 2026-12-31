import { useEffect, useRef } from "react";
import { ROBOT, robotFile } from "../../data/heroScreens";
import { ANDROID, LAMP } from "../../lib/androidLight";
import { glPicture, loadPicture, steadyRatio } from "../../lib/glPicture";

const FRAG = `precision highp float;
varying vec2 uv;
${ANDROID}
void main(){ gl_FragColor = android(uv); }`;

/* The android's picture, lit by a lamp that follows the mouse, with the nearer
   parts of the head shifting more than the far ones. `mx` and `my` are the eased
   mouse, -.5 to .5. It draws only when they change, and the plain picture under it
   stays if WebGL is missing. */
export default function AndroidLight({ mx, my, onLive }) {
  const ref = useRef(null);
  useEffect(() => {
    let alive = true;
    let stage = null;
    let raf = 0;
    let last = 0;
    let look, lamp;
    const ratio = steadyRatio(1.75, 1);
    const draw = (now) => {
      raf = 0;
      const x = mx.get();
      const y = my.get();
      stage.fit(ratio(now - last < 100 ? now - last : 0));
      last = now;
      stage.gl.uniform2f(look, x * 2, y * 2);
      stage.gl.uniform2f(lamp, LAMP[0] + x * 1.3, LAMP[1] + y * 0.9);
      stage.draw();
    };
    const ask = () => {
      if (stage && !raf) raf = requestAnimationFrame(draw);
    };
    const stops = [mx.on("change", ask), my.on("change", ask)];
    window.addEventListener("resize", ask);
    Promise.all([loadPicture(robotFile()), loadPicture(ROBOT.shape)])
      .then(([robot, shape]) => {
        if (!alive) return;
        stage = glPicture(ref.current, FRAG, { robot, shape });
        if (!stage) return;
        look = stage.at("look");
        lamp = stage.at("lamp");
        draw(0);
        onLive();
      })
      .catch(() => {});
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      stops.forEach((f) => f());
      window.removeEventListener("resize", ask);
      stage?.free();
    };
  }, [mx, my, onLive]);
  return <canvas ref={ref} aria-hidden />;
}
