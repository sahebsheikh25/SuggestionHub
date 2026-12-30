/**
 * Attaches `webglcontextlost` / `webglcontextrestored` listeners with clean teardown.
 * Calling `event.preventDefault()` on `webglcontextlost` allows the browser to
 * restore the WebGL context instead of permanently discarding the canvas.
 */
export function attachWebGLContextGuard(
  canvas: HTMLCanvasElement,
  onContextLost?: () => void,
  onContextRestored?: () => void
): () => void {
  const handleLost = (event: Event) => {
    event.preventDefault();
    onContextLost?.();
  };
  const handleRestored = () => {
    onContextRestored?.();
  };
  canvas.addEventListener("webglcontextlost", handleLost, false);
  canvas.addEventListener("webglcontextrestored", handleRestored, false);

  return () => {
    canvas.removeEventListener("webglcontextlost", handleLost, false);
    canvas.removeEventListener("webglcontextrestored", handleRestored, false);
  };
}
