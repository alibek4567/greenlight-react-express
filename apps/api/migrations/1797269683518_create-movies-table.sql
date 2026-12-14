-- Up Migration
CREATE TABLE movies (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  year integer NOT NULL,
  runtime integer NOT NULL,
  genres text[] NOT NULL,
  version integer NOT NULL DEFAULT 1,

  CONSTRAINT movies_year_check CHECK (year >= 1888),
  CONSTRAINT movies_runtime_check CHECK (runtime > 0),
  CONSTRAINT movies_genres_length_check CHECK (cardinality(genres) BETWEEN 1 AND 5)
);

-- Down Migration
DROP TABLE movies;