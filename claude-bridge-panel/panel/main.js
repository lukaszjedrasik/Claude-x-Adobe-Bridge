// Panel CEP: łączy się z serwerem MCP (WebSocket) i wykonuje ExtendScript w aplikacji hosta.
var PORT = 8765;
var statusEl = document.getElementById("s");
var hostEl = document.getElementById("h");
var host = "UNKNOWN";
try { host = JSON.parse(window.__adobe_cep__.getHostEnvironment()).appName; } catch (e) {}
hostEl.textContent = "(" + host + ")";
var ws;

function setStatus(t, ok) { statusEl.textContent = t; statusEl.style.color = ok ? "#6c6" : "#e88"; }

function connect() {
  ws = new WebSocket("ws://127.0.0.1:" + PORT);
  ws.onopen = function () { ws.send(JSON.stringify({ hello: host })); setStatus("połączono z MCP", true); };
  ws.onclose = function () { setStatus("brak serwera MCP, ponawiam…", false); setTimeout(connect, 2000); };
  ws.onerror = function () { try { ws.close(); } catch (e) {} };
  ws.onmessage = function (ev) {
    var msg = JSON.parse(ev.data);
    window.__adobe_cep__.evalScript("bridgeRun(" + JSON.stringify(msg.script) + ")", function (result) {
      ws.send(JSON.stringify({ id: msg.id, result: result }));
    });
  };
}
connect();
