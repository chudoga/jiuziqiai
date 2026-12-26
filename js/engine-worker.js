importScripts('./core.js');

postMessage({ ready: true });

onmessage = event => {
  const message = event.data || {};
  const id = message.id;
  try {
    const result = runJob(message.job, progress => postMessage({ id, progress }));
    postMessage({ id, result });
  } catch (error) {
    postMessage({ id, error: String(error && error.message || error) });
  }
};
