(() => {
  if (!("serviceWorker" in navigator)) return;

  let reloadedForControl = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloadedForControl) return;
    reloadedForControl = true;
    window.location.reload();
  });

  navigator.serviceWorker.register("service-worker.js").catch(error => {
    console.error("Could not register the Sicherli offline app:", error);
  });
})();
