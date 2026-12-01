begin;
create table if not exists ms_private.callback_slots (
 id uuid primary key default gen_random_uuid(),
 starts_at timestamptz not null unique,
 available_language text not null check(available_language in ('Punjabi','English','Either')),
 booked_by uuid references auth.users(id) on delete set null,
 contact text,
 call_language text check(call_language in ('Punjabi','English')),
 withdrawn boolean not null default false
);
alter table ms_private.callback_slots enable row level security;
revoke all on ms_private.callback_slots from public, anon, authenticated;

create or replace function public.callback_availability()
returns table(slot_id uuid, starts_at timestamptz, language text)
language sql stable security definer set search_path='' as $$
 select s.id,s.starts_at,s.available_language from ms_private.callback_slots s
 where not s.withdrawn and s.booked_by is null and s.starts_at>now()
 order by s.starts_at limit 120;
$$;

create or replace function public.callback_agenda(staff_view boolean default false)
returns table(slot_id uuid, starts_at timestamptz, language text, phone text, booked boolean, cancelled boolean)
language sql stable security definer set search_path='' as $$
 select s.id,s.starts_at,coalesce(s.call_language,s.available_language),s.contact,s.booked_by is not null,s.withdrawn
 from ms_private.callback_slots s where (s.booked_by=auth.uid() or (staff_view and public.ms_is_staff()))
 and s.starts_at>=now()-interval '7 days' order by s.starts_at;
$$;

create or replace function public.publish_callback(slot_time timestamptz, language text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if not coalesce(public.ms_is_staff(),false) then raise exception 'Staff access required'; end if;
 if slot_time is null or slot_time<=now() or slot_time>now()+interval '90 days'
 or mod(extract(epoch from slot_time),1800)<>0 then raise exception 'Choose a future half-hour slot within 90 days'; end if;
 if language is null or language not in ('Punjabi','English','Either') then raise exception 'Choose a supported language'; end if;
 insert into ms_private.callback_slots(starts_at,available_language) values(slot_time,language) returning id into result;
 return result;
end $$;

create or replace function public.book_callback(slot_id uuid, phone text, language text)
returns void language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid();
begin
 if owner_id is null or not exists(select 1 from auth.users where id=owner_id and email_confirmed_at is not null) then raise exception 'Sign in with a verified email to book'; end if;
 if phone is null or phone !~ '^\+[1-9][0-9]{6,14}$' then raise exception 'Enter a phone number including country code'; end if;
 if language is null or language not in ('Punjabi','English') then raise exception 'Choose a supported language'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(owner_id::text,43));
 if exists(select 1 from ms_private.callback_slots where booked_by=owner_id and not withdrawn and starts_at>now()) then
   raise exception 'Cancel your existing callback before booking another'; end if;
 update ms_private.callback_slots s set booked_by=owner_id,contact=phone,call_language=language
 where s.id=slot_id and not s.withdrawn and s.booked_by is null and s.starts_at>now()
 and s.available_language in (language,'Either');
 if not found then raise exception 'This slot is unavailable. Refresh the list.';end if;
end $$;

create or replace function public.cancel_callback(slot_id uuid, withdraw_slot boolean default false)
returns void language plpgsql security definer set search_path='' as $$
begin
 if withdraw_slot then
   if not coalesce(public.ms_is_staff(),false) then raise exception 'Staff access required';end if;
   update ms_private.callback_slots set withdrawn=true where id=slot_id and starts_at>now() and not withdrawn;
 else
   update ms_private.callback_slots set booked_by=null,contact=null,call_language=null
   where id=slot_id and booked_by=auth.uid() and starts_at>now() and not withdrawn;
 end if;
 if not found then raise exception 'Callback cannot be cancelled';end if;
end $$;
revoke all on function public.callback_availability(), public.callback_agenda(boolean),public.publish_callback(timestamptz,text),public.book_callback(uuid,text,text),public.cancel_callback(uuid,boolean) from public,anon,authenticated;
grant execute on function public.callback_availability() to anon,authenticated;
grant execute on function public.callback_agenda(boolean),public.publish_callback(timestamptz,text),public.book_callback(uuid,text,text),public.cancel_callback(uuid,boolean) to authenticated;
commit;

