// dakwayn — merekam kanvas jadi video (MediaRecorder), jalan di Chrome Android
export function pickMime() {
  const list = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  if (typeof MediaRecorder === 'undefined') return null;
  return list.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

export async function recordVideo({ tl, renderAt, width, height, fps = 30, onProgress, signal, audioStream, onStart }) {
  const mime = pickMime();
  if (mime === null) throw new Error('Perekam video tidak didukung browser ini. Pakai Chrome.');
  const cv = document.createElement('canvas'); cv.width = width; cv.height = height;
  const ctx = cv.getContext('2d');
  const stream = cv.captureStream(fps);
  if (audioStream) audioStream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
  const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: width >= 1000 ? 9e6 : 6e6, audioBitsPerSecond: 128000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  let wake = null;
  try { wake = await navigator.wakeLock?.request('screen'); } catch (_) {}
  const done = new Promise((res, rej) => { rec.onstop = res; rec.onerror = (e) => rej(e.error || new Error('Perekam gagal')); });
  const sc = width / 720;
  rec.start(1000);
  try { onStart?.(); } catch (_) {}
  const t0 = performance.now();
  let stopped = false;
  await new Promise((resolve) => {
    const tick = () => {
      if (signal?.aborted) { stopped = true; return resolve(); }
      const t = (performance.now() - t0) / 1000;
      ctx.setTransform(sc, 0, 0, sc, 0, 0);
      renderAt(ctx, Math.min(t, tl.total - 0.001));
      onProgress?.(Math.min(1, t / tl.total), t);
      if (t >= tl.total) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await new Promise((r) => setTimeout(r, 250));
  if (rec.state !== 'inactive') rec.stop();
  await done;
  try { wake?.release(); } catch (_) {}
  stream.getTracks().forEach((tr) => tr.stop());
  if (stopped) return null;
  const type = (rec.mimeType || mime || 'video/webm').split(';')[0];
  return { blob: new Blob(chunks, { type }), ext: type.includes('mp4') ? 'mp4' : 'webm' };
}
