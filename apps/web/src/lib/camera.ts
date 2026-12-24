/** Starts the camera and returns a stop function that also covers a request still waiting for permission. */
export function startCamera(onStream: (stream: MediaStream) => void, onError: () => void): () => void {
  let stream: MediaStream | null = null;
  let stopped = false;
  const stop = (s: MediaStream) => s.getTracks().forEach((track) => track.stop());

  if (!navigator.mediaDevices) {
    onError();
    return () => {};
  }
  navigator.mediaDevices
    .getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } })
    .then((s) => {
      if (stopped) return stop(s);
      stream = s;
      onStream(s);
    })
    .catch(() => {
      if (!stopped) onError();
    });

  return () => {
    stopped = true;
    if (stream) stop(stream);
  };
}
