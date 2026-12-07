-- 방문자 수를 담는 표 (처음 한 번만 실행하면 돼요)
CREATE TABLE IF NOT EXISTS counter (
  id TEXT PRIMARY KEY,
  n  INTEGER NOT NULL DEFAULT 0
);
