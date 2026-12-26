importScripts('./core.js');

postMessage({ ready: true, protocol: 1 });

onmessage = event => {
  const message = event.data || {};
  const id = message.id;
  const generation = message.generation;
  if (!Number.isInteger(id) || !Number.isInteger(generation) || !message.job) return;

  postMessage({ id, generation, started: true });
  try {
    const result = runJob(message.job, progress => postMessage({ id, generation, progress }));
    postMessage({ id, generation, result });
  } catch (error) {
    postMessage({ id, generation, error: String(error && error.message || error) });
  }
};
