-- Step 1.5: PostGIS practice. Run with:
--   docker compose exec -T db psql -U sahayak -d sahayak < backend/scripts/sql/postgis_practice.sql
-- Coordinates are (longitude, latitude), i.e. (x, y). SRID 4326 = GPS lon/lat in degrees.

-- 1. Which ward is this point in? (Hebbal.) ST_Contains(polygon, point). The GiST index on wards.geom
--    first narrows candidates by bounding box, then exact geometry is tested only for those few.
SELECT ward_no, name
FROM wards
WHERE ST_Contains(geom, ST_SetSRID(ST_MakePoint(77.5946, 13.0358), 4326));

-- 2. Prove the index is used: expect "Index Scan using idx_wards_geom" (or a Bitmap Index Scan).
EXPLAIN SELECT ward_no FROM wards
WHERE ST_Contains(geom, ST_SetSRID(ST_MakePoint(77.5946, 13.0358), 4326));

-- 3. Within 1 km of a point. ::geography makes distances metres (4326 geometry would be degrees).
SELECT count(*) AS reports_within_1km
FROM reports
WHERE ST_DWithin(location::geography, ST_SetSRID(ST_MakePoint(77.5946, 13.0358), 4326)::geography, 1000);

-- 4. Bounding box (what the map sends when you pan): ST_MakeEnvelope(min_lon, min_lat, max_lon, max_lat, srid).
--    && is the index-only "bounding boxes overlap" operator.
SELECT count(*) AS reports_in_view
FROM reports
WHERE location && ST_MakeEnvelope(77.55, 12.95, 77.65, 13.05, 4326);

-- 5. Spatial join: reports per ward, top 5. Same idea as the stats endpoint in Week 3.
SELECT w.ward_no, w.name, count(*) AS reports
FROM reports r
JOIN wards w ON ST_Contains(w.geom, r.location)
GROUP BY w.ward_no, w.name
ORDER BY reports DESC
LIMIT 5;

-- 6. Nearest flood-prone point to a location (KNN: <-> uses the GiST index for ordering).
SELECT name,
       round(ST_Distance(geom::geography, ST_SetSRID(ST_MakePoint(77.5946, 13.0358), 4326)::geography)) AS metres
FROM hazard_zones
ORDER BY geom <-> ST_SetSRID(ST_MakePoint(77.5946, 13.0358), 4326)
LIMIT 3;
