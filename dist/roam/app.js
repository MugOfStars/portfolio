const $ = (s) => document.querySelector(s),
  dlg = $("#modal"),
  panel = $("article");
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
let key = "sample",
  spots = [],
  statusFilter = "All",
  queue = [],
  qr;

const map = L.map("map", { worldCopyJump: true }).setView([28, 5], 2),
  layer = L.layerGroup().addTo(map);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution:
    '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxZoom: 19,
}).addTo(map);
async function api(path, data) { return demoAPI(path, data); }
function show(html) {
  panel.innerHTML = html;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
$("#close").onclick = () => dlg.close();
dlg.onclose = () => (queue = []);
function render(fit = true) {
  layer.clearLayers();
  const list = $("#list"),
    q = $("#filter").value.toLowerCase();
  list.innerHTML = "";
  const filtered = spots.filter(
    (s) =>
      (statusFilter === "All" || (statusFilter === "Visited") === s.visited) &&
      [s.name, s.city, s.tip, s.collection].join(" ").toLowerCase().includes(q),
  );
  $("#count").textContent = filtered.length;
  if (!filtered.length)
    list.innerHTML = spots.length
      ? "<p>No matching places.</p>"
      : '<div class="empty"><b>Where to next?</b><p>Paste a reel or TikTok to discover places, or tap the map to drop your first pin.</p></div>';
  filtered.forEach((s, i) => {
    const icon =
      '<div class="pin ' +
      (s.visited ? "visited" : "") +
      '">' +
      (s.visited ? "✓" : i + 1) +
      "</div>";
    const marker = L.marker([s.lat, s.lng], {
      icon: L.divIcon({ className: "", html: icon, iconSize: [32, 32] }),
    }).addTo(layer);
    const label = document.createElement("b");
    label.textContent = s.name;
    marker.bindTooltip(label);
    const b = document.createElement("button");
    b.className = "card";
    b.innerHTML =
      icon +
      "<span>" +
      esc(s.name) +
      "<br><small>" +
      esc(
        [s.city, s.collection, s.tip?.slice(0, 75)].filter(Boolean).join(" · "),
      ) +
      "</small></span>";
    list.append(b);
    b.onclick = () => {
      map.setView(marker.getLatLng(), 15);
      marker.openTooltip();
      edit(s);
    };
    marker.on("click", () => edit(s));
  });
  if (fit && filtered.length)
    map.fitBounds(
      filtered.map((s) => [s.lat, s.lng]),
      { padding: [42, 42], maxZoom: 14 },
    );
}
async function refresh(fit = true) {
  spots = await api("list");
  render(fit);
}
$("#filter").oninput = () => render();
$("#tabs").onclick = (e) => {
  if (e.target.tagName === "BUTTON") {
    $(".active").classList.remove("active");
    e.target.classList.add("active");
    statusFilter = e.target.textContent;
    render();
  }
};
$("#backup").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(spots, null, 2)], { type: "application/json" }),
  );
  a.download = "roam.json";
  a.click();
};
$("#phone").onclick = () =>
  show(
    '<h2>Pair your phone</h2><img src="' +
      qr +
      '"><p>Scan with your camera on the same trusted Wi-Fi. Keep this code private. It grants access to your library.</p>',
  );
