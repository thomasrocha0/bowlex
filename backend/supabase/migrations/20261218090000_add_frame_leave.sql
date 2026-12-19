-- leave: pins still standing after the frame's first roll.
-- null = leaves not tracked for this frame; '{}' = nothing left (strike).
alter table public.frames add column leave integer[];

create or replace function public.is_valid_frame_leave(p_rolls integer[], p_leave integer[])
returns boolean
language sql
immutable
as $$
  select p_leave is null or (
    coalesce(array_ndims(p_leave), 1) = 1
    and not exists (select 1 from unnest(p_leave) pin where pin is null or pin < 1 or pin > 10)
    and (select count(distinct pin) from unnest(p_leave) pin) = coalesce(array_length(p_leave, 1), 0)
    and coalesce(array_length(p_leave, 1), 0) = 10 - p_rolls[1]
  );
$$;

alter table public.frames
  add constraint frames_leave_valid check (public.is_valid_frame_leave(rolls, leave));
