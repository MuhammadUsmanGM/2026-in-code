-- Render with node snowflake/refresh.mjs. Dates are UTC. February is month-only.
CREATE DATABASE IF NOT EXISTS ARCHIVE_2026;
USE SCHEMA ARCHIVE_2026.PUBLIC;

CREATE TABLE IF NOT EXISTS github_days AS
SELECT DATEADD(day, index-1, '2026-01-01'::date) AS d, value::int AS n
FROM TABLE(SPLIT_TO_TABLE('{{counts}}', ','));

CREATE TABLE IF NOT EXISTS milestones AS
SELECT column1::date AS d, column2 AS kind, column3 AS title FROM VALUES
('2026-02-01','month','First freelance client'),
('2026-03-10','repo','FerrumDB'),
('2026-03-22','repo','claude-code-best-practices'),
('2026-04-07','repo','McpProbe'),
('2026-04-09','repo','portableai'),
('2026-04-13','repo','autonoma'),
('2026-05-05','repo','code-stick'),
('2026-03-22','DEV','Claude Code mistakes'),
('2026-03-24','DEV','Notion Reverse Autopilot'),
('2026-03-25','DEV','VidX'),
('2026-05-13','DEV','Offline AI on USB'),
('2026-12-29','DEV','Archive symlinks');

-- Aggregate separately to avoid double counting days with multiple events.
CREATE VIEW IF NOT EXISTS monthly_insights AS
WITH activity AS (
  SELECT MONTH(d) AS m, SUM(n) AS total, COUNT_IF(n>0) AS active,
         SUM(IFF(DAYOFWEEKISO(d)>5,n,0)) AS weekend, MAX(n) AS peak,
         MIN_BY(d,n*-100+DAY(d)) AS peak_day -- earliest day wins ties
  FROM github_days GROUP BY 1
), events AS (
  SELECT MONTH(d) AS m,
         LISTAGG(IFF(kind='month','',TO_CHAR(d,'DD')||' ')||kind||' '||title,' | ')
           WITHIN GROUP (ORDER BY d,kind) AS notes
  FROM milestones GROUP BY 1
)
SELECT activity.*, events.notes FROM activity LEFT JOIN events USING(m);

SELECT * FROM monthly_insights ORDER BY m;
