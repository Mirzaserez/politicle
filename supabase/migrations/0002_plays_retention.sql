-- Retention (privacy policy): plays are deleted 24 months after they started.
-- pg_cron runs the cleanup at 03:00 UTC on the 1st of every month. It runs as the database owner,
-- so it needs no API grants, and it never deletes plays younger than 24 months.

create extension if not exists pg_cron;

-- Re-running this file replaces the job instead of adding a second one.
select cron.unschedule(jobid) from cron.job where jobname = 'delete-plays-older-than-24-months';

select cron.schedule(
  'delete-plays-older-than-24-months',
  '0 3 1 * *',
  $$delete from public.plays where created_at < now() - interval '24 months'$$
);
