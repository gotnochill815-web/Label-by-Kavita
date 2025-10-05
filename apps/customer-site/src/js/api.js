// api.js
(function () {
  // Set a global API base:
  // - Dev (when opened via Live Server/localhost): http://localhost:8081
  // - Prod (when deployed behind a reverse proxy): /api
  var h = window.location.hostname;
  var isLocal = (h === '127.0.0.1' || h === 'localhost');

  // Change 8081 here if your API runs on a different port.
  window.API_BASE = isLocal ? 'http://localhost:8081' : '/api';
})();





















