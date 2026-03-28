
// back-nav
// botón Volver
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var btnVolver = document.querySelector(".btn-volver");
    if (!btnVolver) return;

    var destino = btnVolver.getAttribute("href");
    if (!destino) return;

    // Guarda un paso en historial para que el boton atras del movil
    // haga lo mismo que el boton Volver de la pantalla.
    window.history.pushState({ backTrap: true }, "", window.location.href);



    // REDIRIGE
    window.addEventListener("popstate", function () {
      window.location.href = destino;
    });
  });
})();
