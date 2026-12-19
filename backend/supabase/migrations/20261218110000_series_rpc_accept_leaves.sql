-- Lets create_series_with_games accept a pin leave per frame (see 20261218090000_add_frame_leave.sql).
-- The frames_leave_valid check constraint validates each leave against its frame's first roll.
create or replace function public.create_series_with_games(
  p_bowled_at timestamptz,
  p_games jsonb,
  p_league_id uuid default null
)
returns table (series_id uuid, game_id uuid, game_number integer)
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_series_id uuid;
  v_game_id uuid;
  v_game_number integer := 0;
  v_game jsonb;
  v_frame jsonb;
  v_frame_number integer;
  v_rolls integer[];
  v_rolls_json jsonb;
  v_leave integer[];
begin
  if jsonb_typeof(p_games) is distinct from 'array' or jsonb_array_length(p_games) < 1 then
    raise exception 'p_games must be a non-empty JSON array of games';
  end if;

  if jsonb_array_length(p_games) > 10 then
    raise exception 'A single series can have at most 10 games';
  end if;

  insert into public.series (profile_id, league_id, bowled_at)
  values (auth.uid(), p_league_id, p_bowled_at)
  returning id into v_series_id;

  for v_game in select * from jsonb_array_elements(p_games)
  loop
    v_game_number := v_game_number + 1;

    if jsonb_typeof(v_game) is distinct from 'array' or jsonb_array_length(v_game) <> 10 then
      raise exception 'Game % must have exactly 10 frames', v_game_number;
    end if;

    insert into public.games (series_id, profile_id, game_number)
    values (v_series_id, auth.uid(), v_game_number)
    returning id into v_game_id;

    v_frame_number := 0;
    for v_frame in select * from jsonb_array_elements(v_game)
    loop
      v_frame_number := v_frame_number + 1;

      -- A frame is either a bare rolls array (leave untracked) or { "rolls": [...], "leave": [...] | null }.
      if jsonb_typeof(v_frame) = 'object' then
        v_rolls_json := v_frame -> 'rolls';
        if jsonb_typeof(v_frame -> 'leave') = 'array' then
          -- coalesce: array_agg over an empty leave (a strike) is null, which would mean "untracked"
          select coalesce(array_agg(value::integer order by ordinality), '{}')
          into v_leave
          from jsonb_array_elements_text(v_frame -> 'leave') with ordinality as t(value, ordinality);
        else
          v_leave := null;
        end if;
      else
        v_rolls_json := v_frame;
        v_leave := null;
      end if;

      select array_agg(value::integer order by ordinality)
      into v_rolls
      from jsonb_array_elements_text(v_rolls_json) with ordinality as t(value, ordinality);

      insert into public.frames (game_id, frame_number, rolls, leave)
      values (v_game_id, v_frame_number, v_rolls, v_leave);
    end loop;
  end loop;

  return query
    select v_series_id, g.id, g.game_number
    from public.games g
    where g.series_id = v_series_id
    order by g.game_number;
end;
$$;

revoke all on function public.create_series_with_games(timestamptz, jsonb, uuid) from public;
grant execute on function public.create_series_with_games(timestamptz, jsonb, uuid) to authenticated;
