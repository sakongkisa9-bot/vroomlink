begin;

-- Where the car is physically parked in the yard, for example "Row B - Spot 4".
alter table public.cars
  add column bay_location text
    check (bay_location is null or char_length(bay_location) <= 60);

commit;
