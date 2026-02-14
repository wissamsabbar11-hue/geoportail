// =====================
// INITIALISATION MAP
// =====================
var map = L.map('map').setView([34.0209, -6.8416], 6);

// =====================
// BASEMAPS
// =====================
var osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

var satellite = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { attribution: '© Esri' }
);

var topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenTopoMap'
});

// =====================
// STYLE GEOJSON
// =====================
function getColor(d) {
    return d > 1000000 ? '#800026' :
           d > 100000  ? '#FC4E2A' :
           d > 10000   ? '#FD8D3C' :
                         '#FED976';
}

// =====================
// COUCHE GEOJSON
// =====================
var geojsonLayer = L.geoJSON(null, {
    style: function (f) {
        return {
            fillColor: getColor(f.properties.Population),
            weight: 1,
            color: '#000',
            fillOpacity: 0.7
        };
    },
    onEachFeature: function (f, l) {
        l.bindPopup(`
            <b>Province :</b> ${f.properties.nom}<br>
            <b>Population :</b> ${f.properties.Population}<br>
            <b>Région :</b> ${f.properties.nom_region}
        `);
    }
});

// Charger le GeoJSON
fetch('geojson/Province.geojson')
    .then(res => res.json())
    .then(data => geojsonLayer.addData(data));

// =====================
// CONTROLE DES COUCHES
// =====================
L.control.layers(
    {
        "OpenStreetMap": osm,
        "Satellite": satellite,
        "Topographique": topo
    },
    {
        "Provinces (Population)": geojsonLayer
    }
).addTo(map);

// =====================
// DRAW
// =====================
var drawnItems = new L.FeatureGroup().addTo(map);

var drawControl = new L.Control.Draw({
    edit: { featureGroup: drawnItems },
    draw: {
        polygon: true,
        polyline: true,
        rectangle: true,
        marker: true,
        circle: false
    }
});
map.addControl(drawControl);

map.on(L.Draw.Event.CREATED, e => drawnItems.addLayer(e.layer));

// =====================
// MESURE
// =====================
L.control.measure({
    primaryLengthUnit: 'kilometers',
    primaryAreaUnit: 'sqmeters'
}).addTo(map);

// =====================
// ECHELLE
// =====================
L.control.scale({ metric: true, imperial: false }).addTo(map);

// =====================
// PRINT
// =====================
L.control.browserPrint({
    position: 'topleft',
    title: 'Imprimer la carte'
}).addTo(map);

// =====================
// LEGENDE DYNAMIQUE
// =====================
// =====================
// LEGENDE DYNAMIQUE
// =====================
var legend = L.control({ position: 'bottomright' });

legend.onAdd = function () {
    var div = L.DomUtil.create('div', 'info legend');
    div.style.background = 'white';
    div.style.padding = '10px';
    div.style.borderRadius = '5px';

    var grades = [0, 10000, 100000, 1000000];
    var labels = ['<b>Population</b>'];

    for (var i = 0; i < grades.length; i++) {
        labels.push(
            `<i style="background:${getColor(grades[i] + 1)}; width:12px; height:12px; display:inline-block"></i> ${grades[i]}+<br>`
        );
    }
    div.innerHTML = labels.join('<br>');
    return div;
};


// =====================
// LEGENDE ON/OFF
// =====================
map.on('overlayadd', function (e) {
    if (e.layer === geojsonLayer) legend.addTo(map);
});

map.on('overlayremove', function (e) {
    if (e.layer === geojsonLayer) map.removeControl(legend);
});
