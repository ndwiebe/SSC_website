-- Puts the daily job back to sending the old anon key as well as x-drip-secret.
-- Works with verify_jwt on or off, for as long as the old keys are active.
do $$
declare
  job bigint;
begin
  select jobid into strict job from cron.job where jobname = 'ssc-send-drip-daily';
  perform cron.alter_job(job_id := job, command := $job$
select net.http_post(
  url := 'https://jqjfxcbyotfozaspqwfz.supabase.co/functions/v1/send-drip',
  headers := jsonb_build_object(
    'Content-Type', 'application/json',
    'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'ssc_supabase_anon_key'),
    'apikey', (select decrypted_secret from vault.decrypted_secrets where name = 'ssc_supabase_anon_key'),
    'x-drip-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'ssc_drip_secret')
  ),
  body := '{}'::jsonb
);
$job$);
end $$;
