const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

/** The picture at `src`, once it can be drawn. */
export function loadPicture(src) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

/** A linked program, already in use, or null if this device cannot build it. */
export function glProgram(gl, vert, frag) {
  const prog = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  return prog;
}

/** One sampler for each entry of `pictures`, { name: image }. */
export function glTextures(gl, prog, pictures) {
  Object.entries(pictures).forEach(([name, img], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, img instanceof ImageData ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(prog, name), i);
  });
}

/** Match a canvas to its size on the page, at up to `most` pixels per CSS pixel. */
export function glFit(gl, most) {
  const { canvas } = gl;
  const ratio = Math.min(window.devicePixelRatio || 1, most);
  const w = Math.round(canvas.clientWidth * ratio);
  const h = Math.round(canvas.clientHeight * ratio);
  if (canvas.width === w && canvas.height === h) return;
  canvas.width = w;
  canvas.height = h;
  gl.viewport(0, 0, w, h);
}

/**
 * One WebGL rectangle over the whole canvas, painted by the fragment shader
 * `frag`, which gets `uv` (from the top left) and one sampler for each entry of
 * `pictures` ({ name: image }; an ImageData repeats, so its sides must be powers
 * of two). Null where WebGL is missing.
 */
export function glPicture(canvas, frag, pictures) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  const prog = gl && glProgram(gl, VERT, frag);
  if (!prog) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(prog, name);
  glTextures(gl, prog, pictures);
  return {
    gl,
    at,
    fit: (most) => glFit(gl, most),
    /** Paint everything, or only the part inside [left, top, right, bottom], in uv. */
    draw(part) {
      if (part) {
        const [x0, y0, x1, y1] = part.map((v, i) => Math.round(Math.min(1, Math.max(0, v)) * (i % 2 ? canvas.height : canvas.width)));
        if (x1 <= x0 || y1 <= y0) return;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(x0, canvas.height - y1, x1 - x0, y1 - y0);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/**
 * How many canvas pixels to draw for each CSS pixel. It starts at `most` and goes
 * down in steps while frames come late, so a slow phone gets a softer picture
 * instead of a stuttering one. Call it with the time since the last frame.
 */
export function steadyRatio(most, least = 0.75) {
  let ratio = most;
  let late = 0;
  return (dt) => {
    late = Math.max(0, late + (dt > 22 ? 1 : -0.5));
    if (late > 5 && ratio > least) {
      ratio = Math.max(least, ratio * 0.75);
      late = 0;
    }
    return ratio;
  };
}
