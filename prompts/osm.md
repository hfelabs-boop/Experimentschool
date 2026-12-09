# L5 · OpenStreetMap world with layers

```text
Build a layered 3D city monitoring simulation with Three.js (r160, import map, MapControls, BufferGeometryUtils) from OpenStreetMap data, as one HTML file, following the master prompt.

Data sources (setting): (1) a built-in synthetic town generated in real Overpass JSON format (nodes with lat/lon, ways with node refs and tags: highway, building + building:levels, leisure=park, natural=water, amenity POIs) so the page works offline; (2) a user-chosen OSM JSON file (overpass-turbo export); (3) live Overpass API query for a bbox (POST to overpass-api.de; show a clear message and fall back to (1) when blocked).
Parser: project lat/lon to local metres around the data centre (x = dLon x cos(lat0) x 111320, z = -dLat x 110540). Buildings: closed ways with building=*, height = height tag, else levels x 3.2 m, else a stable pseudo-random value. Roads: highway=* polylines with width by class. Green and water polygons. POI nodes.
Geometry: one merged extruded mesh for all buildings (vertex colours by height / type / uniform), one merged ribbon mesh for roads, merged flat meshes for green and water, POI pillars, text sprites for names.

Layers (each a THREE.Group in a registry {key, label, colour, object, opacity}): buildings, roads, green, water, points of interest, labels, 100 m grid, vehicles, sensor coverage (range disk on the tallest roof), live cursor heatmap (canvas texture on the ground, refreshed each second).
Layer panel (top-right): checkbox, colour swatch, name, opacity slider per layer; "All on", "Minimal", "Copy state". The start set is a setting. Log every change as an event {layer, visible, opacity, why}.
Monitoring task: vehicles drive along roads (bounce at road ends). Every sus_min-sus_max s a random neutral vehicle turns red; clicking it = hit (RT from the first red frame), after sus_timeout s = miss; clicking a non-red vehicle = false click. Vehicles inside the sensor range get a ring when the sensor layer is on.
Trial row per suspect: outcome, rt_ms, sensor_visible, in_range, layers_on, cam_height_m, x, z. Camera stream at 5 Hz.
Debrief: hits/total, mean detection time, wrong clicks, number of layer changes; a layer timeline (one row per layer, visible spans coloured, suspect events as dots); detection time with the sensor layer on vs off; a top-down map with footprints, roads, cursor heat, events and the sensor circle. Attribute "© OpenStreetMap contributors" whenever real data is used.
```