map.on("click", (e) => edit(e.latlng));
$("#manual").onclick = () => edit({});
$("#add").onclick = () => {
  show(`<h2>Import a sample video</h2><div class="sample-video"><span>Lisbon weekend</span></div>
  <p><b>Sample transcript</b></p><p>“Start at the Santa Justa Lift for city views, then explore Praça do Comércio, and end the day at the National Tile Museum.”</p>
  <p>In the Mac app, Roam extracts places from audio, captions and frames with local AI. This demo uses fixed example suggestions so no media is fetched or uploaded.</p>
  <button class="primary" id="go">Review 3 suggested places</button>`);
  $("#go").onclick = async () => {
    const r = await api("extract", {});
    queue = r.places.map(p => ({...p, collection:"Lisbon weekend"}));
    next();
  };
};
function next() {
  if (queue.length) edit(queue.shift(), true);
  else dlg.close();
}
function edit(s, review = false) {
  show(`<h2>${review ? "Review place · " + (queue.length + 1) + " left" : s.id ? "Edit place" : "New place"}</h2>
 ${s.fallback ? "<p>Suggested from a line of text. Check the name and tip.</p>" : ""}
 <label>Place<input id="name" value="${esc(s.name)}" placeholder="Café de Flore"></label>
 <label>City or region<input id="city" value="${esc(s.city)}"></label>
 <button id="lookup">Search map</button><div id="results"></div>
 <div class="row"><input aria-label="Latitude" id="lat" placeholder="Latitude" value="${esc(s.lat)}"><input aria-label="Longitude" id="lng" placeholder="Longitude" value="${esc(s.lng)}"></div>
 <label>Tips and notes<textarea id="tip">${esc(s.tip)}</textarea></label>
 <label>Collection<input id="collection" placeholder="Summer trip" value="${esc(s.collection)}"></label>
 <label>Source link<input id="url" value="${esc(s.url)}"></label>
 ${/^https?:\/\//i.test(s.url) ? '<a target="_blank" rel="noopener" href="' + esc(s.url) + '">Open original ↗</a>' : ""}
 <select id="visited"><option>Want to go</option><option ${s.visited ? "selected" : ""}>Visited</option></select>
 <div class="row">${review ? '<button id="skip">Skip</button>' : ""}${s.id ? '<button id="remove" class="danger">Delete</button>' : ""}<button id="save" class="primary">Save place</button></div><p id="error"></p>`);
  if (review) $("#skip").onclick = next;
  if (s.id)
    $("#remove").onclick = async () => {
      if (confirm("Delete this place?")) {
        await api("delete", { id: s.id });
        await refresh();
        dlg.close();
      }
    };
  const results = $("#results");
  $("#lookup").onclick = async () => {
    results.textContent = "Searching…";
    try {
      const matches = await api("search", {
        q: [$("#name").value, $("#city").value].filter(Boolean).join(", "),
      });
      if (!results.isConnected) return;
      results.textContent = matches.length
        ? "Choose a match"
        : "Try a different name or enter coordinates.";
      matches.forEach((m) => {
        let b = document.createElement("button");
        b.textContent = m.label;
        b.onclick = () => {
          $("#lat").value = m.lat;
          $("#lng").value = m.lng;
          results.textContent = "✓ " + m.label;
          map.setView([m.lat, m.lng], 15);
        };
        results.append(b);
      });
    } catch (e) {
      results.textContent = e.message;
    }
  };
  if (review) $("#lookup").click();
  $("#save").onclick = async (e) => {
    const data = { id: s.id, visited: $("#visited").selectedIndex === 1 };
    for (const k of ["name", "city", "tip", "collection", "url", "lat", "lng"])
      data[k] = $("#" + k).value.trim();
    if (!data.lat || !data.lng || !Number.isFinite(Number(data.lat)) || !Number.isFinite(Number(data.lng)) || Math.abs(Number(data.lat))>90 || Math.abs(Number(data.lng))>180) {
      $("#error").textContent = "Choose a map match or enter valid coordinates.";
      return;
    }
    data.lat = Number(data.lat);
    data.lng = Number(data.lng);
    e.target.disabled = true;
    try {
      await api("save", data);
      await refresh();
      next();
    } catch (err) {
      $("#error").textContent = err.message;
      e.target.disabled = false;
    }
  };
}
async function start() { await refresh(); }
$("#reset").onclick = async () => {
  if (!confirm("Restore the original sample places?")) return;
  await api("reset"); $("#filter").value=""; statusFilter="All";
  document.querySelectorAll("#tabs button").forEach((b,i)=>b.classList.toggle("active",i===0));
  await refresh();
};
start().catch((e) =>
  show("<h2>Connect to Roam</h2><p>" + esc(e.message) + "</p>"),
);
window.addEventListener("focus", () => {
  if (!dlg.open) refresh(false).catch(() => {});
});
