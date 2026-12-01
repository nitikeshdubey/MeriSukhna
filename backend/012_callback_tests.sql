begin;
insert into auth.users(id,aud,role,email,email_confirmed_at) values
 ('11111111-1111-4111-8111-111111111111','authenticated','authenticated','callback-owner@example.invalid',now()),
 ('22222222-2222-4222-8222-222222222222','authenticated','authenticated','callback-other@example.invalid',now()),
 ('33333333-3333-4333-8333-333333333333','authenticated','authenticated','callback-staff@example.invalid',now());
insert into ms_private.staff values('33333333-3333-4333-8333-333333333333');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',true);
select set_config('ms_test.slot',public.publish_callback(to_timestamp((floor(extract(epoch from now())/1800)+290)*1800),'Either')::text,true);
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',true);
select public.book_callback(current_setting('ms_test.slot')::uuid,'+12025550123','Punjabi');
do $$begin
 if not exists(select 1 from public.callback_agenda() where slot_id=current_setting('ms_test.slot')::uuid and phone='+12025550123') then raise exception 'Owner cannot view booking'; end if;
 if exists(select 1 from public.callback_availability() where slot_id=current_setting('ms_test.slot')::uuid) then raise exception 'Booked slot is publicly listed'; end if;
end$$;
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',true);
do $$declare target uuid:=current_setting('ms_test.slot')::uuid; begin
 if exists(select 1 from public.callback_agenda() where slot_id=target) then raise exception 'Private booking exposed'; end if;
 begin perform public.book_callback(target,'+12025550124','English');raise exception 'Duplicate booking accepted'; exception when raise_exception then if sqlerrm='Duplicate booking accepted' then raise;end if;end;
 begin perform public.cancel_callback(target,false);raise exception 'Cross-account cancellation accepted';exception when raise_exception then if sqlerrm='Cross-account cancellation accepted' then raise;end if;end;
 begin perform public.cancel_callback(target,true);raise exception 'Nonstaff withdrawal accepted';exception when raise_exception then if sqlerrm='Nonstaff withdrawal accepted' then raise;end if;end;
end$$;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',true);
select public.cancel_callback(current_setting('ms_test.slot')::uuid,false);
select public.book_callback(current_setting('ms_test.slot')::uuid,'+12025550123','English');
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',true);
select public.cancel_callback(current_setting('ms_test.slot')::uuid,true);
do $$begin
 if not exists(select 1 from public.callback_agenda(true) where slot_id=current_setting('ms_test.slot')::uuid and cancelled) then raise exception 'Withdrawal not recorded';end if;
end$$;
rollback;
